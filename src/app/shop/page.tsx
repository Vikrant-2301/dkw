'use client';

import React, { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CATEGORIES } from '@/data/products';
import { useLiveProducts } from '@/hooks/useLiveProducts';
import { Product } from '@/types';
import { ProductCard } from '@/components/ProductCard';
import { FiSearch, FiX, FiCheck, FiArrowUpRight, FiTruck } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';

const PHONE = '9599207645';
const WA = `https://wa.me/91${PHONE}?text=Hello%20Delhi%20Kolhu%20Wale,%20I%20want%20to%20order`;

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'rating';

const basePrice = (p: Product) => p.volumes?.[0]?.price ?? 0;

function ShopContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const { products } = useLiveProducts();

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const [selectedPackaging, setSelectedPackaging] = useState<string>('all');

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (selectedCategory !== 'all' && product.category !== selectedCategory) return false;

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesHindi = product.hindiName.includes(query);
        const matchesDesc = product.shortDesc.toLowerCase().includes(query);
        if (!matchesName && !matchesHindi && !matchesDesc) return false;
      }

      if (selectedPackaging !== 'all') {
        const hasPackaging = product.volumes.some((v) =>
          v.packaging.toLowerCase().includes(selectedPackaging.toLowerCase())
        );
        if (!hasPackaging) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return basePrice(a) - basePrice(b);
      if (sortBy === 'price-desc') return basePrice(b) - basePrice(a);
      if (sortBy === 'rating') return b.rating - a.rating;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [products, selectedCategory, searchQuery, sortBy, selectedPackaging]);

  const hasFilters = selectedCategory !== 'all' || searchQuery || selectedPackaging !== 'all';
  const reset = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSelectedPackaging('all');
  };

  return (
    <div className="bg-[#FFF4F2] text-stone-900 overflow-x-hidden">
      {/* ───────── HEADER BANNER ───────── */}
      <section className="relative overflow-hidden text-white bg-[radial-gradient(ellipse_at_top,#9b1420_0%,#5a0a10_55%,#350408_100%)]">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 flex items-center justify-center font-black text-white/[0.04] whitespace-nowrap leading-none text-[22vw] sm:text-[15vw]"
        >
          कच्ची घानी
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-20 sm:pb-24 text-center">
          <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#FFC72C]">
            <span className="h-[3px] w-8 rounded-full bg-[#FFC72C]" />
            The counter · शुद्ध उत्पाद
            <span className="h-[3px] w-8 rounded-full bg-[#FFC72C]" />
          </span>

          <h1 className="mt-4 font-serif font-black leading-[1.05] tracking-tight text-[clamp(2rem,6.5vw,4.25rem)]">
            Pure oils &amp; <span className="italic text-[#FFC72C]">Bilona ghee.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-white/80">
            Made from 100% Sortex-cleaned Rajasthan mustard (सॉर्टेक्स सरसों) and earthen clay-pot curd.
            Zero chemicals, zero hexane.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold">
            <FiTruck className="text-[#FFC72C]" />
            Free same-day delivery within 15 km, Delhi NCR
          </div>
        </div>
      </section>

      {/* ───────── FILTER CARD ───────── */}
      <section className="relative z-10 mx-auto -mt-10 max-w-7xl px-3 sm:px-6 lg:px-8">
        <div className="rounded-3xl border-b-[6px] border-[#FFC72C] bg-white p-4 shadow-2xl sm:p-6 space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Search */}
            <div className="relative w-full md:max-w-md">
              <FiSearch className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                placeholder="Search mustard, ghee, badam..."
                aria-label="Search products"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-full border-2 border-stone-200 bg-white py-3 pl-11 pr-10 text-sm font-medium outline-none transition focus:border-[#C8102E]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 grid h-6 w-6 place-items-center rounded-full text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
                >
                  <FiX className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Sort */}
            <label className="flex w-full items-center gap-3 md:w-auto">
              <span className="text-[11px] font-bold uppercase tracking-widest text-stone-500 whitespace-nowrap">
                Sort
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="w-full rounded-full border-2 border-stone-200 bg-white px-4 py-3 text-sm font-semibold text-stone-800 outline-none transition focus:border-[#C8102E] md:w-auto cursor-pointer"
              >
                <option value="featured">Featured &amp; best sellers</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="rating">Highest rated</option>
              </select>
            </label>
          </div>

          {/* Categories */}
          <div className="flex items-center gap-2 overflow-x-auto border-t border-stone-100 pt-4 pb-1 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-[#C8102E] text-white shadow-md'
                    : 'bg-white text-stone-700 border border-stone-300 hover:border-[#C8102E] hover:text-[#C8102E]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Packaging */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="mr-1 text-[11px] font-bold uppercase tracking-widest text-stone-500">Pack</span>
            {['all', 'Glass', 'Tin', 'Jar', 'Dropper'].map((pkg) => (
              <button
                key={pkg}
                onClick={() => setSelectedPackaging(pkg)}
                className={`rounded-full px-3.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  selectedPackaging === pkg
                    ? 'bg-[#5A0A10] text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-[#FFC72C]/40'
                }`}
              >
                {pkg === 'all' ? 'All packaging' : pkg}
              </button>
            ))}

            {hasFilters && (
              <button
                onClick={reset}
                className="ml-auto text-xs font-extrabold text-[#C8102E] underline underline-offset-4 hover:text-[#5A0A10] cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ───────── RESULTS ───────── */}
      <section className="mx-auto max-w-7xl px-2.5 sm:px-6 lg:px-8 pt-8 pb-14 sm:pb-20">
        <div className="mb-5 flex flex-col gap-2 px-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-stone-600">
            Showing <strong className="font-serif text-lg text-[#C8102E]">{filteredProducts.length}</strong>{' '}
            {filteredProducts.length === 1 ? 'item' : 'items'}
          </p>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#FFC72C]/40 px-3 py-1 text-[11px] font-bold text-[#5A0A10]">
            <FiCheck className="h-3.5 w-3.5" /> Extracted fresh this week
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl border border-stone-200 bg-white px-6 py-16 text-center">
            <p className="font-serif text-2xl font-black text-[#5A0A10]">Nothing matches yet.</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-stone-500">
              Try a different search, or clear the filters to see the full range.
            </p>
            <button
              onClick={reset}
              className="mt-6 rounded-full bg-[#C8102E] px-7 py-3 text-xs font-extrabold uppercase tracking-widest text-white transition hover:bg-[#5A0A10] cursor-pointer"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* ───────── HELP STRIP ───────── */}
      <section className="bg-[#FFC72C] text-[#5A0A10]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-4 py-10 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-black leading-tight">
              Can&apos;t find what you need? <span className="italic text-[#C8102E]">Just ask.</span>
            </h2>
            <p className="mt-1 text-sm font-medium text-[#5A0A10]/80">
              Message us for bulk orders, custom sizes or advice on which oil to pick.
            </p>
          </div>
          <a
            href={WA}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C8102E] px-8 py-4 text-xs font-extrabold uppercase tracking-widest text-white transition hover:bg-[#5A0A10] md:w-auto"
          >
            <FaWhatsapp className="text-lg" /> Chat on WhatsApp <FiArrowUpRight />
          </a>
        </div>
      </section>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-24 text-center">
          <p className="animate-pulse font-serif text-xl font-bold text-[#C8102E]">Loading the counter...</p>
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}