import { NextRequest, NextResponse } from 'next/server';
import { getSettingsCollection } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET() {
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
  try {
    const body = await req.json();
    const { url } = body;

    const settingsCol = await getSettingsCollection();
    await settingsCol.updateOne(
      { key: 'google_sheet_webhook' },
      { $set: { key: 'google_sheet_webhook', url: (url || '').trim(), updatedAt: new Date() } },
      { upsert: true }
    );

    return NextResponse.json({
      success: true,
      message: 'Google Sheet Webhook URL saved successfully!',
      url: (url || '').trim(),
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
