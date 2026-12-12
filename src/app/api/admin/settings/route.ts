import { NextRequest, NextResponse } from 'next/server';
import { getSettingsCollection } from '@/lib/mongodb';
import { SITE_CONFIG } from '@/config/site';
import { requireAdmin } from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

const DEFAULT_SETTINGS = {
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
  bannerAnnouncement:
    'आँखों के सामने निकलता भरोसे से बिकता है • 100% Sortex Rajasthan Mustard • Free Delivery up to 15km',
  siteImages: {
    aboutHero: '/images/hero.jpg',
    processLive: '/images/process_live.jpg',
    bilonaTradition: '/images/bilona_tradition.jpg',
    shopFront: '/images/shop.png',
    logo: '/logo.png',
  },
};

export async function GET() {
  try {
    const settingsCol = await getSettingsCollection();
    const doc = await settingsCol.findOne({ key: 'site_settings' });

    const merged = doc?.settings
      ? {
          ...DEFAULT_SETTINGS,
          ...doc.settings,
          email:
            !doc.settings.email || doc.settings.email === 'care@delhikolhuwale.com'
              ? DEFAULT_SETTINGS.email
              : doc.settings.email,
          siteImages: {
            ...DEFAULT_SETTINGS.siteImages,
            ...(doc.settings.siteImages || {}),
          },
        }
      : DEFAULT_SETTINGS;

    return NextResponse.json(
      {
        success: true,
        settings: merged,
      },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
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
