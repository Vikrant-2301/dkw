'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product, ProductVolume } from '@/types';
import { useCart } from '@/context/CartContext';
import { FiCheck, FiPlus, FiStar } from 'react-icons/fi';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const [selectedVolume, setSelectedVolume] = useState<ProductVolume>(product.volumes[0]);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!product.volumes?.length) return;
    setSelectedVolume((prev) => product.volumes.find((v) => v.size === prev.size) || product.volumes[0]);
  }, [product]);

  const discountPercent = Math.round(
    ((selectedVolume.originalPrice - selectedVolume.price) / selectedVolume.originalPrice) * 100
  );

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, selectedVolume, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-stone-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-[#C8102E]/40 hover:shadow-xl hover:shadow-[#5A0A10]/10">
      {/* Image */}
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-square w-full bg-[#FFF4F2]"
        aria-label={`View ${product.name}`}
      >
        {discountPercent > 0 && (
          <span className="absolute left-2 top-2 sm:left-3 sm:top-3 z-10 rounded-full bg-[#C8102E] px-2 py-0.5 text-[10px] sm:text-[11px] font-extrabold text-white">
            −{discountPercent}%
          </span>
        )}
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-contain p-4 sm:p-6 transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.14em]">
          <span className="text-[#C8102E] truncate">
            {product.category === 'ghee' ? 'Bilona Ghee' : 'Cold-Pressed'}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-stone-500 normal-case tracking-normal">
            <FiStar className="h-3 w-3 fill-[#FFC72C] text-[#FFC72C]" />
            {product.rating}
          </span>
        </div>

        <Link href={`/product/${product.slug}`} className="mt-1.5 block">
          <h3 className="font-serif text-[15px] sm:text-lg font-extrabold leading-snug text-[#5A0A10] line-clamp-2 transition-colors group-hover:text-[#C8102E]">
            {product.name}
          </h3>
          <p className="mt-0.5 text-[11px] sm:text-xs font-semibold text-stone-500 line-clamp-1">
            {product.hindiName}
          </p>
        </Link>

        {/* Sizes */}
        <div
          className="mt-3 flex flex-wrap gap-1.5"
          role="group"
          aria-label="Choose size"
          title={selectedVolume.packaging}
        >
          {product.volumes.map((vol) => (
            <button
              key={vol.size}
              type="button"
              onClick={() => setSelectedVolume(vol)}
              aria-pressed={selectedVolume.size === vol.size}
              className={`rounded-full px-2.5 py-1 text-[10px] sm:text-xs font-bold transition cursor-pointer ${
                selectedVolume.size === vol.size
                  ? 'bg-[#5A0A10] text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-[#FFC72C]/40'
              }`}
            >
              {vol.size}
            </button>
          ))}
        </div>

        {/* Price + add */}
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div className="min-w-0 leading-none">
            {selectedVolume.originalPrice > selectedVolume.price && (
              <div className="mb-1 text-[10px] sm:text-xs text-stone-400 line-through">
                ₹{selectedVolume.originalPrice}
              </div>
            )}
            <div className="font-serif text-xl sm:text-2xl font-black text-[#C8102E]">
              ₹{selectedVolume.price}
            </div>
          </div>

          <button
            onClick={handleAdd}
            aria-label={`Add ${product.name} to basket`}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider text-white transition cursor-pointer sm:h-10 sm:w-auto sm:px-5 ${
              justAdded ? 'bg-green-700' : 'bg-[#C8102E] hover:bg-[#5A0A10]'
            }`}
          >
            {justAdded ? <FiCheck className="h-4 w-4" /> : <FiPlus className="h-4 w-4" />}
            <span className="hidden sm:inline">{justAdded ? 'Added' : 'Add'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};