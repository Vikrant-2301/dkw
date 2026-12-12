import { NextRequest, NextResponse } from 'next/server';
import { getProductsCollection } from '@/lib/mongodb';
import { PRODUCTS } from '@/data/products';
import { Product } from '@/types';
import { requireAdmin } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

// In-memory store fallback so stock and pricing changes always persist in memory even if DB is unavailable
let memoryProducts: Product[] = PRODUCTS.map((p) => ({
  ...p,
  inStock: p.inStock ?? true,
  bestSeller: p.bestSeller ?? false,
  isSpecialOffer: p.isSpecialOffer ?? false,
  specialOffer: p.specialOffer || '',
  volumes: p.volumes.map((v) => ({
    ...v,
    inStock: v.inStock ?? true,
  })),
}));

export async function GET() {
  try {
    const productsCol = await getProductsCollection();
    let dbProducts = (await productsCol.find({}).toArray()) as unknown as Product[];

    // Auto-seed if database collection is empty
    if (dbProducts.length === 0) {
      console.log('Seeding products collection from PRODUCTS data...');
      await productsCol.insertMany(
        memoryProducts.map((p) => ({
          ...p,
          updatedAt: new Date(),
        }))
      );
      dbProducts = (await productsCol.find({}).toArray()) as unknown as Product[];
    }

    if (Array.isArray(dbProducts) && dbProducts.length > 0) {
      // Sync memory cache
      memoryProducts = dbProducts.map((p) => ({
        ...p,
        inStock: p.inStock ?? true,
        volumes: (p.volumes || []).map((v) => ({
          ...v,
          inStock: v.inStock ?? true,
        })),
      }));
      return NextResponse.json(
        { success: true, products: dbProducts },
        { headers: { 'Cache-Control': 'no-store, max-age=0' } }
      );
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn('MongoDB unreachable or failed, serving in-memory products:', message);
  }

  return NextResponse.json(
    { success: true, products: memoryProducts, fallback: true },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } }
  );
}

export async function POST(req: NextRequest) {
  const authError = requireAdmin(req);
  if (authError) return authError;

  try {
    const body = await req.json();
    const {
      name,
      hindiName = '',
      category = 'oil',
      shortDesc = '',
      description = '',
      sourcingNote = '',
      image = '/images/1.png',
      additionalImages = [],
      price = 100,
      originalPrice = 120,
      inStock = true,
      bestSeller = false,
      featured = false,
      isSpecialOffer = false,
      specialOffer = '',
      volumes = [],
    } = body;

    if (!name) {
      return NextResponse.json({ error: 'Product name is required' }, { status: 400 });
    }

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    const id = `${slug}-${Date.now().toString().slice(-4)}`;

    const newProduct: Product = {
      id,
      slug,
      name,
      hindiName,
      category,
      shortDesc,
      description,
      sourcingNote,
      image,
      additionalImages: Array.isArray(additionalImages) ? additionalImages : [],
      price: Number(price),
      originalPrice: Number(originalPrice),
      rating: 5.0,
      reviewsCount: 1,
      inStock: Boolean(inStock),
      bestSeller: Boolean(bestSeller),
      featured: Boolean(featured),
      isSpecialOffer: Boolean(isSpecialOffer),
      specialOffer,
      volumes: Array.isArray(volumes) && volumes.length > 0
        ? volumes
        : [
            { size: '500ml', price: Number(price), originalPrice: Number(originalPrice), packaging: 'Glass Bottle', inStock: true },
            { size: '1 Liter', price: Math.round(Number(price) * 1.8), originalPrice: Math.round(Number(originalPrice) * 1.8), packaging: 'Glass Bottle', inStock: true }
          ],
      benefits: ['Heart-Healthy Nutrition', 'Natural Vitamins Preserved'],
      processHighlight: 'पारंपरिक कोल्ड-प्रेस्ड (Cold-Pressed)',
    };

    memoryProducts.unshift(newProduct);

    try {
      const productsCol = await getProductsCollection();
      await productsCol.insertOne({
        ...newProduct,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    } catch (dbErr) {
      console.warn('Could not persist new product to MongoDB, saved to memory:', dbErr);
    }

    return NextResponse.json({
      success: true,
      product: newProduct,
      message: 'Product created successfully',
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const authError = requireAdmin(req);
  if (authError) return authError;

  try {
    const body = await req.json();
    const {
      id,
      action,
      volumeSize,
      name,
      hindiName,
      category,
      shortDesc,
      description,
      sourcingNote,
      image,
      additionalImages,
      bottleImage,
      showcaseImage,
      price,
      originalPrice,
      inStock,
      volumes,
      bestSeller,
      featured,
      isSpecialOffer,
      specialOffer,
      specialDiscountPercent,
    } = body;

    if (!id) {
      return NextResponse.json({ error: 'Product id is required' }, { status: 400 });
    }

    // Find current product in MongoDB first, then memory, then static fallback
    let dbExisting: Product | null = null;
    try {
      const productsCol = await getProductsCollection();
      dbExisting = (await productsCol.findOne({ id })) as unknown as Product | null;
    } catch {
      // ignore and fall back to memory/static
    }

    const existingIndex = memoryProducts.findIndex((p) => p.id === id);
    const existing =
      dbExisting ||
      (existingIndex > -1 ? memoryProducts[existingIndex] : PRODUCTS.find((p) => p.id === id));

    if (!existing) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const updatedProduct: Product = {
      ...existing,
      volumes: [...(existing.volumes || [])],
    };

    // Quick Action 1: Toggle whole product stock
    if (action === 'toggle_product_stock') {
      const nextInStock = updatedProduct.inStock === false;
      updatedProduct.inStock = nextInStock;
      // If marking back in stock and all volumes were out of stock, restore all volumes
      if (nextInStock && updatedProduct.volumes.length > 0 && updatedProduct.volumes.every((v) => v.inStock === false)) {
        updatedProduct.volumes = updatedProduct.volumes.map((v) => ({ ...v, inStock: true }));
      }
    }
    // Quick Action 2: Toggle specific volume stock
    else if (action === 'toggle_volume_stock' && volumeSize) {
      updatedProduct.volumes = updatedProduct.volumes.map((v) => {
        if (v.size === volumeSize) {
          return { ...v, inStock: v.inStock === undefined ? false : !v.inStock };
        }
        return v;
      });
      // If at least one volume is in stock, product is in stock
      const hasAnyInStock = updatedProduct.volumes.some((v) => v.inStock !== false);
      updatedProduct.inStock = hasAnyInStock;
    }
    // Full Edit Update
    else {
      if (name !== undefined) updatedProduct.name = name;
      if (hindiName !== undefined) updatedProduct.hindiName = hindiName;
      if (category !== undefined) updatedProduct.category = category;
      if (shortDesc !== undefined) updatedProduct.shortDesc = shortDesc;
      if (description !== undefined) updatedProduct.description = description;
      if (sourcingNote !== undefined) updatedProduct.sourcingNote = sourcingNote;
      if (image !== undefined) updatedProduct.image = image;
      if (Array.isArray(additionalImages)) updatedProduct.additionalImages = additionalImages;
      if (bottleImage !== undefined) updatedProduct.bottleImage = bottleImage;
      if (showcaseImage !== undefined) updatedProduct.showcaseImage = showcaseImage;
      if (price !== undefined) updatedProduct.price = Number(price);
      if (originalPrice !== undefined) updatedProduct.originalPrice = Number(originalPrice);
      if (inStock !== undefined) updatedProduct.inStock = Boolean(inStock);
      if (bestSeller !== undefined) updatedProduct.bestSeller = Boolean(bestSeller);
      if (featured !== undefined) updatedProduct.featured = Boolean(featured);
      if (isSpecialOffer !== undefined) updatedProduct.isSpecialOffer = Boolean(isSpecialOffer);
      if (specialOffer !== undefined) updatedProduct.specialOffer = specialOffer;
      if (specialDiscountPercent !== undefined) updatedProduct.specialDiscountPercent = Number(specialDiscountPercent);
      if (Array.isArray(volumes)) updatedProduct.volumes = volumes;
    }

    // Update memory cache
    if (existingIndex > -1) {
      memoryProducts[existingIndex] = updatedProduct;
    } else {
      memoryProducts.push(updatedProduct);
    }

    // Update MongoDB
    try {
      const productsCol = await getProductsCollection();
      const { _id, ...productToSet } = updatedProduct as Product & { _id?: unknown };
      void _id;
      await productsCol.updateOne(
        { id },
        { $set: { ...productToSet, updatedAt: new Date() } },
        { upsert: true }
      );
    } catch (dbErr) {
      console.warn('Could not persist product to MongoDB, saved to memory:', dbErr);
    }

    return NextResponse.json({
      success: true,
      product: updatedProduct,
      message: 'Product updated successfully',
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const authError = requireAdmin(req);
  if (authError) return authError;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Product id is required' }, { status: 400 });
    }

    memoryProducts = memoryProducts.filter((p) => p.id !== id);

    try {
      const productsCol = await getProductsCollection();
      await productsCol.deleteOne({ id });
    } catch (dbErr) {
      console.warn('Could not delete product from MongoDB:', dbErr);
    }

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
