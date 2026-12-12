import { NextRequest, NextResponse } from 'next/server';
import {
  getOrdersCollection,
  getProductsCollection,
  getCouponsCollection,
  getSettingsCollection,
} from '@/lib/mongodb';
import { syncOrderToGoogleSheet } from '@/lib/googleSheet';
import { sendOrderEmails } from '@/lib/email';
import { requireAdmin } from '@/lib/adminAuth';
import { PRODUCTS } from '@/data/products';
import { SITE_CONFIG } from '@/config/site';
import { Product } from '@/types';

export const dynamic = 'force-dynamic';

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customerName,
      phone,
      email,
      address,
      city = 'Delhi',
      state = 'Delhi',
      pincode = '110051',
      items = [],
      paymentMethod = 'Pay on Delivery / Call Confirmation',
      couponCode = '',
      notes = '',
    } = body;

    if (!customerName || !phone || !address || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Missing required customer details or cart items' },
        { status: 400 }
      );
    }

    const cleanPhone = String(phone).replace(/[^0-9]/g, '');
    if (cleanPhone.length < 10) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit mobile number' },
        { status: 400 }
      );
    }

    // Load authoritative product catalog from MongoDB (with static fallback)
    let catalog: Product[] = PRODUCTS;
    try {
      const productsCol = await getProductsCollection();
      const dbProducts = (await productsCol.find({}).toArray()) as unknown as Product[];
      if (Array.isArray(dbProducts) && dbProducts.length > 0) {
        catalog = dbProducts;
      }
    } catch {
      // fall back to static PRODUCTS
    }

    // Verify every item's existence, stock, and authoritative server price
    const verifiedItems: Array<{
      id: string;
      name: string;
      size: string;
      quantity: number;
      price: number;
      image?: string;
    }> = [];
    let computedSubtotal = 0;

    for (const rawItem of items) {
      const itemId = String(rawItem?.id || '');
      const itemSize = String(rawItem?.size || '');
      const qty = Math.floor(Number(rawItem?.quantity));

      if (!itemId || !Number.isFinite(qty) || qty < 1 || qty > 100) {
        return NextResponse.json({ error: 'Invalid cart item or quantity' }, { status: 400 });
      }

      const product = catalog.find((p) => p.id === itemId || p.slug === itemId);
      if (!product) {
        return NextResponse.json({ error: `Product not found: ${itemId}` }, { status: 400 });
      }
      if (product.inStock === false) {
        return NextResponse.json({ error: `${product.name} is currently out of stock.` }, { status: 400 });
      }

      const matchedVol =
        product.volumes?.find((v) => v.size === itemSize) || product.volumes?.[0];
      if (!matchedVol) {
        return NextResponse.json({ error: `Invalid size for ${product.name}` }, { status: 400 });
      }
      if (matchedVol.inStock === false) {
        return NextResponse.json(
          { error: `${product.name} (${matchedVol.size}) is currently out of stock.` },
          { status: 400 }
        );
      }

      const unitPrice = Number(matchedVol.price);
      computedSubtotal += unitPrice * qty;
      verifiedItems.push({
        id: product.id,
        name: product.name,
        size: matchedVol.size,
        quantity: qty,
        price: unitPrice,
        image: product.image,
      });
    }

    // Server-side coupon verification & discount calculation
    let computedDiscount = 0;
    const cleanCouponCode = couponCode ? String(couponCode).trim().toUpperCase() : '';
    if (cleanCouponCode) {
      const couponsCol = await getCouponsCollection();
      const coupon = await couponsCol.findOne({ code: cleanCouponCode });
      if (!coupon || !coupon.isActive) {
        return NextResponse.json({ error: 'Invalid or inactive coupon code.' }, { status: 400 });
      }
      if (coupon.expiryDate) {
        const expDate = new Date(coupon.expiryDate);
        expDate.setHours(23, 59, 59, 999);
        if (new Date() > expDate) {
          return NextResponse.json({ error: 'This coupon has expired.' }, { status: 400 });
        }
      }
      if (typeof coupon.usageLimit === 'number' && (coupon.usageCount || 0) >= coupon.usageLimit) {
        return NextResponse.json({ error: 'Coupon usage limit has been reached.' }, { status: 400 });
      }
      if (coupon.minOrderValue && computedSubtotal < coupon.minOrderValue) {
        return NextResponse.json(
          { error: `Minimum order value of ₹${coupon.minOrderValue} required for this coupon.` },
          { status: 400 }
        );
      }

      if (coupon.discountType === 'percentage') {
        computedDiscount = Math.round((computedSubtotal * coupon.discountValue) / 100);
        if (coupon.maxDiscountCap && coupon.maxDiscountCap > 0) {
          computedDiscount = Math.min(computedDiscount, coupon.maxDiscountCap);
        }
      } else {
        computedDiscount = Math.min(computedSubtotal, coupon.discountValue);
      }
    }

    // Server-side shipping fee calculation from site settings
    let freeThreshold = SITE_CONFIG.delivery.freeShippingThreshold;
    let standardFee = SITE_CONFIG.delivery.standardShippingFee;
    try {
      const settingsCol = await getSettingsCollection();
      const settingsDoc = await settingsCol.findOne({ key: 'site_settings' });
      if (settingsDoc?.settings) {
        if (typeof settingsDoc.settings.freeDeliveryAbove === 'number') {
          freeThreshold = settingsDoc.settings.freeDeliveryAbove;
        }
        if (typeof settingsDoc.settings.deliveryFee === 'number') {
          standardFee = settingsDoc.settings.deliveryFee;
        }
      }
    } catch {
      // use defaults
    }

    const computedShippingFee = computedSubtotal >= freeThreshold ? 0 : standardFee;
    const computedTotal = Math.max(0, computedSubtotal - computedDiscount + computedShippingFee);

    // Generate clean, short human-readable Order ID: DKW-XXXXXX
    const randomHex = Math.floor(100000 + Math.random() * 900000).toString();
    const orderId = `DKW-${randomHex}`;

    const formattedDate = new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    const itemsSummary = verifiedItems
      .map((it) => `${it.name} (${it.size}) x${it.quantity} @ ₹${it.price}`)
      .join('; ');

    const newOrder = {
      orderId,
      customerName: String(customerName).trim(),
      phone: String(phone).trim(),
      email: email ? String(email).trim() : '',
      address: String(address).trim(),
      city: String(city).trim(),
      state: String(state).trim(),
      pincode: String(pincode).trim(),
      items: verifiedItems,
      itemsSummary,
      subtotal: computedSubtotal,
      discount: computedDiscount,
      shippingFee: computedShippingFee,
      total: computedTotal,
      paymentMethod: String(paymentMethod),
      couponCode: cleanCouponCode,
      notes: notes ? String(notes).trim() : '',
      status: 'pending_confirmation',
      createdAt: new Date(),
      dateFormatted: formattedDate,
      googleSheetSynced: false,
      emailsDispatched: false,
    };

    // 1. Save to MongoDB Database
    const ordersCol = await getOrdersCollection();
    await ordersCol.insertOne(newOrder);

    // Track coupon usage if a coupon was used
    if (cleanCouponCode) {
      try {
        const couponsCol = await getCouponsCollection();
        await couponsCol.updateOne(
          { code: cleanCouponCode },
          {
            $inc: { usageCount: 1 },
            $push: {
              usedBy: {
                orderId,
                customerName: newOrder.customerName,
                phone: cleanPhone,
                discountAmount: computedDiscount,
                usedAt: new Date(),
              },
            } as any,
          }
        );
      } catch (err) {
        console.error('Failed to log coupon usage:', err);
      }
    }

    // 2. Sync to Google Sheet & Send Confirmation Emails before returning response
    const [sheetOutcome, emailOutcome] = await Promise.allSettled([
      syncOrderToGoogleSheet({
        orderId,
        date: formattedDate,
        customerName: newOrder.customerName,
        phone: newOrder.phone,
        email: newOrder.email,
        address: newOrder.address,
        city: newOrder.city,
        state: newOrder.state,
        pincode: newOrder.pincode,
        itemsSummary,
        subtotal: computedSubtotal,
        shippingFee: computedShippingFee,
        total: computedTotal,
        paymentMethod: newOrder.paymentMethod,
        status: 'Pending Confirmation',
        notes: newOrder.notes,
      }),
      sendOrderEmails({
        orderId,
        customerName: newOrder.customerName,
        phone: newOrder.phone,
        email: newOrder.email,
        address: newOrder.address,
        city: newOrder.city,
        state: newOrder.state,
        pincode: newOrder.pincode,
        items: verifiedItems.map((it) => ({
          name: it.name,
          size: it.size,
          quantity: it.quantity,
          price: it.price,
          total: it.price * it.quantity,
        })),
        subtotal: computedSubtotal,
        shippingFee: computedShippingFee,
        discount: computedDiscount,
        total: computedTotal,
        paymentMethod: newOrder.paymentMethod,
        date: formattedDate,
      }),
    ]);

    const googleSheetSynced =
      sheetOutcome.status === 'fulfilled' && Boolean(sheetOutcome.value?.success);
    if (sheetOutcome.status === 'rejected') {
      console.error('Google Sheet sync error:', sheetOutcome.reason);
    }

    const emailResult =
      emailOutcome.status === 'fulfilled'
        ? emailOutcome.value
        : {
            customerSent: false,
            adminSent: false,
            error:
              emailOutcome.reason instanceof Error
                ? emailOutcome.reason.message
                : String(emailOutcome.reason),
          };
    const emailsDispatched = Boolean(emailResult.customerSent || emailResult.adminSent);
    if (emailOutcome.status === 'rejected') {
      console.error('Order email dispatch error:', emailOutcome.reason);
    }

    await ordersCol.updateOne(
      { orderId },
      {
        $set: {
          googleSheetSynced,
          emailsDispatched,
          emailStatus: emailResult,
        },
      }
    );

    return NextResponse.json({
      success: true,
      orderId,
      date: formattedDate,
      emailStatus: emailResult,
      message: 'Order created successfully.',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Order creation error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const authError = requireAdmin(req);
  if (authError) return authError;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const limit = Math.min(500, Math.max(1, parseInt(searchParams.get('limit') || '100', 10) || 100));

    const ordersCol = await getOrdersCollection();
    const query: Record<string, unknown> = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (search) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [
        { orderId: regex },
        { customerName: regex },
        { phone: regex },
        { city: regex },
        { pincode: regex },
      ];
    }

    const orders = await ordersCol
      .find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    return NextResponse.json({
      success: true,
      orders: orders.map((o) => ({
        ...o,
        _id: o._id.toString(),
      })),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
