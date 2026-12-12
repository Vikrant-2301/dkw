import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { requireAdmin } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

interface MediaFileItem {
  name: string;
  url: string;
  folder: 'products' | 'images' | 'root';
  size: number;
  updatedAt: string;
}

const ALLOWED_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

async function scanDirectory(
  dirPath: string,
  urlPrefix: string,
  folderType: 'products' | 'images' | 'root'
): Promise<MediaFileItem[]> {
  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    const results: MediaFileItem[] = [];

    for (const entry of entries) {
      if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (ALLOWED_EXTS.includes(ext)) {
          const fullPath = path.join(dirPath, entry.name);
          const stat = await fs.stat(fullPath);
          results.push({
            name: entry.name,
            url: `${urlPrefix}/${encodeURIComponent(entry.name)}`.replace(/\\/g, '/'),
            folder: folderType,
            size: stat.size,
            updatedAt: stat.mtime.toISOString(),
          });
        }
      }
    }
    return results;
  } catch {
    return [];
  }
}

export async function GET(req: NextRequest) {
  const authError = requireAdmin(req);
  if (authError) return authError;

  try {
    const publicDir = path.join(process.cwd(), 'public');
    const productsDir = path.join(publicDir, 'products');
    const imagesDir = path.join(publicDir, 'images');

    const [productsList, imagesList, rootList] = await Promise.all([
      scanDirectory(productsDir, '/products', 'products'),
      scanDirectory(imagesDir, '/images', 'images'),
      scanDirectory(publicDir, '', 'root'),
    ]);

    // Format URLs without unnecessary encoding if spaces are present or clean
    const normalizeItems = (list: MediaFileItem[]) =>
      list.map((item) => ({
        ...item,
        url: item.url.startsWith('/') ? item.url : `/${item.url}`,
      }));

    const cleanProducts = normalizeItems(productsList);
    const cleanImages = normalizeItems(imagesList);
    const cleanRoot = normalizeItems(rootList);

    const all = [...cleanProducts, ...cleanImages, ...cleanRoot];

    return NextResponse.json({
      success: true,
      products: cleanProducts,
      images: cleanImages,
      root: cleanRoot,
      all,
      count: all.length,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const authError = requireAdmin(req);
  if (authError) return authError;

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const targetFolder = (formData.get('folder') as string) || 'products';

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File size exceeds 5 MB limit' }, { status: 400 });
    }

    if (file.type && (!file.type.startsWith('image/') || file.type === 'image/svg+xml')) {
      return NextResponse.json({ error: 'Only raster image files (JPG, PNG, WEBP, GIF) are allowed' }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTS.includes(ext)) {
      return NextResponse.json(
        { error: `File type ${ext} is not allowed. Only images (${ALLOWED_EXTS.join(', ')}) are supported.` },
        { status: 400 }
      );
    }

    // Clean filename
    const safeBase = path
      .basename(file.name, ext)
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '_');
    const filename = `${safeBase}-${Date.now()}${ext}`;

    const publicDir = path.join(process.cwd(), 'public');
    const subDir = targetFolder === 'images' ? 'images' : 'products';
    const targetDir = path.join(publicDir, subDir);

    await fs.mkdir(targetDir, { recursive: true });
    const destination = path.join(targetDir, filename);

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(destination, buffer);

    const url = `/${subDir}/${filename}`;

    return NextResponse.json({
      success: true,
      filename,
      url,
      folder: subDir,
      size: buffer.length,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
