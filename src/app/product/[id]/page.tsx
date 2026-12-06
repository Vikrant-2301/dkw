'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useLiveProducts } from '@/hooks/useLiveProducts';
import { ProductVolume } from '@/types';
import { useCart } from '@/context/CartContext';
import {
  FiStar,
  FiShoppingBag,
  FiCheckCircle,
  FiTruck,
  FiShield,
  FiArrowRight,
  FiPlus,
  FiMinus,
  FiAward,
  FiMapPin,
  FiChevronRight,
  FiCheck,
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { ProductCard } from '@/components/ProductCard';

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

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart } = useCart();

  const { products } = useLiveProducts();
  const slug = params?.id as string;
  const product = products.find((p) => p.slug === slug || p.id === slug);

  const [selectedVolume, setSelectedVolume] = useState<ProductVolume>(
    product?.volumes[0] || { size: '1 Liter', price: 360, originalPrice: 450, packaging: 'Bottle' }
  );
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'benefits' | 'process'>('benefits');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [addedMessage, setAddedMessage] = useState(false);

  const allImages = product
    ? Array.from(new Set([product.image, ...(product.additionalImages || [])].filter(Boolean)))
    : [];

  useEffect(() => {
    if (!product?.volumes?.length) return;
    setSelectedVolume((prev) => product.volumes.find((v) => v.size === prev.size) || product.volumes[0]);
  }, [product]);

  useEffect(() => {
    if (activeImageIndex >= allImages.length && allImages.length > 0) {
      setActiveImageIndex(0);
    }
  }, [activeImageIndex, allImages.length]);

  if (!product) {
    return (
      <div className="bg-[#FFF4F2] px-4 py-24">
        <div className="mx-auto max-w-xl rounded-[2rem] border-2 border-[#5A0A10] bg-white p-8 text-center shadow-[8px_8px_0_#FFC72C] sm:p-12">
          <h1 className="font-serif text-3xl font-black text-[#5A0A10]">
            Product <span className="italic text-[#C8102E]">not found.</span>
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm text-stone-600">
            The product you are looking for might have been moved or updated.
          </p>
          <Link
            href="/shop"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#C8102E] px-8 py-4 text-xs font-extrabold uppercase tracking-widest text-white transition hover:bg-[#5A0A10]"
          >
            Return to shop <FiArrowRight />
          </Link>
        </div>
      </div>
    );
  }

  const currentImage = allImages[activeImageIndex] || product.image;
  const isOutOfStock = product.inStock === false || selectedVolume.inStock === false;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, selectedVolume, quantity);
    setAddedMessage(true);
    setTimeout(() => setAddedMessage(false), 2000);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product, selectedVolume, quantity);
    router.push('/checkout');
  };

  const discountPercent = Math.round(
    ((selectedVolume.originalPrice - selectedVolume.price) / selectedVolume.originalPrice) * 100
  );

  const relatedProducts = products.filter((p) => p.id !== product.id).slice(0, 4);

  const perks = [
    { icon: FiTruck, t: '15km Same-Day फ्री डिलीवरी' },
    { icon: FiShield, t: '100% शुद्धता की गारंटी' },
    {
      icon: FiAward,
      t: product.category === 'ghee' ? 'मिट्टी की हांड़ी का बिलोना घी' : 'कच्ची घानी कोल्ड-प्रेस्ड तेल',
    },
    { icon: FiMapPin, t: 'कृष्णा नगर, दिल्ली स्टोर' },
  ];

  return (
    <div className="bg-[#FFF4F2] text-stone-900 overflow-x-hidden">
      <div className="mx-auto max-w-7xl px-4 pb-14 pt-5 sm:px-6 sm:pt-8 lg:px-8">
        {/* breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 sm:mb-8">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-stone-500">
            <li>
              <Link href="/" className="transition-colors hover:text-[#C8102E]">
                Home
              </Link>
            </li>
            <FiChevronRight className="h-3.5 w-3.5 text-stone-400" />
            <li>
              <Link href="/shop" className="transition-colors hover:text-[#C8102E]">
                Shop
              </Link>
            </li>
            <FiChevronRight className="h-3.5 w-3.5 text-stone-400" />
            <li className="max-w-[220px] truncate font-bold text-[#C8102E] sm:max-w-md" aria-current="page">
              {product.name}
            </li>
          </ol>
        </nav>

        {/* main */}
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* gallery */}
          <div className="space-y-5 lg:col-span-5 lg:sticky lg:top-24">
            <div className="relative aspect-square w-full overflow-hidden rounded-[2rem] border-2 border-[#5A0A10] bg-white shadow-[8px_8px_0_#FFC72C]">
              <Image
                src={currentImage}
                alt={product.name}
                fill
                sizes="(max-width: 1024px) 100vw, 480px"
                className={`object-contain p-6 sm:p-8 ${isOutOfStock ? 'opacity-50 grayscale' : ''}`}
                priority
              />
              {isOutOfStock ? (
                <span className="absolute left-3 top-3 z-10 rounded-full bg-stone-900 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white sm:left-4 sm:top-4">
                  Out of Stock
                </span>
              ) : (
                discountPercent > 0 && (
                  <span className="absolute left-3 top-3 z-10 rounded-full bg-[#C8102E] px-3 py-1 text-xs font-extrabold text-white sm:left-4 sm:top-4">
                    −{discountPercent}% OFF
                  </span>
                )
              )}
              <span className="absolute right-3 top-3 z-10 rounded-full bg-[#FFC72C] px-3 py-1 text-xs font-extrabold text-[#5A0A10] sm:right-4 sm:top-4">
                {product.category === 'ghee' ? 'शुद्ध बिलोना घी' : 'कच्ची घानी'}
              </span>
            </div>

            {allImages.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {allImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={`Show image ${idx + 1}`}
                    className={`relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-2xl border-2 bg-white transition sm:h-[72px] sm:w-[72px] ${
                      activeImageIndex === idx
                        ? 'border-[#C8102E]'
                        : 'border-stone-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} view ${idx + 1}`}
                      fill
                      sizes="72px"
                      className="object-contain p-1.5"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-4 rounded-3xl bg-[#5A0A10] p-4 text-white sm:p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#FFC72C] text-[#5A0A10]">
                <FiCheckCircle className="h-5 w-5" />
              </span>
              <div className="text-xs">
                <h5 className="font-serif text-sm font-bold text-[#FFC72C] sm:text-base">
                  आँखों के सामने निकलता भरोसे से बिकता है
                </h5>
                <p className="mt-1 leading-relaxed text-white/75">
                  राजस्थान की 100% सॉर्टेक्स साफ सरसों व शुद्ध बीजों से ताज़ा निकाला गया तेल। शून्य केमिकल।
                </p>
              </div>
            </div>
          </div>

          {/* details */}
          <div className="space-y-6 lg:col-span-7">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <FiStar
                      key={i}
                      className={`h-4 w-4 ${
                        i < Math.floor(product.rating) ? 'fill-[#FFC72C] text-[#FFC72C]' : 'text-stone-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-stone-700">{product.rating} / 5.0</span>
                <span className="text-xs text-stone-400">({product.reviewsCount} verified reviews)</span>
              </div>

              <Eyebrow>{product.category === 'ghee' ? 'Vedic Bilona Ghee' : 'Cold-Pressed Oil'}</Eyebrow>
              <h1 className="mt-2 font-serif text-3xl font-black leading-[1.08] tracking-tight text-[#5A0A10] sm:text-4xl lg:text-5xl">
                {product.name}
              </h1>
              <p className="mt-2 text-base font-bold text-[#C8102E] sm:text-lg">{product.hindiName}</p>
            </div>

            {/* price */}
            <div className="flex flex-wrap items-end gap-x-4 gap-y-2 rounded-3xl border-b-[6px] border-[#FFC72C] bg-white p-5 shadow-xl">
              <span className="font-serif text-4xl font-black leading-none text-[#C8102E] sm:text-5xl">
                ₹{selectedVolume.price}
              </span>
              {selectedVolume.originalPrice > selectedVolume.price && (
                <span className="pb-1 text-base text-stone-400 line-through">₹{selectedVolume.originalPrice}</span>
              )}
              {selectedVolume.originalPrice > selectedVolume.price && (
                <span className="ml-auto rounded-full bg-[#FFC72C] px-3 py-1 text-xs font-extrabold text-[#5A0A10]">
                  Save ₹{selectedVolume.originalPrice - selectedVolume.price}
                </span>
              )}
            </div>

            <p className="text-sm leading-relaxed text-stone-600 sm:text-base">{product.description}</p>

            {/* sizes */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-widest text-stone-500">
                  Select size &amp; packaging
                </span>
                <span className="text-xs font-bold text-[#C8102E]">Selected: {selectedVolume.size}</span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {product.volumes.map((vol) => {
                  const isSelected = selectedVolume.size === vol.size;
                  const volOut = product.inStock === false || vol.inStock === false;
                  return (
                    <button
                      key={vol.size}
                      type="button"
                      onClick={() => setSelectedVolume(vol)}
                      aria-pressed={isSelected}
                      className={`flex min-h-[88px] cursor-pointer flex-col justify-between rounded-2xl border-2 p-3 text-left transition ${
                        isSelected
                          ? volOut
                            ? 'border-stone-500 bg-stone-100'
                            : 'border-[#C8102E] bg-white shadow-[4px_4px_0_#FFC72C]'
                          : volOut
                          ? 'border-stone-200 bg-stone-50 opacity-60 hover:opacity-80'
                          : 'border-stone-200 bg-white hover:border-[#C8102E]/50'
                      }`}
                    >
                      <span className="flex w-full items-center justify-between">
                        <span className={`text-xs font-extrabold ${volOut ? 'text-stone-500 line-through' : 'text-[#5A0A10]'}`}>
                          {vol.size}
                        </span>
                        {isSelected && (
                          <span className={`grid h-4 w-4 place-items-center rounded-full text-white ${volOut ? 'bg-stone-500' : 'bg-[#C8102E]'}`}>
                            <FiCheck className="h-3 w-3" />
                          </span>
                        )}
                      </span>
                      <span className={`my-1 font-serif text-lg font-black ${volOut ? 'text-stone-500' : 'text-[#C8102E]'}`}>
                        ₹{vol.price}
                      </span>
                      <span className="block truncate text-[10px] leading-tight text-stone-500" title={vol.packaging}>
                        {volOut ? 'Out of stock' : vol.packaging}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* qty + CTAs */}
            <div className="space-y-3 pt-1">
              <div className="flex items-stretch gap-2 sm:gap-3">
                <div className="flex h-12 w-28 shrink-0 items-center justify-between rounded-full border-2 border-[#5A0A10] bg-white px-3 sm:w-36 sm:px-4">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="grid h-7 w-7 cursor-pointer place-items-center rounded-full text-[#5A0A10] transition hover:bg-[#FFC72C]"
                    aria-label="Decrease quantity"
                  >
                    <FiMinus className="h-4 w-4" />
                  </button>
                  <span className="text-sm font-extrabold text-[#5A0A10]" aria-live="polite">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="grid h-7 w-7 cursor-pointer place-items-center rounded-full text-[#5A0A10] transition hover:bg-[#FFC72C]"
                    aria-label="Increase quantity"
                  >
                    <FiPlus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-3 text-[11px] font-extrabold uppercase tracking-widest text-white transition sm:px-6 sm:text-sm ${
                    isOutOfStock
                      ? 'cursor-not-allowed bg-stone-400'
                      : addedMessage
                      ? 'cursor-pointer bg-green-700'
                      : 'cursor-pointer bg-[#C8102E] hover:bg-[#5A0A10]'
                  }`}
                >
                  {isOutOfStock ? (
                    <span>Out of stock</span>
                  ) : (
                    <>
                      {addedMessage ? <FiCheck className="h-4 w-4" /> : <FiShoppingBag className="h-4 w-4" />}
                      <span>{addedMessage ? 'Added' : 'Add to basket'}</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleBuyNow}
                  disabled={isOutOfStock}
                  className={`h-12 shrink-0 rounded-full px-4 text-[11px] font-extrabold uppercase tracking-widest transition sm:px-7 sm:text-sm ${
                    isOutOfStock
                      ? 'cursor-not-allowed bg-stone-200 text-stone-400'
                      : 'cursor-pointer bg-[#FFC72C] text-[#5A0A10] hover:bg-[#5A0A10] hover:text-white'
                  }`}
                >
                  Buy now
                </button>
              </div>

              <a
                href={`https://wa.me/919599207645?text=Hello%20Delhi%20Kolhu%20Wale,%20I%20would%20like%20to%20order%20${encodeURIComponent(
                  product.name
                )}%20(${selectedVolume.size})`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-green-600 bg-white py-3.5 text-xs font-bold text-green-700 transition hover:bg-green-600 hover:text-white sm:text-sm"
              >
                <FaWhatsapp className="text-lg" />
                <span>Order via WhatsApp (+91 9599207645)</span>
              </a>
            </div>

            {/* perks */}
            <div className="grid grid-cols-1 gap-3 border-t border-[#C8102E]/20 pt-5 sm:grid-cols-2">
              {perks.map(({ icon: Icon, t }) => (
                <div key={t} className="flex items-center gap-3 text-xs font-semibold text-stone-700 sm:text-sm">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#C8102E] text-white">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span>{t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* tabs */}
        <section className="mt-12 sm:mt-16">
          <div className="flex gap-2 overflow-x-auto pb-1" role="tablist">
            {[
              { id: 'benefits', label: 'Health Benefits (स्वास्थ्य लाभ)' },
              { id: 'process', label: 'Process & Sourcing (शुद्धता व विधि)' },
            ].map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id as 'benefits' | 'process')}
                className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full px-5 py-2.5 text-xs font-bold transition sm:text-sm ${
                  activeTab === tab.id
                    ? 'bg-[#5A0A10] text-white'
                    : 'border border-stone-300 bg-white text-stone-700 hover:border-[#C8102E] hover:text-[#C8102E]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-[2rem] border-2 border-[#5A0A10] bg-white p-5 sm:p-8">
            {activeTab === 'benefits' && (
              <div className="space-y-5">
                <h3 className="font-serif text-2xl font-black text-[#5A0A10]">
                  Key health <span className="italic text-[#C8102E]">benefits</span>
                </h3>
                <div className="grid gap-3 md:grid-cols-2">
                  {product.benefits.map((b, i) => (
                    <div key={i} className="flex items-start gap-3 rounded-2xl bg-[#FFF4F2] p-4">
                      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#FFC72C] text-[#5A0A10]">
                        <FiCheck className="h-3.5 w-3.5" />
                      </span>
                      <span className="text-sm font-medium text-stone-800">{b}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'process' && (
              <div className="space-y-5">
                <h3 className="font-serif text-2xl font-black text-[#5A0A10]">
                  Process &amp; <span className="italic text-[#C8102E]">sourcing</span>
                </h3>
                <div className="space-y-3 rounded-3xl bg-[#FFF4F2] p-5 text-sm leading-relaxed text-stone-700">
                  <p>
                    <strong className="text-[#5A0A10]">
                      {product.name} ({product.hindiName}):
                    </strong>{' '}
                    {product.description}
                  </p>
                  {product.sourcingNote && (
                    <p className="font-bold text-[#C8102E]">★ Sourcing origin: {product.sourcingNote}</p>
                  )}
                  {product.availableTypes && (
                    <p className="font-semibold text-stone-800">✓ Extraction type: {product.availableTypes}</p>
                  )}
                  <p className="border-t border-dashed border-stone-300 pt-3 text-stone-600">
                    Visit our shop at <strong>A1/10, Main Road Krishna Nagar, Delhi - 110051</strong> to watch
                    your batch extracted live. Same-day free home delivery available up to 15 km in Delhi NCR.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* related */}
      <section className="border-t border-[#C8102E]/15 bg-white">
        <div className="mx-auto max-w-7xl px-3 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mb-8 px-1">
            <Eyebrow>More from the counter</Eyebrow>
            <h2 className="mt-3 font-serif text-3xl font-black leading-tight text-[#5A0A10] sm:text-5xl">
              You may also <span className="italic text-[#C8102E]">like.</span>
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-5 lg:grid-cols-4 lg:gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}