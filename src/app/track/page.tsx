'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  FiSearch,
  FiCheckCircle,
  FiTruck,
  FiPackage,
  FiClock,
  FiArrowRight,
  FiAlertCircle,
  FiMapPin,
  FiShoppingBag,
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { SITE_CONFIG } from '@/config/site';
import { Loader } from '@/components/ui/loader';

interface OrderData {
  orderId: string;
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  items: Array<{
    name: string;
    size: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  subtotal: number;
  discount?: number;
  shippingFee?: number;
  paymentMethod?: string;
  status: 'pending_confirmation' | 'confirmed' | 'out_for_delivery' | 'delivered' | 'cancelled';
  dateFormatted?: string;
  createdAt: string;
}

const STEPS = [
  { icon: FiClock, t: 'Received', d: 'Order placed' },
  { icon: FiPackage, t: 'Confirmed', d: 'Packed fresh' },
  { icon: FiTruck, t: 'On the way', d: 'Dispatched' },
  { icon: FiCheckCircle, t: 'Delivered', d: 'At doorstep' },
];

const STATUS_LABEL: Record<OrderData['status'], { text: string; cls: string }> = {
  pending_confirmation: { text: 'Order received · call pending', cls: 'bg-[#FFC72C] text-[#5A0A10]' },
  confirmed: { text: 'Order confirmed & packing', cls: 'bg-[#FFC72C] text-[#5A0A10]' },
  out_for_delivery: { text: 'Out for delivery', cls: 'bg-[#FFC72C] text-[#5A0A10]' },
  delivered: { text: 'Delivered', cls: 'bg-green-600 text-white' },
  cancelled: { text: 'Cancelled', cls: 'bg-white text-[#C8102E]' },
};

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

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const [searchId, setSearchId] = useState(searchParams.get('id') || '');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<OrderData | null>(null);
  const [notFound, setNotFound] = useState(false);

  const fetchOrder = async (id: string) => {
    const cleanId = id.trim().toUpperCase();
    if (!cleanId) return;

    setLoading(true);
    setNotFound(false);
    setOrder(null);

    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(cleanId)}`);
      const data = await res.json();
      if (data.success && data.order) {
        setOrder(data.order);
      } else {
        setNotFound(true);
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const paramId = searchParams.get('id');
    if (paramId) {
      setSearchId(paramId);
      fetchOrder(paramId);
    }
  }, [searchParams]);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrder(searchId);
  };

  const getStatusStep = (status: string) => {
    switch (status) {
      case 'pending_confirmation':
        return 1;
      case 'confirmed':
        return 2;
      case 'out_for_delivery':
        return 3;
      case 'delivered':
        return 4;
      default:
        return 1;
    }
  };

  const currentStep = order ? getStatusStep(order.status) : 1;
  const progressPct = ((currentStep - 1) / (STEPS.length - 1)) * 100;
  const statusInfo = order ? STATUS_LABEL[order.status] : null;

  return (
    <div className="bg-[#FFF4F2] overflow-x-hidden">
      {/* ───────── HERO ───────── */}
      <section className="relative overflow-hidden text-white bg-[radial-gradient(ellipse_at_top,#9b1420_0%,#5a0a10_55%,#350408_100%)]">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 flex items-center justify-center font-black text-white/[0.04] whitespace-nowrap leading-none text-[22vw] sm:text-[15vw]"
        >
          ऑर्डर ट्रैक
        </div>
        <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6 pt-12 sm:pt-16 pb-24 sm:pb-28 text-center">
          <Eyebrow dark>Live order tracking</Eyebrow>
          <h1 className="mt-4 font-serif font-black leading-[1.05] tracking-tight text-[clamp(2rem,6.5vw,4.25rem)]">
            Where&apos;s my <span className="italic text-[#FFC72C]">order?</span>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm sm:text-base leading-relaxed text-white/80">
            Enter your unique order ID (e.g. DKW-20261122-123456) to check the live status.
          </p>
        </div>
      </section>

      {/* ───────── SEARCH ───────── */}
      <section className="relative z-10 -mt-12 mx-auto max-w-2xl px-3 sm:px-6">
        <form
          onSubmit={handleTrack}
          className="flex flex-col gap-2 rounded-3xl border-b-[6px] border-[#FFC72C] bg-white p-2.5 shadow-2xl sm:flex-row"
        >
          <div className="relative flex-1">
            <FiSearch className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              required
              aria-label="Order ID"
              placeholder="e.g. DKW-20261122-918234"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              className="w-full rounded-full bg-transparent py-3.5 pl-11 pr-4 font-mono text-sm uppercase tracking-wider text-stone-900 outline-none placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-stone-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C8102E] px-7 py-3.5 text-xs font-extrabold uppercase tracking-widest text-white transition hover:bg-[#5A0A10] disabled:opacity-70 cursor-pointer sm:text-sm"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader size={16} tone="light" />
                <span>Searching...</span>
              </span>
            ) : (
              <>
                <span>Track status</span>
                <FiArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </section>

      <div className="mx-auto max-w-4xl space-y-8 px-3 pb-16 pt-8 sm:px-6 sm:pb-24">
        {/* not found */}
        {notFound && (
          <div
            role="alert"
            className="mx-auto max-w-xl animate-fadeIn space-y-2 rounded-3xl border-2 border-[#C8102E]/30 bg-white p-6 text-center"
          >
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#C8102E] text-white">
              <FiAlertCircle className="h-6 w-6" />
            </span>
            <p className="font-serif text-xl font-black text-[#5A0A10]">Order not found</p>
            <p className="text-sm text-stone-600">
              We couldn&apos;t find an order with ID &ldquo;{searchId}&rdquo;. Please check the order number or
              contact Delhi Kolhu Wale customer support.
            </p>
            <a
              href={`https://wa.me/${SITE_CONFIG.contact.whatsappRaw}?text=${encodeURIComponent(
                `Hello DKW, I want to check the status of my order ${searchId}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-green-600 px-6 py-3 text-xs font-extrabold uppercase tracking-widest text-white transition hover:bg-green-700"
            >
              <FaWhatsapp className="text-base" /> Ask customer care
            </a>
          </div>
        )}

        {/* order */}
        {order && statusInfo && (
          <div className="animate-fadeIn overflow-hidden rounded-[2rem] border-2 border-[#5A0A10] bg-white shadow-[8px_8px_0_#FFC72C]">
            {/* header */}
            <div className="flex flex-col gap-4 bg-[#5A0A10] p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFC72C]">
                  Order verified · {order.dateFormatted || new Date(order.createdAt).toLocaleDateString('en-IN')}
                </p>
                <h2 className="mt-1 break-all font-serif text-2xl font-black sm:text-3xl">
                  Order #{order.orderId}
                </h2>
              </div>
              <span
                className={`inline-flex w-fit items-center rounded-full px-4 py-2 text-xs font-extrabold uppercase tracking-wider ${statusInfo.cls}`}
              >
                {statusInfo.text}
              </span>
            </div>

            <div className="space-y-8 p-5 sm:p-8">
              {/* timeline */}
              {order.status !== 'cancelled' ? (
                <div className="relative">
                  <div className="absolute left-[12.5%] right-[12.5%] top-5 h-1 rounded-full bg-stone-200 sm:top-6" />
                  <div
                    className="absolute left-[12.5%] top-5 h-1 rounded-full bg-[#C8102E] transition-all duration-700 sm:top-6"
                    style={{ width: `${progressPct * 0.75}%` }}
                  />
                  <ol className="relative grid grid-cols-4 gap-1 text-center sm:gap-2">
                    {STEPS.map(({ icon: Icon, t, d }, i) => {
                      const done = currentStep >= i + 1;
                      const last = i === STEPS.length - 1;
                      return (
                        <li key={t} className="space-y-2">
                          <span
                            className={`mx-auto grid h-10 w-10 place-items-center rounded-full border-2 transition sm:h-12 sm:w-12 ${
                              done
                                ? last
                                  ? 'border-green-700 bg-green-600 text-white'
                                  : 'border-[#C8102E] bg-[#C8102E] text-white'
                                : 'border-stone-200 bg-white text-stone-300'
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <p className={`text-xs font-extrabold sm:text-sm ${done ? 'text-[#5A0A10]' : 'text-stone-400'}`}>
                            {t}
                          </p>
                          <p className="hidden text-[11px] text-stone-500 sm:block">{d}</p>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ) : (
                <div className="rounded-2xl border border-[#C8102E]/30 bg-[#FFF4F2] p-4 text-center text-sm font-semibold text-[#C8102E]">
                  This order has been marked as cancelled. Please contact customer care for assistance.
                </div>
              )}

              {/* delivery + items */}
              <div className="grid gap-4 border-t border-dashed border-stone-300 pt-6 md:grid-cols-2">
                <div className="space-y-3 rounded-3xl bg-[#FFF4F2] p-5 text-sm">
                  <h3 className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest text-[#C8102E]">
                    <FiMapPin /> Delivery to
                  </h3>
                  <p className="font-serif text-lg font-black text-[#5A0A10]">{order.customerName}</p>
                  <p className="leading-relaxed text-stone-600">
                    {order.address}, {order.city}, {order.state} - {order.pincode}
                  </p>
                  <p className="text-stone-600">Phone: {order.phone}</p>
                  {order.paymentMethod && (
                    <p className="border-t border-dashed border-stone-300 pt-3 text-xs font-bold text-[#5A0A10]">
                      Payment: {order.paymentMethod}
                    </p>
                  )}
                </div>

                <div className="space-y-3 rounded-3xl bg-[#FFF4F2] p-5 text-sm">
                  <h3 className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest text-[#C8102E]">
                    <FiShoppingBag /> Items in order
                  </h3>
                  <div className="space-y-2">
                    {order.items?.map((it, idx) => (
                      <div key={idx} className="flex items-start justify-between gap-3">
                        <span className="font-medium text-stone-900">
                          {it.name} <span className="text-stone-500">({it.size})</span> &times; {it.quantity}
                        </span>
                        <span className="shrink-0 font-bold text-[#5A0A10]">₹{it.price * it.quantity}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-baseline justify-between border-t-2 border-[#5A0A10] pt-3">
                    <span className="font-bold text-[#5A0A10]">Total amount</span>
                    <span className="font-serif text-2xl font-black text-[#C8102E]">₹{order.total}</span>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <a
                  href={`https://wa.me/${SITE_CONFIG.contact.whatsappRaw}?text=${encodeURIComponent(
                    `Hello Delhi Kolhu Wale, I want an update regarding my order #${order.orderId}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-green-600 px-8 py-4 text-xs font-extrabold uppercase tracking-widest text-white transition hover:bg-green-700 sm:w-auto sm:text-sm"
                >
                  <FaWhatsapp className="text-lg" /> Contact store on WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center">
          <Loader size="lg" label="Loading Tracker..." />
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}