'use client';

import { useState, useEffect, useCallback } from 'react';
import { SITE_CONFIG } from '@/config/site';

export interface SiteImagesConfig {
  aboutHero?: string;
  processLive?: string;
  bilonaTradition?: string;
  shopFront?: string;
  logo?: string;
}

export interface SiteSettings {
  storeName: string;
  hindiTagline: string;
  englishTagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  hours: string;
  address: string;
  mapUrl: string;
  freeDeliveryAbove: number;
  deliveryFee: number;
  bannerAnnouncement: string;
  siteImages?: SiteImagesConfig;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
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

export function digitsOnly(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits || SITE_CONFIG.contact.whatsappRaw;
}

export function telHref(phone: string): string {
  const clean = (phone || '').replace(/[^\d+]/g, '');
  return `tel:${clean || SITE_CONFIG.contact.phoneRaw}`;
}

export function waHref(phone: string, text?: string): string {
  const num = digitsOnly(phone);
  return text ? `https://wa.me/${num}?text=${encodeURIComponent(text)}` : `https://wa.me/${num}`;
}

let cachedSettings: SiteSettings | null = null;
const listeners = new Set<() => void>();

export function mutateSiteSettings(next: SiteSettings) {
  cachedSettings = {
    ...DEFAULT_SITE_SETTINGS,
    ...next,
    siteImages: {
      ...DEFAULT_SITE_SETTINGS.siteImages,
      ...(next.siteImages || {}),
    },
  };
  listeners.forEach((l) => l());
}

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings>(cachedSettings || DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState(!cachedSettings);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/settings', { cache: 'no-store' });
      const data = await res.json();
      if (data.success && data.settings) {
        mutateSiteSettings(data.settings);
      }
    } catch (err) {
      console.error('Failed to load site settings:', err);
    }
  }, []);

  useEffect(() => {
    const handleUpdate = () => {
      if (cachedSettings) {
        setSettings(cachedSettings);
      }
    };
    listeners.add(handleUpdate);

    refresh().finally(() => setLoading(false));

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refresh();
      }
    };
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      listeners.delete(handleUpdate);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [refresh]);

  return { settings, loading, refresh };
}
