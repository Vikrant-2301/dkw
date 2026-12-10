'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  FiArrowRight,
  FiArrowUpRight,
  FiAward,
  FiCheckCircle,
  FiHeart,
  FiMapPin,
  FiShield,
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { useSiteSettings, waHref } from '@/hooks/useSiteSettings';

const STATS = [
  { v: '17', l: 'Pure products' },
  { v: '100%', l: 'Sortex Rajasthan mustard' },
  { v: '15 km', l: 'Free home delivery' },
  { v: '9–11', l: 'Open daily, AM to PM' },
];

const PILLARS = [
  {
    icon: FiAward,
    t: '100% Traditional Cold-Pressed',
    d: 'पारंपरिक कोल्ड-प्रेस्ड पिराई। राजस्थान की 100% सॉर्टेक्स साफ सरसों व बिना किसी केमिकल के शुद्ध तेल।',
  },
  {
    icon: FiHeart,
    t: 'Vedic Clay-Pot Bilona',
    d: 'गाय व भैंस के दूध से मिट्टी की हांड़ी में दही जमाकर पारंपरिक मथानी से बिलोया हुआ असली दानेदार बिलोना घी।',
  },
  {
    icon: FiShield,
    t: 'Zero Chemicals',
    d: 'कोई हेक्सेन नहीं, कोई पाम ऑयल नहीं, कोई केमिकल नहीं। केवल 100% साफ छाँटे हुए बीजों का तेल।',
  },
  {
    icon: FiCheckCircle,
    t: 'Transparent Retail',
    d: 'आँखों के सामने निकलता भरोसे से बिकता है। A1/10 कृष्णा नगर, दिल्ली की दुकान पर आप लाइव निकलते देख सकते हैं।',
  },
];

const Eyebrow = ({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) => (
  <span
    className={`inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] ${
      dark ? 'text-[#FFC72C]' : 'text-[#C8102E]'
    }`}
  >
    <span className={`h-[3px] w-8 rounded-full ${dark ? 'bg-[#FFC72C]' : 'bg-[#C8102E]'}`} />
    {children}
  </span>
);

export default function AboutPage() {
  const { settings } = useSiteSettings();
  const waLink = waHref(settings.whatsapp, `Hello ${settings.storeName}, I want to order`);

  return (
    <div className="bg-white text-stone-900 overflow-x-hidden">
      {/* ───────── HERO ───────── */}
      <section className="relative overflow-hidden text-white bg-[radial-gradient(ellipse_at_top,#9b1420_0%,#5a0a10_55%,#350408_100%)]">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 flex items-center justify-center font-black text-white/[0.04] whitespace-nowrap leading-none text-[22vw] sm:text-[15vw]"
        >
          हमारी कहानी
        </div>

        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 pt-12 sm:pt-16 pb-24 sm:pb-28 text-center">
          <Eyebrow dark>Delhi Kolhu Wale · our heritage</Eyebrow>
          <h1 className="mt-4 font-serif font-black leading-[1.05] tracking-tight text-[clamp(2rem,6.5vw,4.5rem)]">
            Rooted in tradition,
            <br />
            <span className="italic text-[#FFC72C]">bound by purity.</span>
          </h1>
          <p className="mt-4 text-base sm:text-xl lg:text-2xl font-extrabold text-[#FFC72C]/95">
            आँखों के सामने निकलता भरोसे से बिकता है
          </p>
          <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-white/80">
            We started with a single cold-press ghani and a firm refusal to put adulterated, chemically
            bleached factory oil into our own family&apos;s food.
          </p>
        </div>
      </section>

      {/* ───────── STAT BAR ───────── */}
      <section className="relative z-10 -mt-12 mx-auto max-w-5xl px-4 sm:px-6">
        <div className="grid grid-cols-2 overflow-hidden rounded-2xl border-b-[6px] border-[#FFC72C] bg-white shadow-2xl sm:grid-cols-4">
          {STATS.map((s, i) => (
            <div
              key={s.l}
              className={`p-4 text-center sm:p-6 ${i % 2 === 1 ? 'border-l border-stone-200' : ''} ${
                i > 1 ? 'border-t border-stone-200 sm:border-t-0' : ''
              } ${i > 0 ? 'sm:border-l sm:border-stone-200' : ''}`}
            >
              <div className="font-serif text-3xl font-black text-[#C8102E] sm:text-4xl">{s.v}</div>
              <div className="mt-1 text-[11px] font-bold uppercase tracking-wider text-stone-500">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ───────── STORY ───────── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6 lg:order-2 relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border-2 border-[#5A0A10] shadow-[8px_8px_0_#FFC72C]">
              <Image
                src="/images/hero.jpg"
                alt="Delhi Kolhu Wale heritage workshop"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                priority
              />
            </div>
          </div>

          <div className="lg:col-span-6 lg:order-1 space-y-5">
            <Eyebrow>Our journey</Eyebrow>
            <h2 className="font-serif text-3xl sm:text-5xl font-black leading-[1.05] text-[#5A0A10]">
              Reviving the heritage of <span className="italic text-[#C8102E]">honest food.</span>
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-stone-600">
              Decades ago, every Indian neighbourhood had a local <em>kolhu</em> (oil mill). You could hear
              the slow, steady turn of the ghani, smell freshly crushed mustard and sesame, and fill a
              steel dabba with fresh oil.
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-stone-600">
              Then refined packet oils took over, made with hexane solvent extraction, caustic bleaching
              and synthetic deodorising. The natural aroma disappeared along with the honesty.
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-stone-800 font-semibold">
              <strong>Delhi Kolhu Wale</strong> was founded to bring that trust back, with the cold-press
              ghani and the earthen-pot bilona mathani, right here in Delhi.
            </p>
          </div>
        </div>

        {/* quote */}
        <figure className="relative mt-14 overflow-hidden rounded-[2rem] bg-[#C8102E] p-7 text-white sm:p-12">
          <span
            aria-hidden="true"
            className="absolute -top-6 left-5 font-serif text-[9rem] leading-none text-[#FFC72C] sm:left-10"
          >
            “
          </span>
          <blockquote className="relative mx-auto max-w-3xl pt-10 text-center font-serif text-xl font-bold leading-snug sm:text-3xl">
            If an oil brand cannot let you watch their extraction live, they have something to hide. We
            open our doors wide every single morning.
          </blockquote>
          <figcaption className="relative mt-5 text-center text-xs font-extrabold uppercase tracking-[0.2em] text-[#FFC72C]">
            — Founders, Delhi Kolhu Wale
          </figcaption>
        </figure>
      </section>

      {/* ───────── PILLARS ───────── */}
      <section className="bg-[#FFF4F2] border-y border-[#C8102E]/15">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <Eyebrow>Uncompromising standards</Eyebrow>
            <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-black leading-tight text-[#5A0A10]">
              Our four <span className="italic text-[#C8102E]">purity pillars.</span>
            </h2>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {PILLARS.map(({ icon: Icon, t, d }, i) => (
              <div
                key={t}
                className={`flex flex-col rounded-3xl p-6 transition hover:-translate-y-1 ${
                  i % 2 === 0 ? 'bg-[#C8102E] text-white' : 'bg-[#5A0A10] text-white'
                }`}
              >
                <span className="grid h-12 w-12 place-items-center rounded-full bg-[#FFC72C] text-[#5A0A10]">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 font-serif text-xl font-extrabold leading-tight">{t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/80">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── CTA ───────── */}
      <section className="bg-[#FFC72C] text-[#5A0A10]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-16 sm:py-24 text-center">
          <h2 className="font-serif font-black leading-[1.1] text-[clamp(1.8rem,5.5vw,3.5rem)]">
            अपनी रसोई में लाएँ <span className="italic text-[#C8102E]">असली देशी शुद्धता</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base font-medium text-[#5A0A10]/80">
            15 किलोमीटर के दायरे में फ्री होम डिलीवरी उपलब्ध है। दुकान समय: {settings.hours}।
          </p>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C8102E] px-8 py-4 text-xs sm:text-sm font-extrabold uppercase tracking-widest text-white transition hover:bg-[#5A0A10]"
            >
              सभी 17 उत्पाद देखें <FiArrowRight />
            </Link>
            <a
              href={settings.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#5A0A10] px-8 py-4 text-xs sm:text-sm font-bold uppercase tracking-widest transition hover:bg-[#5A0A10] hover:text-white"
            >
              <FiMapPin /> दुकान पर आएँ <FiArrowUpRight />
            </a>
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#5A0A10] px-8 py-4 text-xs sm:text-sm font-bold uppercase tracking-widest text-white transition hover:bg-black"
            >
              <FaWhatsapp className="text-lg" /> WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}