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

  const isOutOfStock = product.inStock === false || selectedVolume.inStock === false;

  const discountPercent =
    selectedVolume.originalPrice > 0
      ? Math.round(((selectedVolume.originalPrice - selectedVolume.price) / selectedVolume.originalPrice) * 100)
      : 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, selectedVolume, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#5A0A10] bg-[#5A0A10] transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#5A0A10]/25 sm:rounded-3xl">
      {/* Image: pure white so the white product-photo backgrounds blend in */}
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-square w-full border-b-4 border-[#FFC72C] bg-white"
        aria-label={`View ${product.name}`}
      >
        {isOutOfStock ? (
          <span className="absolute left-2 top-2 z-10 rounded-full bg-stone-900 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white sm:left-3 sm:top-3 sm:text-[11px]">
            Out of Stock
          </span>
        ) : (
          discountPercent > 0 && (
            <span className="absolute left-2 top-2 z-10 rounded-full bg-[#C8102E] px-2 py-0.5 text-[10px] font-extrabold text-white sm:left-3 sm:top-3 sm:text-[11px]">
              −{discountPercent}%
            </span>
          )
        )}
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={`object-contain p-4 transition-transform duration-500 ease-out group-hover:scale-105 sm:p-6 ${
            isOutOfStock ? 'opacity-50 grayscale' : ''
          }`}
        />
      </Link>

      {/* Body: deep maroon, same as the home page sections */}
      <div className="flex flex-1 flex-col p-3 text-white sm:p-4">
        <div className="flex items-center justify-between gap-2 text-[9px] font-bold uppercase tracking-[0.14em] sm:text-[10px]">
          <span className="truncate text-[#FFC72C]">
            {product.category === 'ghee' ? 'Bilona Ghee' : 'Cold-Pressed'}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 normal-case tracking-normal text-white/70">
            <FiStar className="h-3 w-3 fill-[#FFC72C] text-[#FFC72C]" />
            {product.rating}
          </span>
        </div>

        <Link href={`/product/${product.slug}`} className="mt-1.5 block">
          <h3 className="line-clamp-2 min-h-[2.5rem] font-serif text-[15px] font-extrabold leading-snug text-white transition-colors group-hover:text-[#FFC72C] sm:min-h-[3.25rem] sm:text-lg">
            {product.name}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-[11px] font-semibold text-white/60 sm:text-xs">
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
          {product.volumes.map((vol) => {
            const volOut = product.inStock === false || vol.inStock === false;
            return (
              <button
                key={vol.size}
                type="button"
                onClick={() => setSelectedVolume(vol)}
                aria-pressed={selectedVolume.size === vol.size}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-bold transition sm:text-xs ${
                  selectedVolume.size === vol.size
                    ? volOut
                      ? 'bg-stone-500 text-white line-through'
                      : 'bg-[#FFC72C] text-[#5A0A10]'
                    : volOut
                    ? 'bg-white/5 text-white/40 line-through hover:bg-white/10'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                {vol.size}
              </button>
            );
          })}
        </div>

        {/* Price + add */}
        <div className="mt-auto flex items-end justify-between gap-2 border-t border-white/15 pt-4">
          <div className="min-w-0 leading-none">
            {selectedVolume.originalPrice > selectedVolume.price && (
              <div className="mb-1 text-[10px] text-white/50 line-through sm:text-xs">
                ₹{selectedVolume.originalPrice}
              </div>
            )}
            <div className="font-serif text-xl font-black text-[#FFC72C] sm:text-2xl">
              ₹{selectedVolume.price}
            </div>
          </div>

          <button
            onClick={handleAdd}
            disabled={isOutOfStock}
            aria-label={isOutOfStock ? `${product.name} is out of stock` : `Add ${product.name} to basket`}
            className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider transition sm:h-10 sm:w-auto sm:px-5 ${
              isOutOfStock
                ? 'cursor-not-allowed bg-white/15 px-3 text-white/60'
                : justAdded
                ? 'cursor-pointer bg-green-600 px-3 text-white sm:w-auto'
                : 'w-9 cursor-pointer bg-[#C8102E] text-white hover:bg-[#FFC72C] hover:text-[#5A0A10]'
            }`}
          >
            {isOutOfStock ? (
              <span className="text-[10px] sm:text-xs">Sold out</span>
            ) : (
              <>
                {justAdded ? <FiCheck className="h-4 w-4" /> : <FiPlus className="h-4 w-4" />}
                <span className="hidden sm:inline">{justAdded ? 'Added' : 'Add'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};