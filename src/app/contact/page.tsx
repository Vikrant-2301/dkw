'use client';

import React, { useState } from 'react';
import {
  FiArrowUpRight,
  FiCheckCircle,
  FiClock,
  FiMail,
  FiMapPin,
  FiPhone,
  FiSend,
  FiTruck,
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { useSiteSettings, telHref, waHref } from '@/hooks/useSiteSettings';

const PHONE = '9599207645';
const MAPS = 'https://maps.app.goo.gl/DvzUPscBrJFgtv1Y7';

const CATEGORIES = [
  'Cold-Pressed Oils (शुद्ध तेल)',
  'Vedic Bilona Ghee (देसी घी)',
  'Book Live Extraction Visit',
  'Bulk / Festive Gifting Order',
];

const inputCls =
  'w-full rounded-2xl border-2 border-stone-200 bg-white px-4 py-3 text-sm font-medium text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-[#C8102E]';
const labelCls = 'mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-stone-500';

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

export default function ContactPage() {
  const { settings } = useSiteSettings();
  const [submitted, setSubmitted] = useState(false);
  const [waLink, setWaLink] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    subject: CATEGORIES[0],
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text =
      `Hello Delhi Kolhu Wale,\n\n` +
      `Name: ${formData.name}\n` +
      `Phone: ${formData.phone}\n` +
      (formData.email ? `Email: ${formData.email}\n` : '') +
      `Enquiry: ${formData.subject}\n\n` +
      `${formData.message}`;
    const link = `https://wa.me/91${PHONE}?text=${encodeURIComponent(text)}`;
    setWaLink(link);
    setSubmitted(true);
    window.open(link, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="bg-white text-stone-900 overflow-x-hidden">
      {/* ───────── HERO ───────── */}
      <section className="relative overflow-hidden text-white bg-[radial-gradient(ellipse_at_top,#9b1420_0%,#5a0a10_55%,#350408_100%)]">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 flex items-center justify-center font-black text-white/[0.04] whitespace-nowrap leading-none text-[22vw] sm:text-[15vw]"
        >
          संपर्क करें
        </div>

        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 pt-12 sm:pt-16 pb-24 sm:pb-28 text-center">
          <Eyebrow dark>Visit us in Delhi NCR</Eyebrow>
          <h1 className="mt-4 font-serif font-black leading-[1.05] tracking-tight text-[clamp(2rem,6.5vw,4.5rem)]">
            Let&apos;s <span className="italic text-[#FFC72C]">talk oil.</span>
          </h1>
          <p className="mt-4 text-base sm:text-xl lg:text-2xl font-extrabold text-[#FFC72C]/95">
            आँखों के सामने निकलता भरोसे से बिकता है
          </p>
          <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-white/80">
            Questions about our cold-pressed oils, or want to watch your oil being pressed? Reach out anytime.
          </p>
        </div>
      </section>

      {/* ───────── QUICK ACTIONS ───────── */}
      <section className="relative z-10 -mt-12 mx-auto max-w-5xl px-4 sm:px-6">
        <div className="grid overflow-hidden rounded-2xl border-b-[6px] border-[#FFC72C] bg-white shadow-2xl sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-stone-200">
          {[
            { href: `tel:${PHONE}`, icon: FiPhone, k: 'Call us', v: `+91 ${PHONE}`, ext: false },
            { href: `https://wa.me/91${PHONE}`, icon: FaWhatsapp, k: 'WhatsApp', v: 'Chat now', ext: true },
            { href: MAPS, icon: FiMapPin, k: 'Krishna Nagar', v: 'Get directions', ext: true },
          ].map(({ href, icon: Icon, k, v, ext }) => (
            <a
              key={k}
              href={href}
              {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="group flex items-center gap-3 p-4 transition hover:bg-[#FFF4F2] lg:p-5 min-w-0"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#C8102E] text-white">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500">{k}</span>
                <span className="block truncate text-sm font-extrabold text-stone-900">{v}</span>
              </span>
              <FiArrowUpRight className="ml-auto h-5 w-5 shrink-0 text-stone-300 transition group-hover:text-[#C8102E]" />
            </a>
          ))}
        </div>
      </section>

      {/* ───────── DETAILS + FORM ───────── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Info card */}
          <aside className="lg:col-span-5 rounded-[2rem] bg-[#5A0A10] p-6 text-white sm:p-8">
            <Eyebrow dark>Store &amp; workshop</Eyebrow>
            <h2 className="mt-3 font-serif text-3xl font-black leading-tight">
              Come <span className="italic text-[#FFC72C]">see it made.</span>
            </h2>

            <ul className="mt-6 space-y-5 text-sm">
              <li className="flex items-start gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FFC72C] text-[#5A0A10]">
                  <FiMapPin />
                </span>
                <div>
                  <div className="font-bold">Address</div>
                  <p className="mt-0.5 leading-relaxed text-white/75">
                    {settings.address}
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FFC72C] text-[#5A0A10]">
                  <FiClock />
                </span>
                <div>
                  <div className="font-bold">Visiting hours</div>
                  <p className="mt-0.5 text-white/75">{settings.hours}</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FFC72C] text-[#5A0A10]">
                  <FiTruck />
                </span>
                <div>
                  <div className="font-bold">Delivery</div>
                  <p className="mt-0.5 text-white/75">15 किमी के दायरे में फ्री होम डिलीवरी</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FFC72C] text-[#5A0A10]">
                  <FiMail />
                </span>
                <div className="min-w-0">
                  <div className="font-bold">Email</div>
                  <a
                    href={`mailto:${settings.email}`}
                    className="mt-0.5 block break-all text-white/75 hover:text-[#FFC72C]"
                  >
                    {settings.email}
                  </a>
                </div>
              </li>
            </ul>

            <a
              href={MAPS}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FFC72C] px-6 py-3.5 text-xs font-extrabold uppercase tracking-widest text-[#5A0A10] transition hover:bg-white"
            >
              Google Maps पर लोकेशन देखें <FiArrowUpRight />
            </a>
          </aside>

          {/* Form card */}
          <div className="lg:col-span-7 rounded-[2rem] border-2 border-[#5A0A10] bg-white p-5 shadow-[8px_8px_0_#FFC72C] sm:p-8">
            <Eyebrow>Send us a message</Eyebrow>
            <h2 className="mt-3 font-serif text-3xl font-black leading-tight text-[#5A0A10]">
              Tell us what you <span className="italic text-[#C8102E]">need.</span>
            </h2>
            <p className="mt-2 text-sm text-stone-500">
              Submitting opens WhatsApp with your message ready to send.
            </p>

            {submitted ? (
              <div className="mt-6 space-y-4 rounded-3xl bg-[#FFF4F2] p-6 text-center sm:p-8">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-600 text-white">
                  <FiCheckCircle className="h-9 w-9" />
                </span>
                <h3 className="font-serif text-2xl font-black text-[#5A0A10]">One last tap</h3>
                <p className="text-sm text-stone-600">
                  Thank you, <strong>{formData.name}</strong>. WhatsApp should have opened with your
                  message. Press send and we will get back to you on <strong>{formData.phone}</strong>.
                </p>
                <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-green-600 px-6 py-3 text-xs font-extrabold uppercase tracking-widest text-white transition hover:bg-green-700"
                  >
                    <FaWhatsapp className="text-base" /> Open WhatsApp again
                  </a>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="rounded-full border-2 border-[#5A0A10] px-6 py-3 text-xs font-bold uppercase tracking-widest text-[#5A0A10] transition hover:bg-[#5A0A10] hover:text-white cursor-pointer"
                  >
                    Send another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="c-name" className={labelCls}>Your name *</label>
                    <input
                      id="c-name"
                      type="text"
                      required
                      placeholder="e.g. Rohit Sharma"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor="c-phone" className={labelCls}>Phone number *</label>
                    <input
                      id="c-phone"
                      type="tel"
                      required
                      placeholder="e.g. 9876543210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="c-email" className={labelCls}>Email (optional)</label>
                  <input
                    id="c-email"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={inputCls}
                  />
                </div>

                <div>
                  <span className={labelCls}>I am asking about</span>
                  <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Enquiry category">
                    {CATEGORIES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        role="radio"
                        aria-checked={formData.subject === c}
                        onClick={() => setFormData({ ...formData, subject: c })}
                        className={`rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                          formData.subject === c
                            ? 'bg-[#C8102E] text-white shadow-md'
                            : 'border border-stone-300 bg-white text-stone-700 hover:border-[#C8102E] hover:text-[#C8102E]'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="c-msg" className={labelCls}>Your message *</label>
                  <textarea
                    id="c-msg"
                    rows={4}
                    required
                    placeholder="Hello, I would like to ask about pure cold-pressed oil and ghee..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className={`${inputCls} resize-y`}
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C8102E] px-8 py-4 text-xs font-extrabold uppercase tracking-widest text-white transition hover:bg-[#5A0A10] cursor-pointer sm:text-sm"
                >
                  <FiSend /> Send on WhatsApp
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}