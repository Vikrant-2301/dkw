import { NextRequest, NextResponse } from 'next/server';
import { getSettingsCollection } from '@/lib/mongodb';
import { requireAdmin } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const authError = requireAdmin(req);
  if (authError) return authError;

  try {
    const settingsCol = await getSettingsCollection();
    const doc = await settingsCol.findOne({ key: 'google_sheet_webhook' });
    return NextResponse.json({
      success: true,
      url: doc?.url || process.env.GOOGLE_SHEET_WEBHOOK_URL || '',
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const authError = requireAdmin(req);
  if (authError) return authError;

  try {
    const body = await req.json();
    const cleanUrl = typeof body.url === 'string' ? body.url.trim() : '';

    if (cleanUrl) {
      let parsed: URL;
      try {
        parsed = new URL(cleanUrl);
      } catch {
        return NextResponse.json({ error: 'Invalid webhook URL' }, { status: 400 });
      }
      if (parsed.protocol !== 'https:') {
        return NextResponse.json({ error: 'Webhook URL must use HTTPS' }, { status: 400 });
      }
    }

    const settingsCol = await getSettingsCollection();
    await settingsCol.updateOne(
      { key: 'google_sheet_webhook' },
      { $set: { key: 'google_sheet_webhook', url: cleanUrl, updatedAt: new Date() } },
      { upsert: true }
    );

    return NextResponse.json({
      success: true,
      message: 'Google Sheet Webhook URL saved successfully!',
      url: cleanUrl,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
