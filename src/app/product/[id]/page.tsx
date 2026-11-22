'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { PRODUCTS } from '@/data/products';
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
  FiCheck 
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { ProductCard } from '@/components/ProductCard';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart, setIsCartOpen } = useCart();

  const slug = params?.id as string;
  const product = PRODUCTS.find((p) => p.slug === slug || p.id === slug);

  const [selectedVolume, setSelectedVolume] = useState<ProductVolume>(
    product?.volumes[0] || { size: '1 Liter', price: 360, originalPrice: 450, packaging: 'Bottle' }
  );
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'benefits' | 'process'>('benefits');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [addedMessage, setAddedMessage] = useState(false);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="text-3xl font-extrabold text-stone-900">Product Not Found</h1>
        <p className="text-stone-500">The product you are looking for might have been moved or updated.</p>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-red-700 text-white rounded-xl font-bold"
        >
          <span>Return to Shop</span>
          <FiArrowRight />
        </Link>
      </div>
    );
  }

  const allImages = [product.image, ...(product.additionalImages || [])];
  const currentImage = allImages[activeImageIndex] || product.image;

  const handleAddToCart = () => {
    addToCart(product, selectedVolume, quantity);
    setAddedMessage(true);
    setTimeout(() => setAddedMessage(false), 2000);
  };

  const handleBuyNow = () => {
    addToCart(product, selectedVolume, quantity);
    router.push('/checkout');
  };

  const discountPercent = Math.round(
    ((selectedVolume.originalPrice - selectedVolume.price) / selectedVolume.originalPrice) * 100
  );

  const relatedProducts = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 md:pt-10 pb-16 space-y-10">
      {/* Prominent Breadcrumbs with Generous Top Clearance */}
      <nav aria-label="Breadcrumb">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-stone-600 bg-white py-2 px-4 rounded-xl border border-stone-200/90 shadow-2xs">
          <Link href="/" className="hover:text-red-700 transition-colors">
            Home
          </Link>
          <FiChevronRight className="w-3.5 h-3.5 text-stone-400" />
          <Link href="/shop" className="hover:text-red-700 transition-colors">
            Shop
          </Link>
          <FiChevronRight className="w-3.5 h-3.5 text-stone-400" />
          <span className="text-red-700 font-bold truncate max-w-[200px] sm:max-w-md">
            {product.name}
          </span>
        </div>
      </nav>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Image Gallery (Reduced, Balanced & Contained) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative aspect-[4/5] max-h-[440px] w-full rounded-2xl overflow-hidden bg-stone-50/70 border border-stone-200/90 shadow-sm p-4 sm:p-6 flex items-center justify-center">
            <div className="relative w-full h-full flex items-center justify-center">
              <Image
                src={currentImage}
                alt={product.name}
                fill
                sizes="(max-width: 1024px) 100vw, 420px"
                className="object-contain drop-shadow-md"
                priority
              />
            </div>
            {discountPercent > 0 && (
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-extrabold bg-red-600 text-white shadow-xs">
                {discountPercent}% OFF
              </span>
            )}
            <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-400 text-stone-900 shadow-xs">
              {product.category === 'ghee' ? 'शुद्ध बिलोना घी' : 'कोल्हू व कच्ची घानी'}
            </div>
          </div>

          {/* Thumbnail Strip */}
          {allImages.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {allImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-16 h-16 sm:w-18 sm:h-18 rounded-xl overflow-hidden relative border-2 transition-all flex-shrink-0 cursor-pointer bg-stone-50 p-1 flex items-center justify-center ${
                    activeImageIndex === idx
                      ? 'border-amber-500 shadow-xs scale-105'
                      : 'border-stone-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="relative w-full h-full flex items-center justify-center">
                    <Image src={img} alt={`${product.name} view ${idx + 1}`} fill sizes="72px" className="object-contain" />
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Live Extraction Assurance */}
          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-center gap-3.5 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-amber-200 text-amber-900 flex items-center justify-center flex-shrink-0">
              <FiCheckCircle className="w-5 h-5 text-amber-900" />
            </div>
            <div className="text-xs">
              <h5 className="font-bold text-amber-950">आँखों के सामने निकलता भरोसे से बिकता है</h5>
              <p className="text-amber-800/80 mt-0.5">
                राजस्थान की 100% सॉर्टेक्स साफ सरसों व शुद्ध बीजों से ताज़ा निकाला गया तेल। शून्य केमिकल।
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Details & Purchasing */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            {/* Reviews Rating */}
            <div className="flex items-center gap-2 mb-2">
              <div className="flex items-center text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <FiStar
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(product.rating)
                        ? 'fill-amber-400 text-amber-500'
                        : 'text-stone-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-bold text-stone-700">{product.rating} / 5.0</span>
              <span className="text-xs text-stone-400">({product.reviewsCount} verified reviews)</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-stone-900 leading-tight">
              {product.name}
            </h1>
            <p className="text-base sm:text-lg text-red-700 font-bold mt-1 font-sans">
              {product.hindiName}
            </p>
          </div>

          {/* Price Box */}
          <div className="p-4 rounded-2xl bg-stone-100/80 border border-stone-200/90 flex items-baseline gap-3">
            <span className="text-3xl sm:text-4xl font-extrabold text-stone-900">
              ₹{selectedVolume.price}
            </span>
            {selectedVolume.originalPrice > selectedVolume.price && (
              <span className="text-base text-stone-400 line-through">
                ₹{selectedVolume.originalPrice}
              </span>
            )}
            <span className="text-xs font-bold text-green-700 bg-green-100 px-2.5 py-1 rounded-md ml-auto">
              Save ₹{selectedVolume.originalPrice - selectedVolume.price}
            </span>
          </div>

          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            {product.description}
          </p>

          {/* Size / Volume Picker - Enhanced to never clip text */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold uppercase tracking-wider text-stone-800">
                Select Size &amp; Packaging:
              </label>
              <span className="text-xs text-amber-800 font-semibold">
                Selected: {selectedVolume.size}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {product.volumes.map((vol) => {
                const isSelected = selectedVolume.size === vol.size;
                return (
                  <button
                    key={vol.size}
                    type="button"
                    onClick={() => setSelectedVolume(vol)}
                    className={`min-h-[84px] p-3 rounded-2xl text-left border-2 transition-all flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? 'border-amber-500 bg-amber-50/80 shadow-xs ring-1 ring-amber-400'
                        : 'border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-extrabold text-xs text-stone-900">{vol.size}</span>
                      {isSelected && (
                        <FiCheck className="w-3.5 h-3.5 text-amber-700 stroke-[3]" />
                      )}
                    </div>
                    <div className="my-1">
                      <span className="text-sm text-red-700 font-extrabold">₹{vol.price}</span>
                    </div>
                    <span className="text-[10px] leading-tight text-stone-500 block truncate" title={vol.packaging}>
                      {vol.packaging}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & CTA Buttons */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Quantity Counter */}
              <div className="flex items-center justify-between border border-stone-300 rounded-xl px-2.5 sm:px-4 py-2 bg-stone-50 w-24 sm:w-36 h-11 sm:h-12 flex-shrink-0">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="text-stone-600 hover:text-stone-900 p-0.5 cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <FiMinus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
                <span className="font-bold text-xs sm:text-sm text-stone-900">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="text-stone-600 hover:text-stone-900 p-0.5 cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <FiPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>

              {/* Add to Cart Button */}
              <button
                onClick={handleAddToCart}
                className="flex-1 h-11 sm:h-12 px-2.5 sm:px-6 rounded-xl bg-red-700 hover:bg-red-800 text-white font-extrabold text-[11px] sm:text-sm uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FiShoppingBag className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                <span>{addedMessage ? 'Added ✓' : 'Add to Basket'}</span>
              </button>

              {/* Buy Now Button */}
              <button
                onClick={handleBuyNow}
                className="h-11 sm:h-12 px-3 sm:px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-[11px] sm:text-sm uppercase tracking-wider shadow-md transition-all cursor-pointer flex-shrink-0"
              >
                Buy Now
              </button>
            </div>

            {/* WhatsApp Quick Order Link */}
            <a
              href={`https://wa.me/919599207645?text=Hello%20Delhi%20Kolhu%20Wale,%20I%20would%20like%20to%20order%20${encodeURIComponent(
                product.name
              )}%20(${selectedVolume.size})`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-green-50 hover:bg-green-100 text-green-800 font-bold text-xs sm:text-sm border border-green-200 transition-colors"
            >
              <FaWhatsapp className="text-base text-green-600" />
              <span>Order via WhatsApp (+91 9599207645)</span>
            </a>
          </div>

          {/* Quick Perks */}
          <div className="grid grid-cols-2 gap-3 pt-3 text-xs text-stone-600 border-t border-stone-200">
            <div className="flex items-center gap-2">
              <FiTruck className="text-green-700 w-4 h-4 flex-shrink-0" />
              <span>15km Same-Day फ्री डिलीवरी</span>
            </div>
            <div className="flex items-center gap-2">
              <FiShield className="text-red-700 w-4 h-4 flex-shrink-0" />
              <span>100% शुद्धता की गारंटी</span>
            </div>
            <div className="flex items-center gap-2">
              <FiAward className="text-amber-700 w-4 h-4 flex-shrink-0" />
              <span>{product.category === 'ghee' ? 'मिट्टी की हांड़ी का बिलोना घी' : 'कोल्हू व कच्ची घानी उपलब्ध'}</span>
            </div>
            <div className="flex items-center gap-2">
              <FiMapPin className="text-stone-700 w-4 h-4 flex-shrink-0" />
              <span>कृष्णा नगर, दिल्ली स्टोर</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Section: Health Benefits & Process */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
        {/* Tab Headers */}
        <div className="flex border-b border-stone-200 overflow-x-auto">
          {[
            { id: 'benefits', label: 'Health Benefits (स्वास्थ्य लाभ)' },
            { id: 'process', label: 'Process & Sourcing (शुद्धता व विधि)' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-4 px-6 text-xs sm:text-sm font-bold whitespace-nowrap transition-all border-b-2 cursor-pointer ${
                activeTab === tab.id
                  ? 'border-red-700 text-red-700 bg-red-50/50'
                  : 'border-transparent text-stone-600 hover:text-stone-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-6 sm:p-8">
          {activeTab === 'benefits' && (
            <div className="space-y-4">
              <h3 className="font-extrabold text-stone-900 text-lg">Key Health Benefits (स्वास्थ्य लाभ)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {product.benefits.map((b, i) => (
                  <div key={i} className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/60">
                    <FiCheckCircle className="text-green-600 w-5 h-5 flex-shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-stone-800 font-medium">{b}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'process' && (
            <div className="space-y-4">
              <h3 className="font-extrabold text-stone-900 text-lg">Process &amp; Sourcing (पारंपरिक शुद्धता व विधि)</h3>
              <div className="space-y-3 text-xs sm:text-sm text-stone-700 leading-relaxed bg-stone-50 p-5 rounded-2xl border border-stone-200">
                <p>
                  <strong>{product.name} ({product.hindiName}):</strong> {product.description}
                </p>
                {product.sourcingNote && (
                  <p className="text-amber-900 font-bold">
                    ★ Sourcing Origin: {product.sourcingNote}
                  </p>
                )}
                {product.availableTypes && (
                  <p className="text-stone-800 font-semibold">
                    ✓ Extraction Type: {product.availableTypes}
                  </p>
                )}
                <p className="text-stone-600 pt-2 border-t border-stone-200">
                  Visit our shop at <strong>A1/10, Main Road Krishna Nagar, Delhi - 110051</strong> to watch your batch extracted live. Same-day free home delivery available up to 15 km in Delhi NCR.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      <div className="space-y-6 pt-6 border-t border-stone-200">
        <h2 className="text-2xl font-extrabold text-stone-900 font-serif">
          You May Also Like
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-6">
          {relatedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </div>
  );
}
