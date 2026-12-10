'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { CATEGORIES, TESTIMONIALS, FAQS } from '@/data/products';
import { useLiveProducts } from '@/hooks/useLiveProducts';
import { useSiteSettings, telHref, waHref } from '@/hooks/useSiteSettings';
import { ProductCard } from '@/components/ProductCard';
import {
  FiArrowRight,
  FiClock,
  FiMapPin,
  FiPhone,
  FiPlus,
  FiStar,
  FiTruck,
  FiShoppingBag,
  FiShield,
  FiAward,
  FiDroplet,
  FiEye,
  FiCheckCircle,
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';

const PHONE = '9599207645';
const MAPS = 'https://maps.app.goo.gl/DvzUPscBrJFgtv1Y7';
const WA = `https://wa.me/91${PHONE}?text=Hello%20Delhi%20Kolhu%20Wale,%20I%20want%20to%20order%20pure%20cold%20pressed%20oil%20and%20ghee`;

// palette
const RED = '#C8102E';
const DARK = '#5A0A10';
const YELLOW = '#FFC72C';

const PURITY_PILLARS = [
  {
    icon: FiShield,
    tag: 'SORTEX PURITY',
    title: '100% Sortex Rajasthan Seeds',
    hindi: 'राजस्थान की छाँटी सरसों',
    desc: 'Every batch of Rajasthan mustard seeds is color-sorted through electronic sorters to eliminate 100% impurities, dust, and damaged seeds before pressing.',
  },
  {
    icon: FiDroplet,
    tag: 'COLD EXTRACTION',
    title: 'Slow-Speed Cold-Pressed',
    hindi: 'धीमी गति कोल्ड-प्रेस्ड पिराई',
    desc: 'Crushed gently at low RPM without exceeding 38°C. Retains natural pungent aroma (तीखा झाल), essential fatty acids, and heart-healthy antioxidants.',
  },
  {
    icon: FiAward,
    tag: 'ANCIENT BILONA',
    title: 'Clay-Pot Vedic Bilona Ghee',
    hindi: 'मिट्टी की हांड़ी का बिलोना घी',
    desc: 'Cultured from whole pure milk curd, slow-churned bidirectionally, then clarified in earthen clay pots for authentic aromatic danedar grain.',
  },
  {
    icon: FiEye,
    tag: '100% TRANSPARENT',
    title: 'Live In-Store Extraction',
    hindi: 'आँखों के सामने लाइव पिराई',
    desc: 'Nothing hidden behind closed factory doors. Visit our Krishna Nagar store to watch your batch extracted fresh and bottled directly in front of you.',
  },
];

const STEPS = [
  {
    n: '01',
    t: 'Select',
    h: 'चुनाव',
    d: '100% Sortex-cleaned Rajasthan mustard, sorted before it goes anywhere near the press.',
  },
  {
    n: '02',
    t: 'Cold-Press',
    h: 'कोल्ड-प्रेस्ड',
    d: 'Pressed on our cold-press machine in the shop, in full view of every customer.',
  },
  {
    n: '03',
    t: 'Pour',
    h: 'भराई',
    d: 'Fresh oil goes from the press straight into your container. Nothing in between.',
  },
  {
    n: '04',
    t: 'Deliver',
    h: 'डिलीवरी',
    d: 'Free home delivery within 15 km across Delhi NCR, or pick it up in the shop.',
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

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const { products } = useLiveProducts();
  const { settings } = useSiteSettings();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [isOpen, setIsOpen] = useState<boolean | null>(null);

  const waLink = waHref(settings.whatsapp, `Hello ${settings.storeName}, I want to order pure cold pressed oil and ghee`);
  const telLink = telHref(settings.phone);

  useEffect(() => {
    const check = () => {
      const h = parseInt(
        new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: 'numeric',
          hourCycle: 'h23',
        }).format(new Date()),
        10
      );
      setIsOpen(h >= 9 && h < 23);
    };
    check();
    const id = setInterval(check, 60000);
    return () => clearInterval(id);
  }, []);

  const filtered =
    selectedCategory === 'all' ? products : products.filter((p) => p.category === selectedCategory);

  const goGhee = () => {
    setSelectedCategory('ghee');
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-white text-stone-900 pb-16 md:pb-0 overflow-x-hidden">
      <style>{`
        @keyframes dkw-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .dkw-spin { animation: dkw-spin 26s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .dkw-spin { animation: none !important; } }
      `}</style>

      {/* ───────── HERO (centered, no side panel) ───────── */}
      <section className="relative overflow-hidden text-white bg-[radial-gradient(ellipse_at_top,#9b1420_0%,#5a0a10_55%,#350408_100%)]">
        {/* giant watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 flex items-center justify-center font-black text-white/[0.04] whitespace-nowrap leading-none text-[22vw] sm:text-[15vw]"
        >
          शुद्ध तेल
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 lg:pt-12 pb-20 sm:pb-24 text-center">
          {/* rotating seal */}
          <div className="relative mx-auto mb-4 h-20 w-20 sm:h-24 sm:w-24 text-[#FFC72C]">
            <svg viewBox="0 0 200 200" className="dkw-spin absolute inset-0 animate-[spin_26s_linear_infinite]">
              <defs>
                <path id="dkw-circ" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" />
              </defs>
              <text fontSize="15" fontWeight="800" fill="currentColor" style={{ textTransform: 'uppercase' }}>
                <textPath href="#dkw-circ" textLength="470" lengthAdjust="spacing">
                  Cold pressed • Pure • Fresh •
                </textPath>
              </text>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center font-serif text-lg sm:text-xl font-black text-white">
              100%
            </div>
          </div>

          <p className="font-serif text-xs sm:text-sm tracking-[0.35em] uppercase text-[#FFC72C]">
            Delhi Kolhu Wale<sup className="text-[9px] ml-0.5">TM</sup>
          </p>

          <h1 className="mt-3 font-serif font-black leading-[1.08] tracking-tight text-[clamp(1.7rem,6.4vw,4.25rem)]">
            <span className="block whitespace-nowrap">Cold-pressed oil,</span>
            <span className="block whitespace-nowrap">
              made <span className="italic text-[#FFC72C]">in front of you.</span>
            </span>
          </h1>

          <p className="mt-4 text-base sm:text-xl lg:text-2xl font-extrabold text-[#FFC72C]/95">
            {settings.hindiTagline}
          </p>

          <p className="mt-4 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed text-white/80">
            Cold-pressed mustard oil from 100% Sortex-cleaned Rajasthan mustard, plus Desi A2 Cow and
            Murrah Buffalo Bilona Ghee, hand-churned and set in earthen clay pots.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <Link
              href="/shop"
              className="group inline-flex items-center justify-center gap-3 rounded-full bg-[#FFC72C] px-8 py-3.5 text-xs sm:text-sm font-extrabold uppercase tracking-widest text-[#5A0A10] transition hover:bg-white"
            >
              Shop the range
              <FiArrowRight className="transition group-hover:translate-x-1" />
            </Link>
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white/70 px-8 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-widest text-white transition hover:bg-white hover:text-[#5A0A10]"
            >
              <FaWhatsapp className="text-lg" /> Order on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* ───────── OVERLAPPING INFO BAR ───────── */}
      <section className="relative z-10 -mt-10 max-w-5xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 rounded-2xl bg-white shadow-2xl border-b-[6px] border-[#FFC72C] overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-stone-200">
          <div className="flex items-center gap-3 p-4 lg:p-5 min-w-0">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#C8102E] text-white">
              <FiClock className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-stone-500">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isOpen === null ? 'bg-stone-400' : isOpen ? 'bg-green-600 animate-pulse' : 'bg-red-600'
                  }`}
                />
                {isOpen === null ? 'Open daily' : isOpen ? 'Open now' : 'Closed now'}
              </div>
              <div className="text-sm font-extrabold leading-tight text-stone-900">{settings.hours}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 lg:p-5 min-w-0">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#C8102E] text-white">
              <FiTruck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-stone-500">Free delivery</div>
              <div className="text-sm font-extrabold leading-tight text-stone-900">Up to 15 km · Delhi NCR</div>
            </div>
          </div>

          <a
            href={settings.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-4 lg:p-5 min-w-0 transition hover:bg-[#FFF4F2]"
          >
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#C8102E] text-white">
              <FiMapPin className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-stone-500">Krishna Nagar</div>
              <div className="text-sm font-extrabold leading-tight text-stone-900">Get directions →</div>
            </div>
          </a>
        </div>
      </section>

      {/* ───────── THE DKW PURITY STANDARD ───────── */}
      <section className="pt-16 sm:pt-20 pb-6 sm:pb-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <Eyebrow>The DKW Purity Standard</Eyebrow>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl lg:text-5xl font-black text-[#5A0A10] tracking-tight">
            Crafted with honor. <span className="italic text-[#C8102E]">Never compromised.</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-stone-600">
            Delhi&apos;s trusted destination for live extracted cold-pressed oils and earthen clay-pot bilona ghee.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {PURITY_PILLARS.map((p, idx) => {
            const Icon = p.icon;
            return (
              <div
                key={idx}
                className="group relative rounded-2xl bg-gradient-to-b from-stone-50/80 to-white p-6 border border-stone-200/80 hover:border-[#C8102E]/40 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#5A0A10]/5 text-[#C8102E] group-hover:bg-[#C8102E] group-hover:text-white transition-colors duration-300">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FFC72C] bg-[#5A0A10] px-2.5 py-1 rounded-md">
                      {p.tag}
                    </span>
                  </div>
                  <h3 className="font-serif text-lg font-bold text-[#5A0A10] group-hover:text-[#C8102E] transition-colors">
                    {p.title}
                  </h3>
                  <div className="mt-1 text-xs font-semibold text-[#C8102E]">
                    {p.hindi}
                  </div>
                  <p className="mt-3 text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {p.desc}
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-stone-100 flex items-center text-[11px] font-bold text-[#5A0A10]">
                  <FiCheckCircle className="h-3.5 w-3.5 text-[#C8102E] mr-1.5 shrink-0" />
                  <span>100% Certified Pure</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ───────── PROCESS ───────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="max-w-2xl">
          <Eyebrow>How it reaches you</Eyebrow>
          <h2 className="mt-4 font-serif text-4xl sm:text-5xl font-black leading-[1.05] text-[#5A0A10]">
            Four steps. <span className="italic text-[#C8102E]">Nothing hidden.</span>
          </h2>
          <p className="mt-4 text-sm sm:text-base text-stone-600">
            Walk into the shop and watch every one of them happen. That is the whole idea behind our name.
          </p>
        </div>

        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li
              key={s.n}
              className={`relative overflow-hidden rounded-3xl p-6 sm:p-7 min-h-[240px] flex flex-col justify-between transition hover:-translate-y-1 ${
                i % 2 === 0 ? 'bg-[#C8102E] text-white' : 'bg-[#5A0A10] text-white'
              }`}
            >
              <span className="font-serif text-7xl font-black leading-none text-[#FFC72C]">{s.n}</span>
              <div>
                <h3 className="mt-6 font-serif text-2xl font-extrabold">{s.t}</h3>
                <p className="text-sm font-bold text-[#FFC72C]">{s.h}</p>
                <p className="mt-2 text-sm leading-relaxed text-white/80">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ───────── PRODUCTS ───────── */}
      <section id="products" className="bg-[#FFF4F2] border-y border-[#C8102E]/15 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-10 px-1">
            <div>
              <Eyebrow>The counter</Eyebrow>
              <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-black leading-tight text-[#5A0A10]">
                Cold-pressed oils &amp; <span className="italic text-[#C8102E]">Bilona Ghee</span>
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`rounded-full px-5 py-2.5 text-xs font-bold transition cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-[#C8102E] text-white shadow-md'
                      : 'bg-white text-stone-700 border border-stone-300 hover:border-[#C8102E] hover:text-[#C8102E]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5 lg:gap-6">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ───────── GHEE BAND ───────── */}
      <section className="bg-[#5A0A10] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <Eyebrow dark>Vedic Bilona</Eyebrow>
            <h2 className="mt-4 font-serif text-4xl sm:text-5xl font-black leading-[1.05]">
              Hand-churned. <span className="italic text-[#FFC72C]">Clay-pot set.</span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-white/75 max-w-md leading-relaxed">
              Ghee made the traditional way: churned by hand and set in earthen pots, in two styles to suit
              your kitchen.
            </p>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            {[
              { n: 'Desi A2 Cow Ghee', h: 'देसी गाय का घी', d: 'Light, golden and aromatic. Everyday ghee for roti, dal and the whole family.' },
              { n: 'Murrah Buffalo Ghee', h: 'मुर्रा भैंस का घी', d: 'Rich and creamy, made for halwa, parathas and festive cooking.' },
            ].map((g) => (
              <button
                key={g.n}
                onClick={goGhee}
                className="group text-left rounded-3xl border border-[#FFC72C]/40 bg-white/5 p-6 sm:p-7 transition hover:bg-[#FFC72C] hover:text-[#5A0A10] cursor-pointer"
              >
                <FiPlus className="h-6 w-6 text-[#FFC72C] group-hover:text-[#5A0A10] transition group-hover:rotate-90" />
                <h3 className="mt-6 font-serif text-2xl font-black">{g.n}</h3>
                <p className="text-sm font-bold text-[#FFC72C] group-hover:text-[#C8102E] mt-1">{g.h}</p>
                <p className="mt-3 text-sm opacity-80">{g.d}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                  View ghee <FiArrowRight />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── TESTIMONIALS ───────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="text-center max-w-2xl mx-auto">
          <Eyebrow>ग्राहकों की राय</Eyebrow>
          <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-black leading-tight text-[#5A0A10]">
            Families who <span className="italic text-[#C8102E]">keep coming back.</span>
          </h2>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure
              key={t.name}
              className="relative flex flex-col justify-between rounded-3xl bg-white border border-stone-200 border-t-[6px] border-t-[#C8102E] p-6 sm:p-7 shadow-sm hover:shadow-xl transition-shadow"
            >
              <div>
                <span className="font-serif text-6xl leading-none text-[#FFC72C]" aria-hidden="true">
                  “
                </span>
                <div className="flex gap-1 text-[#FFC72C] -mt-2">
                  {[...Array(t.rating)].map((_, i) => (
                    <FiStar key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-3 text-sm sm:text-base font-semibold leading-relaxed text-stone-800">
                  {t.english}
                </blockquote>
                <p className="mt-3 text-xs sm:text-sm italic text-stone-500 border-t border-stone-100 pt-3">{t.hindi}</p>
              </div>
              <figcaption className="mt-5 flex items-center justify-between gap-2 pt-4 border-t border-dashed border-stone-300">
                <div>
                  <div className="font-bold text-sm">{t.name}</div>
                  <div className="text-xs text-stone-500">{t.location}</div>
                </div>
                <span className="rounded-full bg-[#FFC72C]/30 px-3 py-1 text-[11px] font-bold text-[#5A0A10]">
                  {t.product}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ───────── VISIT ───────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="grid lg:grid-cols-2 overflow-hidden rounded-[2rem] bg-[#C8102E] text-white shadow-2xl">
          <div className="relative min-h-[260px] sm:min-h-[360px] lg:min-h-full">
            <Image
              src={settings.siteImages?.processLive || '/images/process_live.jpg'}
              alt="Delhi Kolhu Wale live cold-press mustard oil extraction"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#5A0A10]/85 via-transparent to-transparent" />
            <p className="absolute bottom-4 left-4 right-4 text-xs sm:text-sm font-bold">
              Live cold-press extraction · आंखों के सामने ताज़ा पिराई
            </p>
          </div>

          <div className="p-6 sm:p-10 lg:p-12 space-y-6">
            <Eyebrow dark>सीधे दुकान पर पधारें</Eyebrow>
            <h2 className="font-serif text-3xl sm:text-4xl font-black leading-tight">
              Visit the shop. <span className="italic text-[#FFC72C]">Watch it pressed.</span>
            </h2>

            <ul className="space-y-4 text-sm sm:text-base">
              <li className="flex gap-3">
                <FiMapPin className="mt-1 h-5 w-5 shrink-0 text-[#FFC72C]" />
                <span>{settings.address}</span>
              </li>
              <li className="flex gap-3">
                <FiClock className="mt-1 h-5 w-5 shrink-0 text-[#FFC72C]" />
                <span>{settings.hours}</span>
              </li>
              <li className="flex gap-3">
                <FiTruck className="mt-1 h-5 w-5 shrink-0 text-[#FFC72C]" />
                <span>Free home delivery up to 15 km in Delhi NCR</span>
              </li>
            </ul>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href={settings.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FFC72C] px-6 py-3.5 text-xs font-extrabold uppercase tracking-widest text-[#5A0A10] hover:bg-white transition"
              >
                <FiMapPin /> Get directions
              </a>
              <a
                href={telLink}
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white/60 px-6 py-3.5 text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-[#C8102E] transition"
              >
                <FiPhone /> {settings.phone}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── FAQ ───────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-4">
            <Eyebrow>अक्सर पूछे जाने वाले सवाल</Eyebrow>
            <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-black leading-tight text-[#5A0A10]">
              Good <span className="italic text-[#C8102E]">questions.</span>
            </h2>
          </div>
          <div className="lg:col-span-8 border-t-2 border-[#5A0A10]">
            {FAQS.map((faq, idx) => (
              <div key={idx} className="border-b border-stone-300">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  aria-expanded={openFaq === idx}
                  className="w-full flex items-center justify-between gap-4 py-5 text-left font-serif text-lg sm:text-xl font-bold cursor-pointer hover:text-[#C8102E] transition"
                >
                  <span>{faq.q}</span>
                  <FiPlus className={`h-6 w-6 shrink-0 transition-transform ${openFaq === idx ? 'rotate-45 text-[#C8102E]' : ''}`} />
                </button>
                {openFaq === idx && (
                  <p className="pb-6 pr-10 text-sm sm:text-base leading-relaxed text-stone-600">{faq.a}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── FINAL CTA ───────── */}
      <section className="bg-[#FFC72C] text-[#5A0A10]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">
          <h2 className="font-serif font-black leading-[1] text-[clamp(2.2rem,7vw,4.5rem)]">
            Switch to oil you can <span className="italic text-[#C8102E]">watch</span> being made.
          </h2>
          <p className="mt-5 text-sm sm:text-base text-[#5A0A10]/80 max-w-xl mx-auto">
            Free home delivery across Delhi NCR up to 15 km. Call, message or walk in.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#C8102E] px-8 py-4 text-xs sm:text-sm font-bold uppercase tracking-widest text-white hover:bg-[#5A0A10] transition"
            >
              <FaWhatsapp className="text-lg" /> Order on WhatsApp
            </a>
            <a
              href={telLink}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#5A0A10] px-8 py-4 text-xs sm:text-sm font-bold uppercase tracking-widest hover:bg-[#5A0A10] hover:text-white transition"
            >
              <FiPhone /> Call {settings.phone}
            </a>
          </div>
        </div>
      </section>

      {/* ───────── MOBILE ORDER BAR ───────── */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-3 shadow-[0_-4px_16px_rgba(0,0,0,0.15)]">
        <a href={`tel:${PHONE}`} className="flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold bg-white text-[#5A0A10]">
          <FiPhone className="h-5 w-5" /> Call
        </a>
        <a
          href={WA}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold bg-green-600 text-white"
        >
          <FaWhatsapp className="h-5 w-5" /> WhatsApp
        </a>
        <Link href="/shop" className="flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold bg-[#C8102E] text-white">
          <FiShoppingBag className="h-5 w-5" /> Shop
        </Link>
      </div>
    </div>
  );
}