import { NextRequest, NextResponse } from 'next/server';
import { getSettingsCollection } from '@/lib/mongodb';
import { SITE_CONFIG } from '@/config/site';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const settingsCol = await getSettingsCollection();
    const doc = await settingsCol.findOne({ key: 'site_settings' });

    if (doc?.settings) {
      return NextResponse.json({
        success: true,
        settings: doc.settings,
      });
    }

    // Default fallback
    return NextResponse.json({
      success: true,
      settings: {
        storeName: SITE_CONFIG.name,
        hindiTagline: SITE_CONFIG.hindiTagline,
        englishTagline: SITE_CONFIG.tagline,
        phone: SITE_CONFIG.contact.phone,
        whatsapp: SITE_CONFIG.contact.whatsapp,
        email: SITE_CONFIG.contact.email,
        hours: SITE_CONFIG.contact.hours,
        address: SITE_CONFIG.address.full,
        mapUrl: SITE_CONFIG.address.mapUrl,
        freeDeliveryAbove: SITE_CONFIG.delivery.freeShippingThreshold,
        deliveryFee: SITE_CONFIG.delivery.standardShippingFee,
        bannerAnnouncement: 'आँखों के सामने निकलता भरोसे से बिकता है • 100% Sortex Rajasthan Mustard • Free Delivery up to 15km',
      },
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { settings } = body;

    if (!settings || typeof settings !== 'object') {
      return NextResponse.json({ error: 'Settings object is required' }, { status: 400 });
    }

    const settingsCol = await getSettingsCollection();
    await settingsCol.updateOne(
      { key: 'site_settings' },
      {
        $set: {
          key: 'site_settings',
          settings,
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );

    return NextResponse.json({
      success: true,
      message: 'Site settings saved successfully',
      settings,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
