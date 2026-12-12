'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product, Coupon } from '@/types';
import { mutateLiveProducts } from '@/hooks/useLiveProducts';
import { mutateSiteSettings } from '@/hooks/useSiteSettings';
import {
  FiPackage,
  FiShoppingBag,
  FiClock,
  FiCheckCircle,
  FiSearch,
  FiRefreshCw,
  FiPhone,
  FiMapPin,
  FiEdit,
  FiSave,
  FiExternalLink,
  FiCopy,
  FiCheck,
  FiLock,
  FiArrowRight,
  FiShield,
  FiFileText,
  FiTrash2,
  FiPlus,
  FiAlertCircle,
  FiImage,
  FiEye,
  FiEyeOff,
  FiTag,
  FiUsers,
  FiX,
  FiSettings,
  FiUpload,
  FiTrendingUp,
  FiLogOut,
  FiLink,
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { SectionLoader } from '@/components/ui/loader';
import { GOOGLE_APPS_SCRIPT_TEMPLATE } from '@/lib/googleSheetTemplate';

/* Palette (same as home page): RED #C8102E · DARK #5A0A10 · YELLOW #FFC72C */

interface OrderItem {
  id: string;
  name: string;
  size: string;
  quantity: number;
  price: number;
  image?: string;
}

interface OrderRecord {
  _id?: string;
  orderId: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  items: OrderItem[];
  itemsSummary?: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  paymentMethod: string;
  notes?: string;
  status: 'pending_confirmation' | 'confirmed' | 'out_for_delivery' | 'delivered' | 'cancelled';
  createdAt: string;
  dateFormatted?: string;
  googleSheetSynced?: boolean;
}

interface SiteImagesConfig {
  aboutHero?: string;
  processLive?: string;
  bilonaTradition?: string;
  shopFront?: string;
  logo?: string;
}

interface SiteSettingsState {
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

interface MediaFileItem {
  name: string;
  url: string;
  folder: 'products' | 'images' | 'root';
  size: number;
  updatedAt: string;
}

type TabKey = 'orders' | 'products' | 'coupons' | 'media' | 'settings';
type ProductFilter = 'all' | 'in_stock' | 'out_of_stock' | 'partial' | 'bestseller' | 'special_offer';
type MediaFolder = 'products' | 'images' | 'all';
type PickerState = {
  title: string;
  targetType: 'slot' | 'product';
  targetKey: string;
  currentUrl: string;
};

const STATUS_META: Record<OrderRecord['status'], { label: string; cls: string }> = {
  pending_confirmation: { label: 'Pending', cls: 'bg-[#FFC72C]/30 text-[#5A0A10] border-[#FFC72C]' },
  confirmed: { label: 'Confirmed', cls: 'bg-emerald-50 text-emerald-800 border-emerald-300' },
  out_for_delivery: { label: 'Out for delivery', cls: 'bg-sky-50 text-sky-800 border-sky-300' },
  delivered: { label: 'Delivered', cls: 'bg-[#5A0A10] text-[#FFC72C] border-[#5A0A10]' },
  cancelled: { label: 'Cancelled', cls: 'bg-stone-100 text-stone-600 border-stone-300' },
};

const PRODUCT_FILTERS: { key: ProductFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'in_stock', label: 'In stock' },
  { key: 'out_of_stock', label: 'Out of stock' },
  { key: 'partial', label: 'Some sizes out' },
  { key: 'bestseller', label: 'Best sellers' },
  { key: 'special_offer', label: 'Offers' },
];

const EMPTY_PRODUCT = {
  name: '',
  hindiName: '',
  category: 'oil' as 'oil' | 'ghee',
  shortDesc: '',
  description: '',
  sourcingNote: '100% Sortex Rajasthan Mustard',
  image: '/products/black-mustard-oil.jpg',
  additionalImages: [] as string[],
  price: 180,
  originalPrice: 220,
  inStock: true,
  bestSeller: false,
  isSpecialOffer: false,
  specialOffer: '',
  volumes: [
    { size: '500ml', price: 100, originalPrice: 120, packaging: 'Glass Bottle', inStock: true },
    { size: '1 Liter', price: 180, originalPrice: 220, packaging: 'Glass Bottle', inStock: true },
    { size: '5 Liters', price: 850, originalPrice: 1050, packaging: 'Tin Can', inStock: true },
  ],
};

const EMPTY_COUPON = {
  code: '',
  discountType: 'percentage' as 'percentage' | 'fixed',
  discountValue: 10,
  minOrderValue: 0,
  maxDiscountCap: '',
  expiryDate: '',
  usageLimit: '',
  isActive: true,
};

const INPUT =
  'w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#C8102E] focus:outline-none focus:ring-2 focus:ring-[#C8102E]/20';

const CHIP_ON = 'bg-[#C8102E] text-white shadow-md';
const CHIP_OFF = 'border border-stone-300 bg-white text-stone-700 hover:border-[#C8102E] hover:text-[#C8102E]';

/* ───────── gallery helpers (first image = cover) ───────── */
/* eslint-disable @typescript-eslint/no-explicit-any */
const galleryOf = (f: any): string[] => {
  const primary = f?.image;
  return [primary, ...((f?.additionalImages || []) as string[]).filter((u) => u && u !== primary)].filter(Boolean);
};
const withGallery = (f: any, list: string[]) => ({ ...f, image: list[0] || '', additionalImages: list.slice(1) });
const addToGallery = (f: any, urls: string[]) => {
  const cur = galleryOf(f);
  return withGallery(f, [...cur, ...urls.filter((u) => !cur.includes(u))]);
};
const removeFromGallery = (f: any, url: string) => withGallery(f, galleryOf(f).filter((u) => u !== url));
const makeCover = (f: any, url: string) => withGallery(f, [url, ...galleryOf(f).filter((u) => u !== url)]);

/* ───────── small shared UI ───────── */

const Eyebrow = ({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) => (
  <span
    className={`inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] ${
      dark ? 'text-[#FFC72C]' : 'text-[#C8102E]'
    }`}
  >
    <span className={`h-[3px] w-6 rounded-full sm:w-8 ${dark ? 'bg-[#FFC72C]' : 'bg-[#C8102E]'}`} />
    {children}
  </span>
);

const Field = ({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) => (
  <label className={`block ${className}`}>
    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#5A0A10]">{label}</span>
    {children}
  </label>
);

const PrimaryBtn = ({ children, className = '', ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    {...rest}
    className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#C8102E] px-6 py-3 text-xs font-extrabold uppercase tracking-widest text-white transition hover:bg-[#5A0A10] disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
  >
    {children}
  </button>
);

const GhostBtn = ({ children, className = '', ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    {...rest}
    className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#5A0A10]/30 px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-[#5A0A10] transition hover:border-[#5A0A10] hover:bg-[#5A0A10] hover:text-white disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
  >
    {children}
  </button>
);

function SectionHeader({
  eyebrow,
  title,
  desc,
  action,
}: {
  eyebrow: string;
  title: React.ReactNode;
  desc?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="mt-2 font-serif text-2xl font-black leading-tight text-[#5A0A10] sm:text-4xl">{title}</h2>
        {desc && <p className="mt-2 max-w-2xl text-sm text-stone-600">{desc}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

function EmptyState({ icon: Icon, title, text }: { icon: React.ElementType; title: string; text: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-[#C8102E]/30 bg-white p-10 text-center sm:p-12">
      <Icon className="mx-auto h-10 w-10 text-[#C8102E]/40" />
      <h3 className="mt-3 font-serif text-xl font-black text-[#5A0A10]">{title}</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-stone-600">{text}</p>
    </div>
  );
}

function Chips<T extends string>({
  items,
  value,
  onChange,
}: {
  items: { key: T; label: string }[];
  value: T;
  onChange: (k: T) => void;
}) {
  return (
    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {items.map((f) => (
        <button
          key={f.key}
          type="button"
          onClick={() => onChange(f.key)}
          className={`cursor-pointer whitespace-nowrap rounded-full px-5 py-2.5 text-xs font-bold transition ${
            value === f.key ? CHIP_ON : CHIP_OFF
          }`}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}

function Modal({
  title,
  subtitle,
  onClose,
  children,
  footer,
  size = 'md',
  tall = false,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'md' | 'lg' | 'xl';
  tall?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const width = size === 'xl' ? 'sm:max-w-5xl' : size === 'lg' ? 'sm:max-w-3xl' : 'sm:max-w-lg';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#350408]/70 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex w-full flex-col overflow-hidden rounded-t-[2rem] bg-white shadow-2xl sm:rounded-[2rem] ${width} ${
          tall ? 'h-[94vh] sm:h-[88vh]' : 'max-h-[94vh]'
        }`}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 bg-[#5A0A10] px-5 py-4 text-white sm:px-7">
          <div className="min-w-0">
            <h3 className="truncate font-serif text-lg font-black sm:text-xl">{title}</h3>
            {subtitle && <p className="mt-0.5 truncate text-xs text-[#FFC72C]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full bg-white/10 transition hover:bg-[#FFC72C] hover:text-[#5A0A10]"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7">{children}</div>
        {footer && (
          <div className="shrink-0 border-t border-stone-200 bg-[#FFF4F2] px-5 py-3.5 sm:px-7">{footer}</div>
        )}
      </div>
    </div>
  );
}

/* One photo tile used in galleries and library grids */
function PhotoTile({
  url,
  label,
  badge,
  active,
  selected,
  onClick,
  children,
}: {
  url: string;
  label?: string;
  badge?: React.ReactNode;
  active?: boolean;
  selected?: boolean;
  onClick?: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div
      onClick={onClick}
      className={`relative flex flex-col justify-between rounded-2xl border-2 bg-white p-2 transition ${
        onClick ? 'cursor-pointer' : ''
      } ${
        active
          ? 'border-[#C8102E] ring-2 ring-[#C8102E]/20'
          : selected
          ? 'border-emerald-400 bg-emerald-50/40'
          : 'border-stone-200 hover:border-[#C8102E]/50'
      }`}
    >
      <div className="relative h-24 w-full overflow-hidden rounded-xl bg-[#FFF4F2]">
        <Image src={url} alt={label || 'Image'} fill sizes="160px" className="object-contain p-1" />
        {badge && <div className="absolute left-1 top-1">{badge}</div>}
      </div>
      {label && (
        <p className="mt-1.5 truncate text-[10px] font-bold text-stone-700" title={label}>
          {label}
        </p>
      )}
      {children}
    </div>
  );
}

/* Shared product form: used by both Add and Edit. 4 tabs inside. */
function ProductForm({
  formId,
  value,
  onChange,
  onSubmit,
  media,
  onUpload,
  uploading,
}: {
  formId: string;
  value: any;
  onChange: (v: any) => void;
  onSubmit: (e: React.FormEvent) => void;
  media: MediaFileItem[];
  onUpload: (file: File, folder: 'products' | 'images') => Promise<string | null>;
  uploading: boolean;
}) {
  const [tab, setTab] = useState<'basic' | 'pricing' | 'images' | 'sizes'>('basic');
  const [folder, setFolder] = useState<MediaFolder>('products');
  const [picked, setPicked] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (patch: Record<string, unknown>) => onChange({ ...value, ...patch });
  const volumes: any[] = value.volumes || [];
  const setVol = (idx: number, patch: Record<string, unknown>) =>
    set({ volumes: volumes.map((v, i) => (i === idx ? { ...v, ...patch } : v)) });

  const gallery = galleryOf(value);
  const library = media.filter((m) => folder === 'all' || m.folder === folder);

  const TABS = [
    { k: 'basic', label: 'Basics' },
    { k: 'pricing', label: 'Price & badges' },
    { k: 'images', label: `Photos (${gallery.length})` },
    { k: 'sizes', label: `Sizes (${volumes.length})` },
  ] as const;

  return (
    <form id={formId} onSubmit={onSubmit} className="space-y-5">
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {TABS.map((t) => (
          <button
            key={t.k}
            type="button"
            onClick={() => setTab(t.k)}
            className={`cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === t.k ? 'bg-[#5A0A10] text-[#FFC72C]' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'basic' && (
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Product name (English)">
            <input required className={INPUT} value={value.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Cold-Pressed Mustard Oil" />
          </Field>
          <Field label="Product name (Hindi)">
            <input className={INPUT} value={value.hindiName || ''} onChange={(e) => set({ hindiName: e.target.value })} placeholder="e.g. कोल्ड-प्रेस्ड सरसों तेल" />
          </Field>
          <Field label="Category">
            <select className={INPUT} value={value.category} onChange={(e) => set({ category: e.target.value })}>
              <option value="oil">Cold-pressed oil</option>
              <option value="ghee">Bilona ghee</option>
            </select>
          </Field>
          <Field label="Sourcing note">
            <input className={INPUT} value={value.sourcingNote || ''} onChange={(e) => set({ sourcingNote: e.target.value })} placeholder="100% Sortex Rajasthan Mustard" />
          </Field>
          <Field label="Short description" className="md:col-span-2">
            <input className={INPUT} value={value.shortDesc || ''} onChange={(e) => set({ shortDesc: e.target.value })} />
          </Field>
          <Field label="Full description" className="md:col-span-2">
            <textarea rows={5} className={INPUT} value={value.description || ''} onChange={(e) => set({ description: e.target.value })} />
          </Field>
        </div>
      )}

      {tab === 'pricing' && (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-4">
            <Field label="Starting price (₹)">
              <input type="number" min={0} className={INPUT} value={value.price} onChange={(e) => set({ price: Number(e.target.value) })} />
            </Field>
            <Field label="Starting MRP (₹)">
              <input type="number" min={0} className={INPUT} value={value.originalPrice} onChange={(e) => set({ originalPrice: Number(e.target.value) })} />
            </Field>
            <Field label="Special offer text (optional)">
              <input
                className={INPUT}
                placeholder="e.g. Save 15% on 2 litres"
                value={value.specialOffer || ''}
                onChange={(e) => set({ specialOffer: e.target.value, isSpecialOffer: Boolean(e.target.value.trim()) })}
              />
            </Field>
          </div>
          <div className="space-y-3 rounded-2xl bg-[#FFF4F2] p-4">
            <h4 className="font-serif text-base font-black text-[#5A0A10]">Badges &amp; availability</h4>
            {[
              { k: 'inStock', t: 'Available in stock', d: 'Untick to mark the whole product out of stock', on: value.inStock !== false },
              { k: 'bestSeller', t: 'Best seller badge', d: 'Shows a gold ribbon on the product card', on: Boolean(value.bestSeller) },
              { k: 'isSpecialOffer', t: 'Special offer flag', d: 'Highlights the product in the deals section', on: Boolean(value.isSpecialOffer) },
            ].map((c) => (
              <label key={c.k} className="flex cursor-pointer items-start gap-3 rounded-xl border border-stone-200 bg-white p-3">
                <input type="checkbox" checked={c.on} onChange={(e) => set({ [c.k]: e.target.checked })} className="mt-0.5 h-4 w-4 rounded accent-[#C8102E]" />
                <span>
                  <span className="block text-sm font-bold text-stone-900">{c.t}</span>
                  <span className="block text-xs text-stone-500">{c.d}</span>
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {tab === 'images' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-stone-200 bg-[#FFF4F2] p-4">
            <div className="mb-3 flex flex-col gap-3 border-b border-[#C8102E]/15 pb-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h4 className="font-serif text-base font-black text-[#5A0A10]">Product photos ({gallery.length})</h4>
                <p className="text-xs text-stone-600">The first photo is the cover. The rest appear in the product page gallery.</p>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const url = await onUpload(file, 'products');
                    if (url) onChange(addToGallery(value, [url]));
                    e.target.value = '';
                  }
                }}
              />
              <GhostBtn type="button" disabled={uploading} onClick={() => fileRef.current?.click()}>
                <FiUpload className="h-4 w-4" /> {uploading ? 'Uploading…' : 'Upload photo'}
              </GhostBtn>
            </div>

            {gallery.length === 0 ? (
              <p className="py-6 text-center text-sm text-stone-500">No photos yet. Pick one from the library below or upload a new one.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {gallery.map((url, i) => (
                  <PhotoTile
                    key={url}
                    url={url}
                    label={url.split('/').pop()}
                    active={i === 0}
                    badge={
                      <span className={`rounded-md px-1.5 py-0.5 text-[9px] font-extrabold uppercase ${i === 0 ? 'bg-[#C8102E] text-white' : 'bg-stone-800 text-white'}`}>
                        {i === 0 ? 'Cover' : `#${i + 1}`}
                      </span>
                    }
                  >
                    <div className="mt-1 flex items-center justify-between gap-1 border-t border-stone-100 pt-1">
                      {i !== 0 ? (
                        <button type="button" onClick={() => onChange(makeCover(value, url))} className="cursor-pointer text-[10px] font-bold text-[#C8102E] hover:underline">
                          Make cover
                        </button>
                      ) : (
                        <span />
                      )}
                      <button type="button" onClick={() => onChange(removeFromGallery(value, url))} className="cursor-pointer text-[10px] font-bold text-red-600 hover:underline">
                        Remove
                      </button>
                    </div>
                  </PhotoTile>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h4 className="font-serif text-base font-black text-[#5A0A10]">Photo library ({library.length})</h4>
                <p className="text-xs text-stone-600">Tick several photos and add them together, or add one at a time.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(['products', 'images', 'all'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFolder(f)}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[11px] font-bold capitalize transition ${folder === f ? 'bg-[#5A0A10] text-[#FFC72C]' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'}`}
                  >
                    {f}
                  </button>
                ))}
                {picked.length > 0 && (
                  <PrimaryBtn
                    type="button"
                    className="!px-4 !py-2"
                    onClick={() => {
                      onChange(addToGallery(value, picked));
                      setPicked([]);
                    }}
                  >
                    <FiPlus /> Add {picked.length}
                  </PrimaryBtn>
                )}
              </div>
            </div>

            <div className="grid max-h-80 grid-cols-2 gap-3 overflow-y-auto rounded-2xl border border-stone-200 bg-stone-50 p-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {library.length === 0 && <p className="col-span-full py-6 text-center text-sm text-stone-500">No photos in this folder.</p>}
              {library.map((m) => {
                const inProduct = gallery.includes(m.url);
                const checked = picked.includes(m.url);
                return (
                  <PhotoTile
                    key={m.url}
                    url={m.url}
                    label={m.name}
                    selected={inProduct}
                    active={checked}
                    badge={
                      inProduct ? (
                        <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-600 text-white"><FiCheck className="h-3 w-3" /></span>
                      ) : (
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => setPicked((p) => (p.includes(m.url) ? p.filter((u) => u !== m.url) : [...p, m.url]))}
                          aria-label={`Select ${m.name}`}
                          className="h-4 w-4 cursor-pointer rounded accent-[#C8102E]"
                        />
                      )
                    }
                  >
                    <div className="mt-1 border-t border-stone-100 pt-1 text-center">
                      {inProduct ? (
                        <button type="button" onClick={() => onChange(removeFromGallery(value, m.url))} className="cursor-pointer text-[10px] font-bold text-red-600 hover:underline">
                          Remove
                        </button>
                      ) : (
                        <button type="button" onClick={() => onChange(addToGallery(value, [m.url]))} className="cursor-pointer text-[10px] font-bold text-[#5A0A10] hover:text-[#C8102E] hover:underline">
                          + Add
                        </button>
                      )}
                    </div>
                  </PhotoTile>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'sizes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h4 className="font-serif text-base font-black text-[#5A0A10]">Sizes &amp; packaging ({volumes.length})</h4>
              <p className="text-xs text-stone-600">Each size has its own price, MRP and stock.</p>
            </div>
            <GhostBtn
              type="button"
              onClick={() => set({ volumes: [...volumes, { size: '1 Liter', price: 180, originalPrice: 220, packaging: 'Glass Bottle', inStock: true }] })}
            >
              <FiPlus /> Add size
            </GhostBtn>
          </div>

          <div className="space-y-3">
            {volumes.map((vol, idx) => (
              <div key={idx} className="rounded-2xl border border-stone-200 bg-stone-50/70 p-3">
                <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                  <input className={INPUT} placeholder="Size" aria-label="Size" value={vol.size} onChange={(e) => setVol(idx, { size: e.target.value })} />
                  <input className={INPUT} placeholder="Packaging" aria-label="Packaging" value={vol.packaging || ''} onChange={(e) => setVol(idx, { packaging: e.target.value })} />
                  <input type="number" min={0} className={INPUT} placeholder="Price ₹" aria-label="Price" value={vol.price} onChange={(e) => setVol(idx, { price: Number(e.target.value) })} />
                  <input type="number" min={0} className={INPUT} placeholder="MRP ₹" aria-label="MRP" value={vol.originalPrice || ''} onChange={(e) => setVol(idx, { originalPrice: Number(e.target.value) })} />
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setVol(idx, { inStock: vol.inStock === false })}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold ${vol.inStock !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}
                  >
                    {vol.inStock !== false ? 'In stock' : 'Out of stock'}
                  </button>
                  <button type="button" onClick={() => set({ volumes: volumes.filter((_, i) => i !== idx) })} className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-red-700 hover:underline">
                    <FiTrash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </form>
  );
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/* ═══════════════════════════ PAGE ═══════════════════════════ */

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<TabKey>('orders');
  const [toast, setToast] = useState('');
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  }, []);

  // Orders
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderFilter, setOrderFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  // Sheet webhook
  const [sheetModalOpen, setSheetModalOpen] = useState(false);
  const [sheetWebhookUrl, setSheetWebhookUrl] = useState('');
  const [sheetSaving, setSheetSaving] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Coupons
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [couponsLoading, setCouponsLoading] = useState(false);
  const [isCreatingCoupon, setIsCreatingCoupon] = useState(false);
  const [newCoupon, setNewCoupon] = useState(EMPTY_COUPON);
  const [couponError, setCouponError] = useState('');
  const [inspectingCoupon, setInspectingCoupon] = useState<Coupon | null>(null);
  const [couponSubmitting, setCouponSubmitting] = useState(false);

  // Products
  const [products, setProducts] = useState<Product[]>([]);
  useEffect(() => {
    if (products.length > 0) mutateLiveProducts(products);
  }, [products]);
  const [productsLoading, setProductsLoading] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);
  const [newProductForm, setNewProductForm] = useState(EMPTY_PRODUCT);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [productFilter, setProductFilter] = useState<ProductFilter>('all');
  const [productSearch, setProductSearch] = useState('');

  // Media
  const [mediaItems, setMediaItems] = useState<MediaFileItem[]>([]);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaFilter, setMediaFilter] = useState<'all' | 'products' | 'images'>('all');
  const [mediaSearch, setMediaSearch] = useState('');
  const [mediaUploading, setMediaUploading] = useState(false);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const uploadFileInputRef = useRef<HTMLInputElement>(null);
  const [picker, setPicker] = useState<PickerState | null>(null);

  // Settings
  const [siteSettings, setSiteSettings] = useState<SiteSettingsState>({
    storeName: 'Delhi Kolhu Wale',
    hindiTagline: 'आँखों के सामने निकलता, भरोसे से बिकता है',
    englishTagline: '100% Pure Cold-Pressed Oils & Vedic Bilona Ghee',
    phone: '+91 9599207645',
    whatsapp: '+91 9599207645',
    email: 'delhikolhuwale@gmail.com',
    hours: 'Daily · 9:00 AM – 11:00 PM',
    address: 'A1/10, Near Chhachi Building, Main Road, Krishna Nagar, Delhi – 110051',
    mapUrl: 'https://maps.app.goo.gl/DvzUPscBrJFgtv1Y7',
    freeDeliveryAbove: 799,
    deliveryFee: 80,
    bannerAnnouncement:
      'आँखों के सामने निकलता भरोसे से बिकता है • 100% Sortex Rajasthan Mustard • Free Delivery up to 15km',
    siteImages: {
      aboutHero: '/images/hero.jpg',
      processLive: '/images/process_live.jpg',
      bilonaTradition: '/images/bilona_tradition.jpg',
      shopFront: '/images/shop.png',
      logo: '/logo.png',
    },
  });
  useEffect(() => {
    mutateSiteSettings(siteSettings);
  }, [siteSettings]);
  const [settingsSaving, setSettingsSaving] = useState(false);

  useEffect(() => {
    fetch('/api/admin/auth', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data?.authenticated) {
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem('dkw_admin_auth');
          setIsAuthenticated(false);
        }
      })
      .catch(() => {
        setIsAuthenticated(false);
      });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsLoggingIn(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passcode }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsAuthenticated(true);
        localStorage.setItem('dkw_admin_auth', 'true');
        setPasscode('');
      } else {
        setAuthError(data.error || 'Wrong password. Check it and try again.');
      }
    } catch {
      setAuthError('Could not reach the server. Check your connection and try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth', { method: 'DELETE' });
    } catch {}
    setIsAuthenticated(false);
    localStorage.removeItem('dkw_admin_auth');
  };

  const handleExportCSV = () => {
    if (orders.length === 0) return;
    const headers = ['Order ID', 'Date', 'Customer Name', 'Phone', 'Email', 'Address', 'City', 'State', 'Pincode', 'Items Summary', 'Subtotal', 'Shipping Fee', 'Total', 'Status', 'Notes'];
    const q = (s: string | undefined) => `"${(s || '').replace(/"/g, '""')}"`;
    const rows = orders.map((o) => [
      q(o.orderId), q(o.dateFormatted || o.createdAt), q(o.customerName), q(o.phone), q(o.email),
      q(o.address), q(o.city), q(o.state), q(o.pincode), q(o.itemsSummary),
      o.subtotal, o.shippingFee, o.total, q(o.status), q(o.notes),
    ]);
    const csv = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csv));
    link.setAttribute('download', `DKW_Orders_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  /* ── fetchers ── */
  const fetchOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const url = new URL('/api/orders', window.location.origin);
      if (orderFilter !== 'all') url.searchParams.set('status', orderFilter);
      if (orderSearch.trim()) url.searchParams.set('search', orderSearch.trim());
      const res = await fetch(url.toString());
      const data = await res.json();
      if (data.success && Array.isArray(data.orders)) setOrders(data.orders);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setOrdersLoading(false);
    }
  }, [orderFilter, orderSearch]);

  const fetchProducts = useCallback(async () => {
    setProductsLoading(true);
    try {
      const res = await fetch('/api/products', { cache: 'no-store' });
      const data = await res.json();
      if (data.success && Array.isArray(data.products)) setProducts(data.products);
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  const fetchCoupons = useCallback(async () => {
    setCouponsLoading(true);
    try {
      const res = await fetch('/api/coupons', { cache: 'no-store' });
      const data = await res.json();
      if (data.success && Array.isArray(data.coupons)) setCoupons(data.coupons);
    } catch (err) {
      console.error('Failed to fetch coupons:', err);
    } finally {
      setCouponsLoading(false);
    }
  }, []);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/settings', { cache: 'no-store' });
      const data = await res.json();
      if (data.success && data.settings) {
        setSiteSettings((prev) => ({
          ...prev,
          ...data.settings,
          siteImages: { ...prev.siteImages, ...(data.settings.siteImages || {}) },
        }));
      }
    } catch (err) {
      console.error('Failed to fetch site settings:', err);
    }
  }, []);

  const fetchMedia = useCallback(async () => {
    setMediaLoading(true);
    try {
      const res = await fetch('/api/admin/media');
      const data = await res.json();
      if (data.success && Array.isArray(data.all)) setMediaItems(data.all);
    } catch (err) {
      console.error('Failed to fetch media assets:', err);
    } finally {
      setMediaLoading(false);
    }
  }, []);

  const fetchSheetUrl = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/sheet-url');
      const data = await res.json();
      if (data.success && data.url) setSheetWebhookUrl(data.url);
    } catch (err) {
      console.error('Failed to fetch sheet webhook url:', err);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders();
      fetchProducts();
      fetchCoupons();
      fetchSettings();
      fetchSheetUrl();
      fetchMedia();
    }
  }, [isAuthenticated, fetchOrders, fetchProducts, fetchCoupons, fetchSettings, fetchSheetUrl, fetchMedia]);

  /* ── actions ── */
  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    setUpdatingOrderId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setOrders((prev) => prev.map((o) => (o.orderId === orderId ? { ...o, status: newStatus as OrderRecord['status'] } : o)));
        showToast(`Order #${orderId} marked ${STATUS_META[newStatus as OrderRecord['status']]?.label || newStatus}`);
      }
    } catch (err) {
      console.error('Failed to update order status:', err);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleSaveSheetUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setSheetSaving(true);
    try {
      const res = await fetch('/api/admin/sheet-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: sheetWebhookUrl.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('Google Sheet webhook saved');
        setSheetModalOpen(false);
      }
    } catch (err) {
      console.error('Failed to save sheet url:', err);
    } finally {
      setSheetSaving(false);
    }
  };

  const handleSaveSettings = async (e?: React.FormEvent, custom?: SiteSettingsState) => {
    if (e) e.preventDefault();
    setSettingsSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings: custom || siteSettings }),
      });
      const data = await res.json();
      if (data.success) showToast('Store details saved');
    } catch (err) {
      console.error('Failed to save settings:', err);
    } finally {
      setSettingsSaving(false);
    }
  };

  const handleUploadMedia = async (file: File, folder: 'products' | 'images' = 'products'): Promise<string | null> => {
    setMediaUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);
      const res = await fetch('/api/admin/media', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.success && data.url) {
        showToast(`Uploaded ${data.filename} to public/${folder}`);
        await fetchMedia();
        return data.url as string;
      }
      showToast(data.error || 'Upload failed. Check the file and try again.');
    } catch (err) {
      console.error('Error uploading file:', err);
      showToast('Upload failed. Check your connection and try again.');
    } finally {
      setMediaUploading(false);
    }
    return null;
  };

  const handleSelectSlotImage = async (slotKey: keyof SiteImagesConfig, imageUrl: string) => {
    const updated: SiteSettingsState = {
      ...siteSettings,
      siteImages: { ...(siteSettings.siteImages || {}), [slotKey]: imageUrl },
    };
    setSiteSettings(updated);
    await handleSaveSettings(undefined, updated);
    showToast(`Updated ${slotKey} image`);
    setPicker(null);
  };

  const handleSelectProductImage = async (productId: string, imageUrl: string) => {
    try {
      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: productId, image: imageUrl }),
      });
      const data = await res.json();
      if (data.success) {
        setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, image: imageUrl } : p)));
        showToast('Product photo updated');
      }
    } catch (err) {
      console.error('Failed to update product image:', err);
    }
    setPicker(null);
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSubmitting(true);
    try {
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: newCoupon.code,
          discountType: newCoupon.discountType,
          discountValue: Number(newCoupon.discountValue),
          minOrderValue: Number(newCoupon.minOrderValue) || 0,
          maxDiscountCap: newCoupon.maxDiscountCap ? Number(newCoupon.maxDiscountCap) : undefined,
          expiryDate: newCoupon.expiryDate ? new Date(newCoupon.expiryDate).toISOString() : undefined,
          usageLimit: newCoupon.usageLimit ? Number(newCoupon.usageLimit) : undefined,
          isActive: newCoupon.isActive,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`Coupon ${data.coupon.code} created`);
        setIsCreatingCoupon(false);
        setNewCoupon(EMPTY_COUPON);
        fetchCoupons();
      } else {
        setCouponError(data.error || 'Could not create the coupon. Check the details and try again.');
      }
    } catch {
      setCouponError('Network error. Check your connection and try again.');
    } finally {
      setCouponSubmitting(false);
    }
  };

  const handleToggleProductStock = async (product: Product) => {
    const newStock = product.inStock === false;
    setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, inStock: newStock } : p)));
    try {
      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: product.id, action: 'toggle_product_stock' }),
      });
      const data = await res.json();
      if (data.success && data.product) {
        setProducts((prev) => prev.map((p) => (p.id === data.product.id ? data.product : p)));
        showToast(`${product.name} is now ${newStock ? 'in stock' : 'out of stock'}`);
      }
    } catch (err) {
      console.error('Failed to toggle product stock:', err);
      fetchProducts();
    }
  };

  const handleToggleVolumeStock = async (product: Product, volumeSize: string) => {
    const currentVol = product.volumes?.find((v) => v.size === volumeSize);
    const newVolStock = currentVol?.inStock === false;
    setProducts((prev) =>
      prev.map((p) =>
        p.id !== product.id
          ? p
          : { ...p, volumes: (p.volumes || []).map((v) => (v.size === volumeSize ? { ...v, inStock: newVolStock } : v)) }
      )
    );
    try {
      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: product.id, action: 'toggle_volume_stock', volumeSize }),
      });
      const data = await res.json();
      if (data.success && data.product) {
        setProducts((prev) => prev.map((p) => (p.id === data.product.id ? data.product : p)));
        showToast(`${product.name} (${volumeSize}) is now ${newVolStock ? 'in stock' : 'out of stock'}`);
      }
    } catch (err) {
      console.error('Failed to toggle volume stock:', err);
      fetchProducts();
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!confirm(`Delete "${product.name}" permanently? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/products?id=${product.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setProducts((prev) => prev.filter((p) => p.id !== product.id));
        showToast(`Deleted ${product.name}`);
      }
    } catch (err) {
      console.error('Failed to delete product:', err);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setIsSavingProduct(true);
    try {
      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingProduct.id,
          name: editingProduct.name,
          hindiName: editingProduct.hindiName,
          category: editingProduct.category,
          shortDesc: editingProduct.shortDesc,
          description: editingProduct.description,
          sourcingNote: editingProduct.sourcingNote,
          image: editingProduct.image,
          additionalImages: editingProduct.additionalImages || [],
          price: Number(editingProduct.price),
          originalPrice: Number(editingProduct.originalPrice),
          inStock: Boolean(editingProduct.inStock),
          bestSeller: Boolean(editingProduct.bestSeller),
          isSpecialOffer: Boolean(editingProduct.isSpecialOffer),
          specialOffer: editingProduct.specialOffer || '',
          volumes: editingProduct.volumes,
        }),
      });
      const data = await res.json();
      if (data.success && data.product) {
        setProducts((prev) => prev.map((p) => (p.id === data.product.id ? data.product : p)));
        showToast(`Saved ${editingProduct.name}`);
        setEditingProduct(null);
      }
    } catch (err) {
      console.error('Failed to save product:', err);
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductForm.name.trim()) return;
    setIsSavingProduct(true);
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProductForm),
      });
      const data = await res.json();
      if (data.success && data.product) {
        setProducts((prev) => [data.product, ...prev]);
        showToast(`Added ${data.product.name}`);
        setIsCreatingProduct(false);
        setNewProductForm(EMPTY_PRODUCT);
      }
    } catch (err) {
      console.error('Failed to create product:', err);
    } finally {
      setIsSavingProduct(false);
    }
  };

  /* ── derived ── */
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (productSearch.trim()) {
        const q = productSearch.toLowerCase().trim();
        const hit =
          p.name.toLowerCase().includes(q) ||
          p.hindiName?.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.volumes || []).some((v) => v.size.toLowerCase().includes(q));
        if (!hit) return false;
      }
      const vols = p.volumes || [];
      const hasAnyVolumeOut = vols.some((v) => v.inStock === false);
      const isCompletelyOut = p.inStock === false || (vols.length > 0 && vols.every((v) => v.inStock === false));
      if (productFilter === 'bestseller') return Boolean(p.bestSeller);
      if (productFilter === 'special_offer') return Boolean(p.isSpecialOffer || p.specialOffer);
      if (productFilter === 'in_stock') return p.inStock !== false && !isCompletelyOut;
      if (productFilter === 'out_of_stock') return isCompletelyOut;
      if (productFilter === 'partial') return p.inStock !== false && hasAnyVolumeOut && !isCompletelyOut;
      return true;
    });
  }, [products, productSearch, productFilter]);

  const filteredMedia = useMemo(() => {
    return mediaItems.filter((m) => {
      if (mediaFilter !== 'all' && m.folder !== mediaFilter) return false;
      if (mediaSearch.trim()) {
        const q = mediaSearch.toLowerCase().trim();
        return m.name.toLowerCase().includes(q) || m.url.toLowerCase().includes(q);
      }
      return true;
    });
  }, [mediaItems, mediaFilter, mediaSearch]);

  const pendingOrdersCount = orders.filter((o) => o.status === 'pending_confirmation').length;
  const confirmedCount = orders.filter((o) => o.status === 'confirmed').length;
  const totalRevenue = orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + (o.total || 0), 0);

  const TABS: { key: TabKey; label: string; short: string; icon: React.ElementType; count?: number; desc: string }[] = [
    { key: 'orders', label: 'Orders', short: 'Orders', icon: FiShoppingBag, count: pendingOrdersCount, desc: 'Confirm incoming orders, update delivery status and reach customers in one tap.' },
    { key: 'products', label: 'Products & pricing', short: 'Products', icon: FiPackage, desc: 'Edit prices, sizes and photos, and mark items in or out of stock as the press runs.' },
    { key: 'coupons', label: 'Coupons', short: 'Coupons', icon: FiTag, desc: 'Create discount codes and see who has used them.' },
    { key: 'media', label: 'Site media', short: 'Media', icon: FiImage, desc: 'See which photo shows where on the website, and swap any of them.' },
    { key: 'settings', label: 'Store details', short: 'Store', icon: FiSettings, desc: 'Update contact details, timings and delivery rules shown across the store.' },
  ];
  const currentTab = TABS.find((t) => t.key === activeTab)!;

  const SLOTS: { key: keyof SiteImagesConfig; label: string; where: string; fallback: string }[] = [
    { key: 'aboutHero', label: 'About page banner', where: 'Top of the /about page', fallback: '/images/hero.jpg' },
    { key: 'processLive', label: 'Live extraction photo', where: 'Home page and /process', fallback: '/images/process_live.jpg' },
    { key: 'bilonaTradition', label: 'Clay-pot bilona photo', where: 'Vedic ghee story', fallback: '/images/bilona_tradition.jpg' },
    { key: 'shopFront', label: 'Krishna Nagar shop photo', where: '/contact and visit section', fallback: '/images/shop.png' },
  ];

  /* ═════════════ LOGIN ═════════════ */
  if (!isAuthenticated) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top,#9b1420_0%,#5a0a10_55%,#350408_100%)] p-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex select-none items-center justify-center whitespace-nowrap font-black leading-none text-white/[0.04] text-[22vw] sm:text-[15vw]"
        >
          शुद्ध तेल
        </div>

        <div className="relative z-10 w-full max-w-md overflow-hidden rounded-[2rem] border-b-[6px] border-[#FFC72C] bg-white shadow-2xl">
          <div className="bg-[#5A0A10] px-6 pb-8 pt-8 text-center text-white sm:px-10">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#FFC72C] text-[#5A0A10] shadow-lg">
              <FiShield className="h-7 w-7" />
            </div>
            <p className="mt-4 font-serif text-xs uppercase tracking-[0.35em] text-[#FFC72C]">Delhi Kolhu Wale</p>
            <h1 className="mt-1 font-serif text-3xl font-black">Admin login</h1>
          </div>

          <form onSubmit={handleLogin} className="space-y-5 p-6 sm:p-10">
            {authError && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}
            <Field label="Password">
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  autoComplete="current-password"
                  placeholder="Enter admin password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className={`${INPUT} pl-10 pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer p-2 text-stone-400 hover:text-stone-700"
                >
                  {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
                </button>
              </div>
            </Field>

            <PrimaryBtn type="submit" disabled={isLoggingIn} className="w-full py-3.5">
              {isLoggingIn ? (
                <>
                  <FiRefreshCw className="h-4 w-4 animate-spin" /> Checking…
                </>
              ) : (
                <>
                  Open dashboard <FiArrowRight />
                </>
              )}
            </PrimaryBtn>

            <div className="border-t border-stone-200 pt-4 text-center text-xs">
              <Link href="/" className="font-bold text-[#5A0A10] hover:text-[#C8102E]">
                &larr; Back to store
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  /* ═════════════ DASHBOARD ═════════════ */
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FFF4F2]/60 pb-24 text-stone-900 md:pb-12">
      {toast && (
        <div
          role="status"
          className="fixed left-1/2 top-20 z-[60] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-full border-2 border-[#FFC72C] bg-[#5A0A10] px-5 py-3 text-sm font-bold text-white shadow-2xl"
        >
          <FiCheckCircle className="h-5 w-5 shrink-0 text-[#FFC72C]" />
          <span className="min-w-0 flex-1 truncate">{toast}</span>
          <button onClick={() => setToast('')} aria-label="Dismiss" className="cursor-pointer text-white/70 hover:text-white">
            <FiX className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#5A0A10] text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FFC72C] font-serif text-sm font-black text-[#5A0A10]">DKW</div>
            <div className="min-w-0">
              <h1 className="truncate font-serif text-base font-black leading-tight sm:text-lg">Delhi Kolhu Wale</h1>
              <p className="truncate text-[11px] text-[#FFC72C]">Admin dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSheetModalOpen(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#FFC72C] px-3 py-2 text-[11px] font-extrabold uppercase tracking-wider text-[#5A0A10] transition hover:bg-white sm:px-4"
              title="Google Sheet order sync"
            >
              <FiLink className="h-4 w-4" />
              <span className="hidden sm:inline">Sheet sync</span>
            </button>
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-[11px] font-bold uppercase tracking-wider transition hover:bg-white hover:text-[#5A0A10] md:inline-flex"
            >
              View site <FiExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/30 px-3 py-2 text-[11px] font-bold uppercase tracking-wider transition hover:bg-white hover:text-[#5A0A10] sm:px-4"
              title="Log out"
            >
              <FiLogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>

        <nav className="hidden border-t border-white/10 md:block" aria-label="Dashboard sections">
          <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  onClick={() => setActiveTab(t.key)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex cursor-pointer items-center gap-2 whitespace-nowrap border-b-[3px] px-4 py-3 text-xs font-bold uppercase tracking-widest transition ${
                    active ? 'border-[#FFC72C] text-[#FFC72C]' : 'border-transparent text-white/70 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {t.label}
                  {!!t.count && <span className="rounded-full bg-[#FFC72C] px-2 py-0.5 text-[10px] font-black text-[#5A0A10]">{t.count}</span>}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Hero band */}
      <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top,#9b1420_0%,#5a0a10_55%,#350408_100%)] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex select-none items-center justify-center whitespace-nowrap font-black leading-none text-white/[0.04] text-[22vw] sm:text-[12vw]"
        >
          शुद्ध तेल
        </div>
        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pb-20 lg:px-8">
          <Eyebrow dark>Control centre</Eyebrow>
          <h2 className="mt-3 font-serif text-3xl font-black leading-tight sm:text-5xl">{currentTab.label}</h2>
          <p className="mt-2 max-w-xl text-sm text-white/75">{currentTab.desc}</p>
        </div>
      </section>

      <main className="relative z-10 mx-auto -mt-10 max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Stats */}
        <div className="grid grid-cols-2 divide-x divide-y divide-stone-200 overflow-hidden rounded-2xl border-b-[6px] border-[#FFC72C] bg-white shadow-2xl lg:grid-cols-4 lg:divide-y-0">
          {[
            { label: 'Total orders', value: orders.length, icon: FiShoppingBag, tone: 'text-[#5A0A10]' },
            { label: 'Need a call', value: pendingOrdersCount, icon: FiClock, tone: 'text-[#C8102E]' },
            { label: 'Confirmed', value: confirmedCount, icon: FiCheckCircle, tone: 'text-emerald-700' },
            { label: 'Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, icon: FiTrendingUp, tone: 'text-[#5A0A10]' },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="flex min-w-0 items-center gap-3 p-4 lg:p-5">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#C8102E] text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[10px] font-bold uppercase tracking-wider text-stone-500 sm:text-[11px]">{s.label}</div>
                  <div className={`truncate font-serif text-xl font-black leading-tight sm:text-2xl ${s.tone}`}>{s.value}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ═══════ ORDERS ═══════ */}
        {activeTab === 'orders' && (
          <div className="space-y-5">
            <div className="space-y-3 rounded-2xl border border-[#C8102E]/15 bg-white p-4 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <FiSearch className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input type="search" placeholder="Search order ID, name or phone" value={orderSearch} onChange={(e) => setOrderSearch(e.target.value)} className={`${INPUT} pl-10`} />
                </div>
                <div className="flex gap-2">
                  <GhostBtn onClick={fetchOrders} className="flex-1 sm:flex-none">
                    <FiRefreshCw className={ordersLoading ? 'animate-spin' : ''} /> Refresh
                  </GhostBtn>
                  <GhostBtn onClick={handleExportCSV} disabled={orders.length === 0} className="flex-1 sm:flex-none">
                    <FiFileText /> Export CSV
                  </GhostBtn>
                </div>
              </div>
              <Chips
                value={orderFilter}
                onChange={setOrderFilter}
                items={[
                  { key: 'all', label: 'All' },
                  { key: 'pending_confirmation', label: 'Pending' },
                  { key: 'confirmed', label: 'Confirmed' },
                  { key: 'out_for_delivery', label: 'Out for delivery' },
                  { key: 'delivered', label: 'Delivered' },
                  { key: 'cancelled', label: 'Cancelled' },
                ]}
              />
            </div>

            {ordersLoading && orders.length === 0 ? (
              <div className="rounded-2xl border border-[#C8102E]/15 bg-white p-12 text-center"><SectionLoader label="Loading orders…" /></div>
            ) : orders.length === 0 ? (
              <EmptyState icon={FiPackage} title="No orders yet" text="New orders from checkout show up here automatically." />
            ) : (
              <div className="grid gap-4 xl:grid-cols-2">
                {orders.map((order) => {
                  const meta = STATUS_META[order.status];
                  const waNumber = order.phone.replace(/[^0-9]/g, '').slice(-10);
                  return (
                    <article key={order.orderId} className="overflow-hidden rounded-3xl border border-stone-200 border-t-[6px] border-t-[#C8102E] bg-white shadow-sm transition-shadow hover:shadow-xl">
                      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-base font-bold text-[#5A0A10]">#{order.orderId}</span>
                            {order.googleSheetSynced && <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">Synced to sheet</span>}
                          </div>
                          <h3 className="mt-1 truncate font-serif text-xl font-black text-stone-900">{order.customerName}</h3>
                          <p className="text-xs text-stone-500">{order.dateFormatted || order.createdAt}</p>
                        </div>
                        <select
                          value={order.status}
                          disabled={updatingOrderId === order.orderId}
                          onChange={(e) => handleUpdateStatus(order.orderId, e.target.value)}
                          aria-label={`Status for order ${order.orderId}`}
                          className={`w-full cursor-pointer rounded-full border-2 px-4 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#C8102E]/30 disabled:opacity-60 sm:w-auto ${meta.cls}`}
                        >
                          <option value="pending_confirmation">Pending confirmation</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="out_for_delivery">Out for delivery</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>

                      <div className="grid gap-4 border-t border-dashed border-stone-300 px-5 py-4 text-sm sm:grid-cols-2 sm:px-6">
                        <div className="space-y-1.5">
                          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-500"><FiPhone className="text-[#C8102E]" /> Contact</p>
                          <a href={`tel:${order.phone}`} className="block font-bold text-[#5A0A10] hover:text-[#C8102E]">{order.phone}</a>
                          <a
                            href={`https://wa.me/91${waNumber}?text=Hello%20${encodeURIComponent(order.customerName)},%20this%20is%20Delhi%20Kolhu%20Wale%20regarding%20your%20order%20%23${order.orderId}.`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-green-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-green-700"
                          >
                            <FaWhatsapp className="text-base" /> WhatsApp
                          </a>
                        </div>
                        <div className="space-y-1.5">
                          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-500"><FiMapPin className="text-[#C8102E]" /> Deliver to</p>
                          <p className="leading-relaxed text-stone-700">{order.address}, {order.city}, {order.state} – {order.pincode}</p>
                        </div>
                      </div>

                      <div className="bg-[#FFF4F2] px-5 py-4 sm:px-6">
                        <ul className="space-y-1.5 text-sm">
                          {(order.items || []).map((item, idx) => (
                            <li key={idx} className="flex items-start justify-between gap-3">
                              <span className="min-w-0 text-stone-800">{item.name} <span className="text-stone-500">({item.size})</span> × {item.quantity}</span>
                              <span className="shrink-0 font-mono font-bold text-[#5A0A10]">₹{item.price * item.quantity}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#C8102E]/20 pt-3">
                          <span className="text-xs font-semibold text-stone-600">{order.paymentMethod}</span>
                          <span className="font-serif text-xl font-black text-[#C8102E]">₹{order.total}</span>
                        </div>
                        {order.notes && <p className="mt-2 text-xs italic text-stone-600">Note: {order.notes}</p>}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ═══════ PRODUCTS ═══════ */}
        {activeTab === 'products' && (
          <div className="space-y-5">
            <SectionHeader
              eyebrow="The counter"
              title={<>Catalogue &amp; <span className="italic text-[#C8102E]">live stock</span></>}
              desc="Tap a size to flip it between in stock and out of stock. Tap a photo to change it, or the pencil for prices and details."
              action={<PrimaryBtn onClick={() => setIsCreatingProduct(true)} className="w-full sm:w-auto"><FiPlus className="h-4 w-4" /> Add product</PrimaryBtn>}
            />

            <div className="space-y-3 rounded-2xl border border-[#C8102E]/15 bg-white p-4 shadow-sm">
              <div className="relative">
                <FiSearch className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input type="search" placeholder="Search by name, category or size" value={productSearch} onChange={(e) => setProductSearch(e.target.value)} className={`${INPUT} pl-10`} />
              </div>
              <Chips items={PRODUCT_FILTERS} value={productFilter} onChange={setProductFilter} />
            </div>

            {productsLoading && products.length === 0 ? (
              <div className="rounded-2xl border border-[#C8102E]/15 bg-white p-12 text-center"><SectionLoader label="Loading products…" /></div>
            ) : filteredProducts.length === 0 ? (
              <EmptyState icon={FiPackage} title="No products match" text="Clear the search or pick a different filter." />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((p) => {
                  const out = p.inStock === false;
                  return (
                    <article key={p.id} className="flex flex-col justify-between overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm transition-shadow hover:shadow-xl">
                      <div className="p-5">
                        <div className="flex items-start gap-4">
                          <button
                            type="button"
                            onClick={() => setPicker({ title: `Photo for ${p.name}`, targetType: 'product', targetKey: p.id, currentUrl: p.image })}
                            className="group relative grid h-24 w-20 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-2xl border border-stone-200 bg-[#FFF4F2] p-1"
                            title="Change photo"
                          >
                            <Image src={p.image} alt={p.name} width={70} height={90} className="max-h-full object-contain" />
                            <span className="absolute inset-0 grid place-items-center bg-[#5A0A10]/70 text-[10px] font-bold text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">Change</span>
                          </button>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap gap-1.5">
                              <span className="rounded-md bg-[#5A0A10] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-[#FFC72C]">{p.category}</span>
                              {p.bestSeller && <span className="rounded-md bg-[#FFC72C] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-[#5A0A10]">Best seller</span>}
                              {(p.isSpecialOffer || p.specialOffer) && <span className="rounded-md bg-[#C8102E] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-white">Offer</span>}
                            </div>
                            <h3 className="mt-2 font-serif text-lg font-black leading-tight text-[#5A0A10]">{p.name}</h3>
                            <p className="truncate text-xs font-semibold text-[#C8102E]">{p.hindiName}</p>
                            <p className="mt-1.5 font-serif text-lg font-black text-stone-900">₹{p.price} <span className="text-xs font-normal text-stone-400 line-through">₹{p.originalPrice}</span></p>
                          </div>
                        </div>

                        <div className="mt-4 border-t border-dashed border-stone-300 pt-3">
                          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-stone-500">Sizes ({p.volumes?.length || 0})</p>
                          <div className="flex flex-wrap gap-1.5">
                            {(p.volumes || []).map((v) => {
                              const ok = v.inStock !== false;
                              return (
                                <button
                                  key={v.size}
                                  type="button"
                                  onClick={() => handleToggleVolumeStock(p, v.size)}
                                  title="Tap to flip stock"
                                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                                    ok ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100' : 'border-red-300 bg-red-50 text-red-700 line-through hover:bg-red-100'
                                  }`}
                                >
                                  {v.size} · ₹{v.price}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 border-t border-stone-200 bg-[#FFF4F2] p-3">
                        <button
                          type="button"
                          onClick={() => handleToggleProductStock(p)}
                          className={`flex-1 cursor-pointer rounded-full px-3 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition ${out ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
                        >
                          {out ? 'Out of stock' : 'In stock'}
                        </button>
                        <button type="button" onClick={() => setEditingProduct(p)} aria-label={`Edit ${p.name}`} title="Edit details & prices" className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border-2 border-[#5A0A10]/30 text-[#5A0A10] transition hover:bg-[#5A0A10] hover:text-white">
                          <FiEdit className="h-4 w-4" />
                        </button>
                        <button type="button" onClick={() => handleDeleteProduct(p)} aria-label={`Delete ${p.name}`} title="Delete product" className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border-2 border-red-300 text-red-700 transition hover:bg-red-600 hover:text-white">
                          <FiTrash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ═══════ COUPONS ═══════ */}
        {activeTab === 'coupons' && (
          <div className="space-y-5">
            <SectionHeader
              eyebrow="Offers"
              title={<>Discount <span className="italic text-[#C8102E]">codes</span></>}
              desc="Create codes like DKW10 or FESTIVE50 with minimum order values and usage limits."
              action={<PrimaryBtn onClick={() => setIsCreatingCoupon(true)} className="w-full sm:w-auto"><FiPlus className="h-4 w-4" /> New coupon</PrimaryBtn>}
            />

            {couponsLoading && coupons.length === 0 ? (
              <div className="rounded-2xl border border-[#C8102E]/15 bg-white p-12 text-center"><SectionLoader label="Loading coupons…" /></div>
            ) : coupons.length === 0 ? (
              <EmptyState icon={FiTag} title="No coupons yet" text="Tap “New coupon” to launch your first discount." />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {coupons.map((c) => (
                  <article key={c.code} className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm transition-shadow hover:shadow-xl">
                    <div className={`flex items-start justify-between gap-3 p-5 text-white ${c.isActive ? 'bg-[#C8102E]' : 'bg-stone-500'}`}>
                      <div className="min-w-0">
                        <span className="inline-block max-w-full truncate rounded-lg border-2 border-dashed border-[#FFC72C] px-3 py-1 font-mono text-lg font-bold text-[#FFC72C]">{c.code}</span>
                        <p className="mt-2 font-serif text-2xl font-black">{c.discountType === 'percentage' ? `${c.discountValue}% off` : `₹${c.discountValue} off`}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-white/20 px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest">{c.isActive ? 'Active' : 'Inactive'}</span>
                    </div>
                    <div className="space-y-1.5 p-5 text-sm text-stone-700">
                      <p>Minimum order: <b>₹{c.minOrderValue || 0}</b></p>
                      {c.maxDiscountCap && <p>Maximum discount: <b>₹{c.maxDiscountCap}</b></p>}
                      <p>Used: <b>{c.usageCount || c.usedBy?.length || 0}</b>{c.usageLimit ? ` of ${c.usageLimit}` : ''}</p>
                      {c.usedBy && c.usedBy.length > 0 && (
                        <button type="button" onClick={() => setInspectingCoupon(c)} className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#C8102E] hover:underline">
                          <FiUsers className="h-3.5 w-3.5" /> See {c.usedBy.length} uses
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ═══════ MEDIA ═══════ */}
        {activeTab === 'media' && (
          <div className="space-y-10">
            <SectionHeader
              eyebrow="Media library"
              title={<>Website <span className="italic text-[#C8102E]">images</span></>}
              desc="Photos are stored on your own server in public/products and public/images. Pick any of them for a website slot or a product."
              action={
                <>
                  <input
                    ref={uploadFileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        await handleUploadMedia(file, 'products');
                        e.target.value = '';
                      }
                    }}
                  />
                  <PrimaryBtn disabled={mediaUploading} onClick={() => uploadFileInputRef.current?.click()} className="w-full sm:w-auto">
                    <FiUpload className="h-4 w-4" /> {mediaUploading ? 'Uploading…' : 'Upload image'}
                  </PrimaryBtn>
                </>
              }
            />

            <section className="space-y-4">
              <div>
                <h3 className="font-serif text-xl font-black text-[#5A0A10] sm:text-2xl">Website slots</h3>
                <p className="text-sm text-stone-600">Banners, process photos and the shop photo shown on public pages.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {SLOTS.map((slot) => {
                  const current = siteSettings.siteImages?.[slot.key] || slot.fallback;
                  return (
                    <article key={slot.key} className="flex flex-col justify-between gap-3 overflow-hidden rounded-3xl border border-stone-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-xl">
                      <div>
                        <div className="relative h-36 w-full overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
                          <Image src={current} alt={slot.label} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover" />
                        </div>
                        <h4 className="mt-3 font-serif text-base font-black text-[#5A0A10]">{slot.label}</h4>
                        <p className="text-xs text-stone-500">{slot.where}</p>
                        <p className="mt-1.5 truncate rounded-md border border-stone-200 bg-stone-50 px-2 py-1 font-mono text-[10px] text-stone-600">{current}</p>
                      </div>
                      <PrimaryBtn
                        className="w-full !py-2.5"
                        onClick={() => setPicker({ title: `Image for ${slot.label}`, targetType: 'slot', targetKey: slot.key, currentUrl: current })}
                      >
                        <FiImage className="h-4 w-4" /> Replace
                      </PrimaryBtn>
                    </article>
                  );
                })}
              </div>
            </section>

            <section className="space-y-4">
              <div>
                <h3 className="font-serif text-xl font-black text-[#5A0A10] sm:text-2xl">Product cover photos ({products.length})</h3>
                <p className="text-sm text-stone-600">Tap Change photo to pick a new cover. Use Edit product for the full gallery.</p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {products.map((p) => (
                  <PhotoTile key={p.id} url={p.image} label={p.name}>
                    <button
                      type="button"
                      onClick={() => setPicker({ title: `Photo for ${p.name}`, targetType: 'product', targetKey: p.id, currentUrl: p.image })}
                      className="mt-1.5 cursor-pointer rounded-full bg-stone-100 px-2 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-stone-700 transition hover:bg-[#5A0A10] hover:text-[#FFC72C]"
                    >
                      Change photo
                    </button>
                  </PhotoTile>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex flex-col gap-3 border-b border-stone-200 pb-3 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h3 className="font-serif text-xl font-black text-[#5A0A10] sm:text-2xl">All images ({filteredMedia.length})</h3>
                  <p className="text-sm text-stone-600">Everything in public/products and public/images.</p>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative sm:w-64">
                    <FiSearch className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    <input type="search" placeholder="Search image name" value={mediaSearch} onChange={(e) => setMediaSearch(e.target.value)} className={`${INPUT} pl-10`} />
                  </div>
                  <Chips
                    value={mediaFilter}
                    onChange={setMediaFilter}
                    items={[
                      { key: 'all', label: 'All' },
                      { key: 'products', label: 'Products' },
                      { key: 'images', label: 'Images' },
                    ]}
                  />
                </div>
              </div>

              {mediaLoading && mediaItems.length === 0 ? (
                <div className="rounded-2xl border border-[#C8102E]/15 bg-white p-12 text-center"><SectionLoader label="Scanning media…" /></div>
              ) : filteredMedia.length === 0 ? (
                <EmptyState icon={FiImage} title="No images found" text="Try a different search or upload a new image." />
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                  {filteredMedia.map((m) => (
                    <PhotoTile
                      key={m.url}
                      url={m.url}
                      label={m.name}
                      badge={<span className="rounded bg-[#5A0A10]/85 px-1.5 py-0.5 font-mono text-[9px] text-[#FFC72C]">{m.folder}</span>}
                    >
                      <p className="font-mono text-[10px] text-stone-400">{(m.size / 1024).toFixed(0)} KB</p>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(m.url);
                          setCopiedPath(m.url);
                          setTimeout(() => setCopiedPath(null), 2000);
                        }}
                        className="mt-1.5 inline-flex cursor-pointer items-center justify-center gap-1 rounded-full bg-stone-100 px-2 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-stone-700 transition hover:bg-[#5A0A10] hover:text-[#FFC72C]"
                      >
                        <FiCopy className="h-3 w-3" /> {copiedPath === m.url ? 'Copied' : 'Copy path'}
                      </button>
                    </PhotoTile>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ═══════ SETTINGS ═══════ */}
        {activeTab === 'settings' && (
          <form onSubmit={(e) => handleSaveSettings(e)} className="space-y-6">
            <SectionHeader
              eyebrow="Shop information"
              title={<>Store details &amp; <span className="italic text-[#C8102E]">policies</span></>}
              desc="Changes are saved to the database and appear across the website, footer and checkout."
            />
            <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8">
              <div className="grid gap-5 md:grid-cols-2">
                <Field label="Store name">
                  <input required className={INPUT} value={siteSettings.storeName} onChange={(e) => setSiteSettings({ ...siteSettings, storeName: e.target.value })} />
                </Field>
                <Field label="Hindi tagline">
                  <input className={INPUT} value={siteSettings.hindiTagline} onChange={(e) => setSiteSettings({ ...siteSettings, hindiTagline: e.target.value })} />
                </Field>
                <Field label="Phone number">
                  <input required inputMode="tel" className={INPUT} value={siteSettings.phone} onChange={(e) => setSiteSettings({ ...siteSettings, phone: e.target.value })} />
                </Field>
                <Field label="WhatsApp order number">
                  <input required inputMode="tel" className={INPUT} value={siteSettings.whatsapp} onChange={(e) => setSiteSettings({ ...siteSettings, whatsapp: e.target.value })} />
                </Field>
                <Field label="Opening hours">
                  <input className={INPUT} value={siteSettings.hours} onChange={(e) => setSiteSettings({ ...siteSettings, hours: e.target.value })} />
                </Field>
                <Field label="Email">
                  <input type="email" className={INPUT} value={siteSettings.email} onChange={(e) => setSiteSettings({ ...siteSettings, email: e.target.value })} />
                </Field>
                <Field label="Shop address" className="md:col-span-2">
                  <input className={INPUT} value={siteSettings.address} onChange={(e) => setSiteSettings({ ...siteSettings, address: e.target.value })} />
                </Field>
                <Field label="Google Maps link" className="md:col-span-2">
                  <input className={INPUT} value={siteSettings.mapUrl} onChange={(e) => setSiteSettings({ ...siteSettings, mapUrl: e.target.value })} />
                </Field>
                <Field label="Free delivery above (₹)">
                  <input type="number" min={0} className={INPUT} value={siteSettings.freeDeliveryAbove} onChange={(e) => setSiteSettings({ ...siteSettings, freeDeliveryAbove: Number(e.target.value) })} />
                </Field>
                <Field label="Delivery fee below that (₹)">
                  <input type="number" min={0} className={INPUT} value={siteSettings.deliveryFee} onChange={(e) => setSiteSettings({ ...siteSettings, deliveryFee: Number(e.target.value) })} />
                </Field>
                <Field label="Announcement ribbon text" className="md:col-span-2">
                  <input className={INPUT} value={siteSettings.bannerAnnouncement} onChange={(e) => setSiteSettings({ ...siteSettings, bannerAnnouncement: e.target.value })} />
                </Field>
              </div>
              <div className="mt-6 flex justify-end border-t border-stone-200 pt-5">
                <PrimaryBtn type="submit" disabled={settingsSaving} className="w-full sm:w-auto">
                  <FiSave className="h-4 w-4" /> {settingsSaving ? 'Saving…' : 'Save store details'}
                </PrimaryBtn>
              </div>
            </div>
          </form>
        )}
      </main>

      {/* Mobile bottom nav */}
      <nav aria-label="Dashboard sections" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 bg-white shadow-[0_-4px_16px_rgba(0,0,0,0.15)] md:hidden">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => {
                setActiveTab(t.key);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-current={active ? 'page' : undefined}
              className={`relative flex cursor-pointer flex-col items-center gap-0.5 py-2.5 text-[10px] font-bold ${active ? 'bg-[#C8102E] text-white' : 'text-[#5A0A10]'}`}
            >
              <Icon className="h-5 w-5" />
              {t.short}
              {!!t.count && (
                <span className="absolute right-[18%] top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#FFC72C] px-1 text-[9px] font-black text-[#5A0A10]">{t.count}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* ═══════ MODALS ═══════ */}
      {editingProduct && (
        <Modal
          size="xl"
          tall
          title={`Edit ${editingProduct.name}`}
          subtitle={`ID: ${editingProduct.id}`}
          onClose={() => setEditingProduct(null)}
          footer={
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <GhostBtn type="button" onClick={() => setEditingProduct(null)}>Cancel</GhostBtn>
              <PrimaryBtn type="submit" form="edit-product-form" disabled={isSavingProduct}>
                <FiSave className="h-4 w-4" /> {isSavingProduct ? 'Saving…' : 'Save changes'}
              </PrimaryBtn>
            </div>
          }
        >
          <ProductForm
            formId="edit-product-form"
            value={editingProduct}
            onChange={setEditingProduct}
            onSubmit={handleSaveProduct}
            media={mediaItems}
            onUpload={handleUploadMedia}
            uploading={mediaUploading}
          />
        </Modal>
      )}

      {isCreatingProduct && (
        <Modal
          size="xl"
          tall
          title="Add product"
          subtitle="It appears on the shop as soon as you save."
          onClose={() => setIsCreatingProduct(false)}
          footer={
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <GhostBtn type="button" onClick={() => setIsCreatingProduct(false)}>Cancel</GhostBtn>
              <PrimaryBtn type="submit" form="new-product-form" disabled={isSavingProduct}>
                <FiPlus className="h-4 w-4" /> {isSavingProduct ? 'Adding…' : 'Add product'}
              </PrimaryBtn>
            </div>
          }
        >
          <ProductForm
            formId="new-product-form"
            value={newProductForm}
            onChange={setNewProductForm}
            onSubmit={handleCreateProduct}
            media={mediaItems}
            onUpload={handleUploadMedia}
            uploading={mediaUploading}
          />
        </Modal>
      )}

      {picker && (
        <Modal
          size="xl"
          tall
          title={picker.title}
          subtitle={`Now: ${picker.currentUrl}`}
          onClose={() => setPicker(null)}
          footer={
            <div className="flex justify-end">
              <GhostBtn onClick={() => setPicker(null)}>Close</GhostBtn>
            </div>
          }
        >
          <div className="space-y-5">
            <div className="flex flex-col gap-3 rounded-2xl bg-[#FFF4F2] p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-stone-700">Tap an image to apply it straight away, or upload a new one.</p>
              <label className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#C8102E] px-5 py-2.5 text-xs font-extrabold uppercase tracking-widest text-white transition hover:bg-[#5A0A10] ${mediaUploading ? 'pointer-events-none opacity-60' : ''}`}>
                <FiUpload className="h-4 w-4" /> {mediaUploading ? 'Uploading…' : 'Upload new'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const uploaded = await handleUploadMedia(file, picker.targetType === 'product' ? 'products' : 'images');
                    e.target.value = '';
                    if (uploaded) {
                      if (picker.targetType === 'slot') await handleSelectSlotImage(picker.targetKey as keyof SiteImagesConfig, uploaded);
                      else await handleSelectProductImage(picker.targetKey, uploaded);
                    }
                  }}
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {mediaItems.map((m) => (
                <PhotoTile
                  key={m.url}
                  url={m.url}
                  label={m.name}
                  active={picker.currentUrl === m.url}
                  badge={
                    picker.currentUrl === m.url ? (
                      <span className="grid h-5 w-5 place-items-center rounded-full bg-[#C8102E] text-white"><FiCheck className="h-3 w-3" /></span>
                    ) : undefined
                  }
                  onClick={async () => {
                    if (picker.targetType === 'slot') await handleSelectSlotImage(picker.targetKey as keyof SiteImagesConfig, m.url);
                    else await handleSelectProductImage(picker.targetKey, m.url);
                  }}
                >
                  <span className="font-mono text-[9px] text-stone-400">{m.folder}</span>
                </PhotoTile>
              ))}
            </div>
          </div>
        </Modal>
      )}

      {sheetModalOpen && (
        <Modal title="Google Sheet order sync" subtitle="Every new order is added as a row in your Google Sheet." onClose={() => setSheetModalOpen(false)}>
          <form onSubmit={handleSaveSheetUrl} className="space-y-5">
            <Field label="Google Apps Script webhook URL">
              <input type="url" required placeholder="https://script.google.com/macros/s/.../exec" value={sheetWebhookUrl} onChange={(e) => setSheetWebhookUrl(e.target.value)} className={`${INPUT} font-mono text-xs`} />
            </Field>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_TEMPLATE);
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 2500);
                }}
                className="inline-flex cursor-pointer items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#C8102E] hover:underline"
              >
                <FiCopy className="h-4 w-4" /> {copiedCode ? 'Script copied' : 'Copy Apps Script code'}
              </button>
              <PrimaryBtn type="submit" disabled={sheetSaving}>{sheetSaving ? 'Saving…' : 'Save webhook'}</PrimaryBtn>
            </div>
          </form>
        </Modal>
      )}

      {isCreatingCoupon && (
        <Modal title="New coupon" subtitle="Customers enter this code at checkout." onClose={() => setIsCreatingCoupon(false)}>
          {couponError && (
            <div role="alert" className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {couponError}
            </div>
          )}
          <form onSubmit={handleCreateCoupon} className="space-y-4">
            <Field label="Coupon code">
              <input required placeholder="e.g. DKW15" value={newCoupon.code} onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })} className={`${INPUT} font-mono font-bold tracking-wider`} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Discount type">
                <select className={INPUT} value={newCoupon.discountType} onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value as 'percentage' | 'fixed' })}>
                  <option value="percentage">Percentage (% off)</option>
                  <option value="fixed">Fixed amount (₹ off)</option>
                </select>
              </Field>
              <Field label={newCoupon.discountType === 'percentage' ? 'Percent off' : 'Amount off (₹)'}>
                <input type="number" required min={1} className={INPUT} value={newCoupon.discountValue} onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) })} />
              </Field>
              <Field label="Minimum order (₹)">
                <input type="number" min={0} className={INPUT} value={newCoupon.minOrderValue} onChange={(e) => setNewCoupon({ ...newCoupon, minOrderValue: Number(e.target.value) })} />
              </Field>
              <Field label="Max discount (₹, optional)">
                <input type="number" min={0} className={INPUT} value={newCoupon.maxDiscountCap} onChange={(e) => setNewCoupon({ ...newCoupon, maxDiscountCap: e.target.value })} />
              </Field>
              <Field label="Expiry date (optional)">
                <input type="date" className={INPUT} value={newCoupon.expiryDate} onChange={(e) => setNewCoupon({ ...newCoupon, expiryDate: e.target.value })} />
              </Field>
              <Field label="Usage limit (optional)">
                <input type="number" min={1} className={INPUT} value={newCoupon.usageLimit} onChange={(e) => setNewCoupon({ ...newCoupon, usageLimit: e.target.value })} />
              </Field>
            </div>
            <label className="flex cursor-pointer items-center gap-2 rounded-2xl bg-[#FFF4F2] p-3 text-sm font-semibold text-[#5A0A10]">
              <input type="checkbox" checked={newCoupon.isActive} onChange={(e) => setNewCoupon({ ...newCoupon, isActive: e.target.checked })} className="h-4 w-4 rounded accent-[#C8102E]" />
              Active immediately
            </label>
            <PrimaryBtn type="submit" disabled={couponSubmitting} className="w-full">{couponSubmitting ? 'Creating…' : 'Create coupon'}</PrimaryBtn>
          </form>
        </Modal>
      )}

      {inspectingCoupon && (
        <Modal title={`Uses of ${inspectingCoupon.code}`} onClose={() => setInspectingCoupon(null)}>
          <ul className="space-y-2">
            {(inspectingCoupon.usedBy || []).map((u, idx) => (
              <li key={idx} className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-[#FFF4F2] p-3.5 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-bold text-stone-900">{u.customerName}</p>
                  <p className="truncate text-xs text-stone-600">{u.phone} · Order #{u.orderId}</p>
                </div>
                <span className="shrink-0 font-serif text-lg font-black text-[#C8102E]">−₹{u.discountAmount}</span>
              </li>
            ))}
          </ul>
        </Modal>
      )}
    </div>
  );
}