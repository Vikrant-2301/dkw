'use client';

import React from 'react';
import Link from 'next/link';
import { DKWLogo } from './DKWLogo';
import { useSiteSettings, telHref, waHref } from '@/hooks/useSiteSettings';
import {
  FiArrowUpRight,
  FiCheckCircle,
  FiClock,
  FiHeart,
  FiMail,
  FiMapPin,
  FiPhone,
  FiShield,
  FiTruck,
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';

const PHONE = '9599207645';
const MAPS = 'https://maps.app.goo.gl/DvzUPscBrJFgtv1Y7';
const WA = `https://wa.me/91${PHONE}?text=Hello%20Delhi%20Kolhu%20Wale,%20I%20want%20to%20order%20pure%20cold-pressed%20oil%20and%20bilona%20ghee.`;

const TRUST = [
  { icon: FiCheckCircle, t: 'Live Extraction', h: 'आँखों के सामने पिराई' },
  { icon: FiShield, t: 'Rajasthan Sortex', h: '100% साफ छाँटी सरसों' },
  { icon: FiTruck, t: 'Free Delivery', h: 'Up to 15 km in Delhi NCR' },
  { icon: FiHeart, t: 'Vedic Bilona Ghee', h: 'मिट्टी की हांड़ी का बिलोना घी' },
];

const OIL_LINKS = [
  { href: '/product/sarson-kacchi-ghani', label: 'Mustard Kacchi Ghani Oil (कच्ची घानी)' },
  { href: '/product/peeli-sarson-oil', label: 'Peeli Sarson Oil (Yellow Mustard)' },
  { href: '/product/safed-sarson-oil', label: 'Safed Sarson Oil (White Mustard)' },
  { href: '/product/mungfali-tel', label: 'Pure Groundnut Oil (मूंगफली तेल)' },
  { href: '/product/nariyal-tel', label: 'Pure Coconut Oil (नारियल तेल)' },
  { href: '/product/badam-tel', label: 'Pure Badam Rogan (बादाम तेल)' },
];

const INFO_LINKS = [
  { href: '/product/cow-bilona-ghee', label: 'Desi Cow Bilona Ghee' },
  { href: '/product/buffalo-bilona-ghee', label: 'Murrah Buffalo Bilona Ghee' },
  { href: '/shop', label: 'All Products (सभी उत्पाद)' },
  { href: '/process', label: 'Our Process (हमारा तरीका)' },
  { href: '/track', label: 'Track Order (ऑर्डर ट्रैक करें)' },
  { href: '/about', label: 'About DKW (हमारे बारे में)' },
  { href: '/contact', label: 'Contact & Store Visit' },
];

const ColHeading = ({ children }: { children: React.ReactNode }) => (
  <h4 className="mb-5 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#FFC72C]">
    <span className="h-[3px] w-6 rounded-full bg-[#FFC72C]" />
    {children}
  </h4>
);

const linkCls = 'text-sm text-white/70 transition-colors hover:text-[#FFC72C] break-words';

export const Footer: React.FC = () => {
  const { settings } = useSiteSettings();
  const waLink = waHref(
    settings.whatsapp,
    `Hello ${settings.storeName}, I want to order pure cold-pressed oil and bilona ghee.`
  );
  const telLink = telHref(settings.phone);

  return (
    <>
      <footer className="relative overflow-hidden bg-[#4a080d] text-white">
        {/* trust strip */}
        <div className="border-b border-white/10 bg-[#C8102E]">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-x-6 gap-y-4 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
            {TRUST.map(({ icon: Icon, t, h }) => (
              <div key={t} className="flex items-center gap-3 min-w-0">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FFC72C] text-[#5A0A10]">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 leading-tight">
                  <div className="text-sm font-extrabold">{t}</div>
                  <div className="truncate text-xs text-white/80">{h}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* main grid */}
          <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:py-16">
            {/* brand */}
            <div className="space-y-5 sm:col-span-2 lg:col-span-4">
              <DKWLogo size="md" theme="light" />
              <p className="max-w-sm text-sm leading-relaxed text-white/70">
                Authentic cold-pressed Kacchi Ghani oils made live in Delhi, with hand-churned Cow and
                Buffalo Vedic Bilona Ghee.
              </p>
              <p className="font-serif text-lg font-bold italic leading-snug text-[#FFC72C]">
                &ldquo;{settings.hindiTagline}&rdquo;
              </p>

              <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap">
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FFC72C] px-6 py-3 text-xs font-extrabold uppercase tracking-widest text-[#5A0A10] transition hover:bg-white"
                >
                  <FaWhatsapp className="text-base" /> Order on WhatsApp
                </a>
                <a
                  href={telLink}
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white/30 px-6 py-3 text-xs font-bold uppercase tracking-widest transition hover:border-white hover:bg-white hover:text-[#5A0A10]"
                >
                  <FiPhone /> Call
                </a>
              </div>
            </div>

            {/* oils */}
            <nav aria-label="Pure oils" className="lg:col-span-3">
              <ColHeading>Pure Oils</ColHeading>
              <ul className="space-y-3">
                {OIL_LINKS.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={linkCls}>
                      {l.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/shop?category=oil"
                    className="inline-flex items-center gap-1 pt-1 text-sm font-bold text-[#FFC72C] hover:text-white transition-colors"
                  >
                    View all 15 oils <FiArrowUpRight />
                  </Link>
                </li>
              </ul>
            </nav>

            {/* ghee & info */}
            <nav aria-label="Ghee and information" className="lg:col-span-2">
              <ColHeading>Ghee &amp; Info</ColHeading>
              <ul className="space-y-3">
                {INFO_LINKS.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={linkCls}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* visit card */}
            <div className="sm:col-span-2 lg:col-span-3">
              <div className="rounded-3xl bg-[#FFC72C] p-5 text-[#5A0A10] sm:p-6">
                <h4 className="font-serif text-xl font-black leading-tight">
                  Visit the shop
                  <span className="block text-sm font-bold text-[#C8102E]">दुकान का पता</span>
                </h4>

                <ul className="mt-4 space-y-3.5 text-sm">
                  <li className="flex items-start gap-3">
                    <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C8102E]" />
                    <span className="font-semibold leading-snug">
                      {settings.address}
                    </span>
                  </li>
                  <li className="flex items-center gap-3">
                    <FiClock className="h-4 w-4 shrink-0 text-[#C8102E]" />
                    <span className="font-semibold">{settings.hours}</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <FiPhone className="h-4 w-4 shrink-0 text-[#C8102E]" />
                    <a href={telLink} className="font-bold hover:underline">
                      {settings.phone}
                    </a>
                  </li>
                  <li className="flex items-start gap-3">
                    <FiMail className="mt-0.5 h-4 w-4 shrink-0 text-[#C8102E]" />
                    <a
                      href={`mailto:${settings.email}`}
                      className="font-semibold break-all hover:underline"
                    >
                      {settings.email}
                    </a>
                  </li>
                </ul>

                <a
                  href={settings.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#5A0A10] px-5 py-3 text-xs font-extrabold uppercase tracking-widest text-white transition hover:bg-[#C8102E]"
                >
                  Get directions <FiArrowUpRight />
                </a>
              </div>
            </div>
          </div>

          {/* bottom bar */}
          <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pb-24 pt-6 text-xs text-white/60 sm:flex-row md:pb-8">
            <p className="text-center sm:text-left">
              &copy; {new Date().getFullYear()} Delhi Kolhu Wale. A1/10 Krishna Nagar, Delhi-110051.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              <a href={MAPS} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-[#FFC72C]">
                Google Maps
              </a>
              <a href={`tel:${PHONE}`} className="transition-colors hover:text-[#FFC72C]">
                Call: {PHONE}
              </a>
              <a
                href={`https://wa.me/91${PHONE}`}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#FFC72C]"
              >
                WhatsApp Order
              </a>
            </div>
          </div>
        </div>

      </footer>

      {/* Floating WhatsApp button (sits above the mobile order bar) */}
      <a
        href={WA}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-20 right-3 z-40 flex items-center justify-center gap-2 rounded-full bg-green-600 p-3 text-xs font-bold text-white shadow-xl transition-all duration-300 hover:scale-105 hover:bg-green-700 hover:shadow-2xl sm:px-4 sm:py-3 sm:text-sm md:bottom-6 md:right-6"
        aria-label="Chat on WhatsApp with Delhi Kolhu Wale"
      >
        <FaWhatsapp className="h-5 w-5" />
        <span className="hidden sm:inline">Order via WhatsApp</span>
      </a>
    </>
  );
};