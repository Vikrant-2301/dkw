'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { FiArrowRight, FiArrowUpRight, FiClock, FiMapPin, FiPhone, FiSlash } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { useSiteSettings } from '@/hooks/useSiteSettings';

const PHONE = '9599207645';
const MAPS = 'https://maps.app.goo.gl/DvzUPscBrJFgtv1Y7';
const WA = `https://wa.me/91${PHONE}?text=Hello%20Delhi%20Kolhu%20Wale,%20I%20want%20to%20order`;

const OIL_STEPS = [
  {
    n: '01',
    t: 'Sort',
    h: 'छँटाई',
    d: 'Native Rajasthan mustard goes through electronic Sortex cleaning. Every seed is inspected to remove dust, stones and damaged seeds.',
  },
  {
    n: '02',
    t: 'Cold-press',
    h: 'कोल्ड-प्रेस्ड',
    d: 'The seed is pressed slowly at low temperature, with no artificial heat, no hexane and no acid bleaching.',
  },
  {
    n: '03',
    t: 'Pour',
    h: 'भराई',
    d: 'Fresh oil is bottled in front of you. Clear, pure and free from bitter aftertaste.',
  },
];

const GHEE_STEPS = [
  { n: '1', t: 'Culture', d: 'Milk is set into whole curd inside terracotta clay pots (मिट्टी की हांड़ी).' },
  { n: '2', t: 'Churn', d: 'The curd is churned both ways with a traditional bilona mathani.' },
  { n: '3', t: 'Separate', d: 'Fresh cultured makkhan (butter) is lifted out of the churn.' },
  { n: '4', t: 'Simmer', d: 'The butter is gently simmered into golden, aromatic danedar ghee.' },
];

const NEVER = [
  { t: 'No hexane', h: 'कोई केमिकल सॉल्वेंट नहीं' },
  { t: 'No acid bleaching', h: 'कोई एसिड ब्लीचिंग नहीं' },
  { t: 'No palm oil', h: 'पाम ऑयल नहीं' },
  { t: 'No artificial heat', h: 'कोई बनावटी गर्मी नहीं' },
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

export default function ProcessPage() {
  const { settings } = useSiteSettings();
  return (
    <div className="bg-white text-stone-900 overflow-x-hidden">
      {/* ───────── HERO ───────── */}
      <section className="relative overflow-hidden text-white bg-[radial-gradient(ellipse_at_top,#9b1420_0%,#5a0a10_55%,#350408_100%)]">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 flex items-center justify-center font-black text-white/[0.04] whitespace-nowrap leading-none text-[22vw] sm:text-[15vw]"
        >
          हमारा तरीका
        </div>

        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 pt-12 sm:pt-16 pb-16 sm:pb-24 text-center">
          <Eyebrow dark>100% honest craft · zero chemicals</Eyebrow>
          <h1 className="mt-4 font-serif font-black leading-[1.05] tracking-tight text-[clamp(2rem,6.5vw,4.25rem)]">
            Our process, <span className="italic text-[#FFC72C]">in plain sight.</span>
          </h1>
          <p className="mt-4 text-base sm:text-xl lg:text-2xl font-extrabold text-[#FFC72C]/95">
            आँखों के सामने निकलता, भरोसे से बिकता है
          </p>
          <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-white/80">
            Our doors are open every single day. See how 100% Sortex-cleaned Rajasthan mustard and
            earthen clay-pot curd become pure oil and ghee.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <a
              href="#oil"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FFC72C] px-7 py-3.5 text-xs sm:text-sm font-extrabold uppercase tracking-widest text-[#5A0A10] transition hover:bg-white"
            >
              Cold-pressed oil <FiArrowRight />
            </a>
            <a
              href="#bilona"
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white/70 px-7 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-widest transition hover:bg-white hover:text-[#5A0A10]"
            >
              Bilona ghee <FiArrowRight />
            </a>
          </div>
        </div>
      </section>

      {/* ───────── OIL ───────── */}
      <section id="oil" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 scroll-mt-16">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border-2 border-[#5A0A10] shadow-[8px_8px_0_#FFC72C]">
              <Image
                src="/images/process_live.jpg"
                alt="Live cold-press mustard oil extraction in Delhi"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#5A0A10]/85 via-transparent to-transparent" />
              <p className="absolute bottom-4 left-4 right-4 text-xs sm:text-sm font-bold text-white">
                A1/10 Krishna Nagar, Delhi · live extraction in front of customers
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <Eyebrow>Cold-pressed oil</Eyebrow>
            <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-black leading-[1.05] text-[#5A0A10]">
              Traditional <span className="italic text-[#C8102E]">कोल्ड-प्रेस्ड.</span>
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-stone-600">
              We use only <strong className="text-stone-900">100% Sortex-cleaned native Rajasthan mustard</strong>{' '}
              (राजस्थान की सॉर्टेक्स सरसों), pressed slowly without artificial heat.
            </p>

            <ol className="mt-8 divide-y-2 divide-[#5A0A10] border-y-2 border-[#5A0A10]">
              {OIL_STEPS.map((s) => (
                <li key={s.n} className="grid grid-cols-[auto_1fr] items-start gap-x-5 py-5 sm:py-6">
                  <span className="font-serif text-4xl sm:text-5xl font-black leading-none text-[#C8102E]">
                    {s.n}
                  </span>
                  <div>
                    <h3 className="font-serif text-xl sm:text-2xl font-extrabold text-[#5A0A10]">
                      {s.t} <span className="text-base font-bold text-[#C8102E]">· {s.h}</span>
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-stone-600">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ───────── NEVER BAND ───────── */}
      <section className="bg-[#FFC72C] text-[#5A0A10]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <h2 className="text-center font-serif text-2xl sm:text-4xl font-black leading-tight">
            What you will <span className="italic text-[#C8102E]">never</span> find in it.
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {NEVER.map((n) => (
              <div key={n.t} className="rounded-3xl bg-white p-4 sm:p-6 shadow-sm">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-[#C8102E] text-white">
                  <FiSlash className="h-5 w-5" />
                </span>
                <div className="mt-4 font-serif text-lg sm:text-xl font-black leading-tight">{n.t}</div>
                <div className="mt-1 text-xs font-semibold text-stone-500">{n.h}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── BILONA GHEE ───────── */}
      <section id="bilona" className="bg-[#5A0A10] text-white scroll-mt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6 space-y-5">
              <Eyebrow dark>Vedic bilona craft</Eyebrow>
              <h2 className="font-serif text-3xl sm:text-5xl font-black leading-[1.05]">
                Hand-churned, <span className="italic text-[#FFC72C]">clay-pot ghee.</span>
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-white/75">
                Many industrial ghee brands separate raw cream with centrifugal machines and boil it. That
                is not authentic bilona ghee. Ours follows the old method, step by step.
              </p>

              <ol className="grid gap-3 sm:grid-cols-2">
                {GHEE_STEPS.map((s) => (
                  <li key={s.n} className="rounded-2xl border border-[#FFC72C]/30 bg-white/5 p-4">
                    <div className="flex items-center gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#FFC72C] font-serif text-sm font-black text-[#5A0A10]">
                        {s.n}
                      </span>
                      <h3 className="font-serif text-lg font-extrabold">{s.t}</h3>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-white/70">{s.d}</p>
                  </li>
                ))}
              </ol>

              <div className="flex flex-wrap gap-2 pt-1 text-xs font-bold">
                <span className="rounded-full bg-[#FFC72C] px-4 py-2 text-[#5A0A10]">Desi Cow Ghee</span>
                <span className="rounded-full bg-[#FFC72C] px-4 py-2 text-[#5A0A10]">Murrah Buffalo Ghee</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border-2 border-[#FFC72C]/60">
                <Image
                  src="/images/bilona_tradition.jpg"
                  alt="Traditional clay-pot bilona ghee hand-churning"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── VISIT ───────── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="overflow-hidden rounded-[2rem] bg-[#C8102E] p-6 text-center text-white shadow-2xl sm:p-12">
          <Eyebrow dark>Open store · complete trust</Eyebrow>
          <h2 className="mx-auto mt-4 max-w-3xl font-serif text-3xl sm:text-5xl font-black leading-[1.05]">
            Come watch your oil <span className="italic text-[#FFC72C]">pressed live.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-white/85">
            Bring your family, inspect the raw seeds, watch the cold-press ghani turn, and take home fresh
            oil bottled in front of your eyes.
          </p>

          <div className="mx-auto mt-8 grid max-w-4xl gap-3 text-left sm:grid-cols-3 sm:gap-4">
            {[
              { icon: FiMapPin, t: 'Store address', d: settings.address },
              { icon: FiClock, t: 'Timings', d: settings.hours },
              { icon: FiPhone, t: 'Helpline & WhatsApp', d: `${settings.phone} · Free delivery under 15 km` },
            ].map(({ icon: Icon, t, d }) => (
              <div key={t} className="rounded-3xl bg-white p-5 text-[#5A0A10]">
                <Icon className="h-5 w-5 text-[#C8102E]" />
                <h3 className="mt-3 text-sm font-extrabold">{t}</h3>
                <p className="mt-1 text-xs sm:text-sm leading-relaxed text-stone-600">{d}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <a
              href={MAPS}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FFC72C] px-7 py-3.5 text-xs font-extrabold uppercase tracking-widest text-[#5A0A10] transition hover:bg-white"
            >
              <FiMapPin /> Get directions <FiArrowUpRight />
            </a>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white/70 px-7 py-3.5 text-xs font-bold uppercase tracking-widest transition hover:bg-white hover:text-[#C8102E]"
            >
              Shop all products <FiArrowRight />
            </Link>
            <a
              href={WA}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#5A0A10] px-7 py-3.5 text-xs font-bold uppercase tracking-widest transition hover:bg-black"
            >
              <FaWhatsapp className="text-base" /> WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}