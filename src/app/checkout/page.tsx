'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import confetti from 'canvas-confetti';
import {
  FiCheckCircle,
  FiTruck,
  FiShoppingBag,
  FiArrowRight,
  FiPrinter,
  FiHome,
  FiShield,
  FiTag,
  FiX,
  FiLock,
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { SITE_CONFIG } from '@/config/site';
import { Loader } from '@/components/ui/loader';

interface FinalOrderSnapshot {
  orderId: string;
  orderDate: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  notes?: string;
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  paymentMethod: string;
  emailSent?: boolean;
  items: Array<{
    id: string;
    name: string;
    size: string;
    quantity: number;
    price: number;
    image?: string;
  }>;
}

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

export default function CheckoutPage() {
  const {
    cart,
    subtotal,
    discount,
    shippingFee,
    total,
    clearCart,
    couponCode,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: 'Delhi',
    state: 'Delhi',
    pincode: '110051',
    paymentMethod: 'Cash / Pay on Delivery',
    notes: '',
  });

  const [couponInput, setCouponInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponFeedback, setCouponFeedback] = useState<{ success?: boolean; message?: string }>({});

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [completedOrder, setCompletedOrder] = useState<FinalOrderSnapshot | null>(null);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    setCouponFeedback({});
    const res = await applyCoupon(couponInput.trim());
    setCouponFeedback({ success: res.success, message: res.message });
    setCouponLoading(false);
    if (res.success) setCouponInput('');
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || isSubmitting) return;

    // Validate phone number
    const cleanPhone = formData.phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 10) {
      setErrorMessage('Please enter a valid 10-digit mobile number so customer care can call you.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    const itemsPayload = cart.map((item) => ({
      id: item.product.id,
      name: item.product.name,
      size: item.selectedVolume.size,
      quantity: item.quantity,
      price: item.selectedVolume.price,
      image: item.product.image,
    }));

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: formData.name.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          address: formData.address.trim(),
          city: formData.city.trim(),
          state: formData.state.trim(),
          pincode: formData.pincode.trim(),
          items: itemsPayload,
          subtotal,
          discount,
          shippingFee,
          total,
          couponCode: couponCode || '',
          paymentMethod: formData.paymentMethod,
          notes: formData.notes.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to place order. Please check details and try again.');
      }

      setCompletedOrder({
        orderId: data.orderId,
        orderDate: data.date,
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        emailSent: Boolean(data.emailStatus?.customerSent),
        address: formData.address.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        pincode: formData.pincode.trim(),
        notes: formData.notes.trim(),
        subtotal,
        shippingFee,
        discount,
        total,
        paymentMethod: formData.paymentMethod,
        items: itemsPayload,
      });

      try {
        confetti({
          particleCount: 110,
          spread: 75,
          origin: { y: 0.6 },
        });
      } catch {}

      clearCart();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ───────── SUCCESS / RECEIPT ───────── */
  if (completedOrder) {
    return (
      <>
        {/* Formal Print-Only Order Receipt */}
        <div className="hidden print:block bg-white text-black p-6 max-w-2xl mx-auto font-sans">
          <div className="border-b-2 border-stone-900 pb-4 mb-5 flex items-start justify-between gap-4">
            <div>
              <h1 className="font-serif text-2xl font-black tracking-wide text-stone-900">DELHI KOLHU WALE (DKW)</h1>
              <p className="text-xs font-semibold text-stone-700 mt-0.5">{SITE_CONFIG.hindiTagline}</p>
              <p className="text-xs text-stone-600 mt-1">{SITE_CONFIG.address.full}</p>
              <p className="text-xs text-stone-600">Phone: {SITE_CONFIG.contact.phone} · Email: {SITE_CONFIG.contact.email}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[11px] font-bold uppercase tracking-widest text-stone-500">Order Receipt</p>
              <p className="font-mono text-lg font-black text-stone-900">#{completedOrder.orderId}</p>
              <p className="text-xs text-stone-600 mt-0.5">{completedOrder.orderDate}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border-b border-stone-300 pb-4 mb-4 text-xs">
            <div>
              <p className="font-bold uppercase tracking-wider text-stone-500 mb-1">Billed &amp; Delivered To</p>
              <p className="font-bold text-stone-900 text-sm">{completedOrder.name}</p>
              <p className="text-stone-700">Phone: {completedOrder.phone}</p>
              {completedOrder.email && <p className="text-stone-700">Email: {completedOrder.email}</p>}
              <p className="text-stone-700 mt-1">
                {completedOrder.address}, {completedOrder.city}, {completedOrder.state} - {completedOrder.pincode}
              </p>
            </div>
            <div className="text-right">
              <p className="font-bold uppercase tracking-wider text-stone-500 mb-1">Payment Method</p>
              <p className="font-bold text-stone-900 uppercase">{completedOrder.paymentMethod}</p>
              {completedOrder.notes && (
                <p className="text-stone-600 mt-2">
                  <span className="font-semibold">Note:</span> {completedOrder.notes}
                </p>
              )}
            </div>
          </div>

          <table className="w-full border-collapse text-xs mb-4">
            <thead>
              <tr className="border-b-2 border-stone-800 text-left uppercase tracking-wider text-stone-600">
                <th className="py-2">Item</th>
                <th className="py-2 text-center">Size</th>
                <th className="py-2 text-center">Qty</th>
                <th className="py-2 text-right">Rate</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {completedOrder.items.map((it, idx) => (
                <tr key={idx} className="border-b border-stone-200">
                  <td className="py-2 font-semibold text-stone-900">{it.name}</td>
                  <td className="py-2 text-center text-stone-700">{it.size}</td>
                  <td className="py-2 text-center text-stone-700">{it.quantity}</td>
                  <td className="py-2 text-right text-stone-700">₹{it.price}</td>
                  <td className="py-2 text-right font-bold text-stone-900">₹{it.price * it.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="ml-auto w-64 space-y-1.5 text-xs">
            <div className="flex justify-between text-stone-700">
              <span>Subtotal</span>
              <span>₹{completedOrder.subtotal}</span>
            </div>
            {completedOrder.discount > 0 && (
              <div className="flex justify-between text-stone-700">
                <span>Discount</span>
                <span>-₹{completedOrder.discount}</span>
              </div>
            )}
            <div className="flex justify-between text-stone-700">
              <span>Shipping</span>
              <span>{completedOrder.shippingFee === 0 ? 'FREE' : `₹${completedOrder.shippingFee}`}</span>
            </div>
            <div className="flex justify-between border-t-2 border-stone-900 pt-2 text-base font-black text-stone-900">
              <span>Total Payable</span>
              <span>₹{completedOrder.total}</span>
            </div>
          </div>

          <div className="mt-8 border-t border-dashed border-stone-300 pt-4 text-center text-[11px] text-stone-600">
            <p className="font-bold text-stone-800">Thank you for choosing Delhi Kolhu Wale — 100% Pure Cold-Pressed Oils &amp; Bilona Ghee</p>
            <p className="mt-0.5">Questions? Call {SITE_CONFIG.contact.phone} or email {SITE_CONFIG.contact.email}</p>
          </div>
        </div>

        {/* Screen Confirmation View */}
        <div className="no-print overflow-x-hidden bg-[#FFF4F2] px-3 py-6 sm:px-6 sm:py-14 animate-fadeIn">
        <div className="mx-auto w-full max-w-3xl overflow-hidden rounded-2xl border-2 border-[#5A0A10] bg-white shadow-[4px_4px_0_#FFC72C] sm:rounded-[2rem] sm:shadow-[8px_8px_0_#FFC72C]">
          <div className="bg-[radial-gradient(ellipse_at_top,#9b1420_0%,#5a0a10_70%)] px-4 py-7 text-center text-white sm:px-10 sm:py-10">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#FFC72C] text-[#5A0A10] sm:h-16 sm:w-16">
              <FiCheckCircle className="h-8 w-8 sm:h-9 sm:w-9" />
            </span>
            <div className="mt-4 flex justify-center">
              <Eyebrow dark>Order confirmed · queued for delivery</Eyebrow>
            </div>
            <h1 className="mt-3 font-serif text-xl font-black leading-tight sm:text-3xl md:text-4xl">
              शुद्धता पर विश्वास के लिए धन्यवाद!
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-xs leading-relaxed text-white/80 sm:text-sm">
              Your order <strong className="text-[#FFC72C]">#{completedOrder.orderId}</strong> has been
              received by our Delhi Kolhu Wale store. We will contact you shortly to confirm and dispatch
              your fresh bottles.
            </p>
            {completedOrder.email && (
              <p className="mx-auto mt-3 inline-block max-w-full break-all rounded-2xl bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold text-[#FFC72C] sm:rounded-full sm:px-4 sm:text-xs">
                {completedOrder.emailSent
                  ? `Confirmation email sent to ${completedOrder.email}`
                  : `Order recorded for ${completedOrder.email}`}
              </p>
            )}
          </div>

          <div className="space-y-5 p-4 text-sm sm:p-8">
            {/* receipt */}
            <div className="space-y-3 rounded-2xl bg-[#FFF4F2] p-4 sm:rounded-3xl sm:p-5">
              {[
                ['Order ID', <span key="id" className="font-mono text-base font-extrabold text-[#C8102E]">{completedOrder.orderId}</span>],
                ['Date & time', completedOrder.orderDate],
                ['Customer', `${completedOrder.name} • ${completedOrder.phone}`],
                [
                  'Delivery address',
                  `${completedOrder.address}, ${completedOrder.city}, ${completedOrder.state} - ${completedOrder.pincode}`,
                ],
                ['Payment', <span key="pm" className="font-bold uppercase text-[#5A0A10]">{completedOrder.paymentMethod}</span>],
              ].map(([k, v], i) => (
                <div
                  key={i}
                  className="flex flex-col gap-0.5 border-b border-dashed border-stone-300 pb-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6"
                >
                  <span className="shrink-0 text-[10px] font-bold uppercase tracking-widest text-stone-500 sm:text-[11px]">{k}</span>
                  <span className="min-w-0 break-words text-xs font-semibold text-stone-900 sm:max-w-md sm:text-right sm:text-sm">{v}</span>
                </div>
              ))}

              <div className="space-y-2 border-b border-dashed border-stone-300 pb-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-stone-500 sm:text-[11px]">Ordered products</p>
                {completedOrder.items.map((it, idx) => (
                  <div key={idx} className="flex items-start justify-between gap-3 text-xs sm:text-sm">
                    <span className="min-w-0 break-words font-medium text-stone-900">
                      {it.name} <span className="text-stone-500">({it.size})</span> &times; {it.quantity}
                    </span>
                    <span className="shrink-0 font-bold text-[#5A0A10]">₹{it.price * it.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 text-xs sm:text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span>₹{completedOrder.subtotal}</span>
                </div>
                {completedOrder.discount > 0 && (
                  <div className="flex justify-between font-semibold text-green-700">
                    <span>Discount</span>
                    <span>-₹{completedOrder.discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-stone-600">
                  <span>Shipping</span>
                  <span>{completedOrder.shippingFee === 0 ? 'FREE' : `₹${completedOrder.shippingFee}`}</span>
                </div>
                <div className="flex items-baseline justify-between border-t-2 border-[#5A0A10] pt-3">
                  <span className="font-bold text-[#5A0A10]">Total payable</span>
                  <span className="font-serif text-2xl font-black text-[#C8102E] sm:text-3xl">₹{completedOrder.total}</span>
                </div>
              </div>
            </div>

            {/* actions */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:flex md:flex-row">
              <a
                href={`https://wa.me/${SITE_CONFIG.contact.whatsappRaw}?text=${encodeURIComponent(
                  `Hello Delhi Kolhu Wale, I placed order #${completedOrder.orderId} for ₹${completedOrder.total}. Please share confirmation update.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-green-600 px-5 py-3.5 text-xs font-extrabold uppercase tracking-widest text-white transition hover:bg-green-700 sm:col-span-2 md:flex-1"
              >
                <FaWhatsapp className="text-lg shrink-0" /> WhatsApp support
              </a>
              <Link
                href={`/track?id=${completedOrder.orderId}`}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C8102E] px-5 py-3.5 text-xs font-extrabold uppercase tracking-widest text-white transition hover:bg-[#5A0A10]"
              >
                <FiTruck className="shrink-0" /> Track order
              </Link>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#5A0A10] px-5 py-3.5 text-xs font-bold uppercase tracking-widest text-[#5A0A10] transition hover:bg-[#5A0A10] hover:text-white cursor-pointer"
              >
                <FiPrinter className="shrink-0" /> Print
              </button>
            </div>

            <div className="text-center">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-xs font-bold text-[#C8102E] underline underline-offset-4 hover:text-[#5A0A10]"
              >
                <FiHome /> Back to home
              </Link>
            </div>
          </div>
        </div>
      </div>
      </>
    );
  }

  /* ───────── EMPTY CART ───────── */
  if (cart.length === 0) {
    return (
      <div className="bg-[#FFF4F2] px-4 py-20 sm:py-28">
        <div className="mx-auto max-w-xl rounded-[2rem] border-2 border-[#5A0A10] bg-white p-8 text-center shadow-[8px_8px_0_#FFC72C] sm:p-12">
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#C8102E] text-white">
            <FiShoppingBag className="h-9 w-9" />
          </span>
          <h1 className="mt-6 font-serif text-3xl font-black text-[#5A0A10]">
            Your cart is <span className="italic text-[#C8102E]">empty.</span>
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm text-stone-600">
            Explore our cold-pressed oils and pure Vedic bilona desi ghee to place an order.
          </p>
          <Link
            href="/shop"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#C8102E] px-8 py-4 text-xs font-extrabold uppercase tracking-widest text-white transition hover:bg-[#5A0A10]"
          >
            Browse pure products <FiArrowRight />
          </Link>
        </div>
      </div>
    );
  }

  /* ───────── CHECKOUT ───────── */
  return (
    <div className="bg-[#FFF4F2] overflow-x-hidden">
      {/* banner */}
      <section className="relative overflow-hidden text-white bg-[radial-gradient(ellipse_at_top,#9b1420_0%,#5a0a10_55%,#350408_100%)]">
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-20 sm:pb-24">
          <Eyebrow dark>Delhi Kolhu Wale · checkout</Eyebrow>
          <h1 className="mt-3 font-serif font-black leading-[1.05] tracking-tight text-[clamp(2rem,6vw,3.75rem)]">
            Complete your <span className="italic text-[#FFC72C]">order.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm sm:text-base text-white/80">
            Fresh cold-pressed oils &amp; Vedic ghee delivered to your doorstep. Pay on delivery or via UPI.
          </p>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-10 max-w-6xl px-3 pb-14 sm:px-6 sm:pb-20 lg:px-8">
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left: form */}
          <div className="rounded-[2rem] border-b-[6px] border-[#FFC72C] bg-white p-5 shadow-2xl sm:p-8 lg:col-span-7">
            <div className="flex items-center gap-3 border-b border-stone-200 pb-4">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#C8102E] text-white">
                <FiTruck />
              </span>
              <h2 className="font-serif text-xl font-black text-[#5A0A10] sm:text-2xl">
                Delivery address &amp; contact
              </h2>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700 sm:text-sm"
              >
                {errorMessage}
              </div>
            )}

            <form onSubmit={handlePlaceOrder} id="checkout-form" className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="co-name" className={labelCls}>
                    Full name <span className="text-[#C8102E]">*</span>
                  </label>
                  <input
                    id="co-name"
                    type="text"
                    required
                    placeholder="e.g. John"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="co-phone" className={labelCls}>
                    Mobile number <span className="text-[#C8102E]">*</span>
                  </label>
                  <input
                    id="co-phone"
                    type="tel"
                    inputMode="numeric"
                    required
                    maxLength={10}
                    placeholder="e.g. 9876543210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/[^0-9]/g, '') })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="co-email" className={labelCls}>
                  Email <span className="text-[#C8102E]">*</span>{' '}
                  <span className="font-medium normal-case tracking-normal text-stone-400">(for order confirmation &amp; receipt)</span>
                </label>
                <input
                  id="co-email"
                  type="email"
                  required
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div>
                <label htmlFor="co-address" className={labelCls}>
                  House / flat / street address <span className="text-[#C8102E]">*</span>
                </label>
                <textarea
                  id="co-address"
                  required
                  rows={3}
                  placeholder="e.g. House No. 12, Street 4, Near Landmark"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className={`${inputCls} resize-y`}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="co-city" className={labelCls}>
                    City <span className="text-[#C8102E]">*</span>
                  </label>
                  <input
                    id="co-city"
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="co-state" className={labelCls}>
                    State <span className="text-[#C8102E]">*</span>
                  </label>
                  <input
                    id="co-state"
                    type="text"
                    required
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="co-pin" className={labelCls}>
                    Pincode <span className="text-[#C8102E]">*</span>
                  </label>
                  <input
                    id="co-pin"
                    type="text"
                    inputMode="numeric"
                    required
                    maxLength={6}
                    placeholder="e.g. 110051"
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value.replace(/[^0-9]/g, '') })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="co-notes" className={labelCls}>
                  Order notes <span className="font-medium normal-case tracking-normal text-stone-400">(optional)</span>
                </label>
                <input
                  id="co-notes"
                  type="text"
                  placeholder="e.g. Deliver after 5 PM, or please call before reaching"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className={inputCls}
                />
              </div>

              {/* Payment */}
              <fieldset className="space-y-3 border-t border-stone-200 pt-5">
                <legend className="mb-1 text-[11px] font-bold uppercase tracking-widest text-stone-500">
                  Payment method
                </legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      v: 'Cash / Pay on Delivery',
                      t: 'Cash on Delivery',
                      d: 'Pay with cash or QR code at your doorstep',
                    },
                    {
                      v: 'UPI / Online on Confirmation',
                      t: 'UPI / QR Code',
                      d: 'Pay via GPay, PhonePe or Paytm on call confirmation',
                    },
                  ].map((opt) => {
                    const active = formData.paymentMethod === opt.v;
                    return (
                      <label
                        key={opt.v}
                        className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition ${
                          active
                            ? 'border-[#C8102E] bg-[#FFF4F2]'
                            : 'border-stone-200 bg-white hover:border-[#C8102E]/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={opt.v}
                          checked={active}
                          onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                          className="mt-1 h-4 w-4 accent-[#C8102E]"
                        />
                        <span>
                          <span className="block text-sm font-extrabold text-[#5A0A10]">{opt.t}</span>
                          <span className="mt-0.5 block text-xs text-stone-500">{opt.d}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </form>
          </div>

          {/* Right: summary */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
            <div className="rounded-[2rem] bg-[#5A0A10] p-5 text-white shadow-2xl sm:p-7">
              <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-4">
                <h2 className="font-serif text-xl font-black sm:text-2xl">
                  Order summary <span className="text-sm font-bold text-[#FFC72C]">({cart.length})</span>
                </h2>
                <Link href="/shop" className="text-xs font-bold text-[#FFC72C] underline underline-offset-4 hover:text-white">
                  Edit cart
                </Link>
              </div>

              {/* items */}
              <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
                {cart.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="relative flex h-14 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#FFF4F2] p-1">
                      <Image
                        src={item.product.image}
                        alt={item.product.name}
                        width={40}
                        height={50}
                        className="max-h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{item.product.name}</p>
                      <p className="text-xs text-white/60">
                        {item.selectedVolume.size} &times; {item.quantity}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-extrabold text-[#FFC72C]">
                      ₹{item.selectedVolume.price * item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              {/* coupon */}
              <div className="mt-5 border-t border-white/15 pt-5">
                <p className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#FFC72C]">
                  <FiTag /> Coupon code
                </p>

                {couponCode ? (
                  <div className="flex items-center justify-between rounded-2xl bg-[#FFC72C] px-4 py-2.5 text-xs text-[#5A0A10]">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-extrabold">{couponCode}</span>
                      <span className="font-bold">applied</span>
                    </div>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="grid h-7 w-7 place-items-center rounded-full hover:bg-[#5A0A10]/10 cursor-pointer"
                      title="Remove coupon"
                      aria-label="Remove coupon"
                    >
                      <FiX className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Enter coupon code"
                        aria-label="Coupon code"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        className="min-w-0 flex-1 rounded-full border-2 border-white/20 bg-white/10 px-4 py-2.5 font-mono text-xs uppercase text-white outline-none placeholder:text-white/40 focus:border-[#FFC72C]"
                      />
                      <button
                        type="button"
                        disabled={couponLoading || !couponInput.trim()}
                        onClick={handleApplyCoupon}
                        className="shrink-0 rounded-full bg-[#FFC72C] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#5A0A10] transition hover:bg-white disabled:opacity-50 cursor-pointer"
                      >
                        {couponLoading ? '...' : 'Apply'}
                      </button>
                    </div>
                    {couponFeedback.message && (
                      <p
                        className={`text-xs font-semibold ${
                          couponFeedback.success ? 'text-green-300' : 'text-red-300'
                        }`}
                      >
                        {couponFeedback.message}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* totals */}
              <div className="mt-5 space-y-2 border-t border-white/15 pt-4 text-sm">
                <div className="flex justify-between text-white/70">
                  <span>Items subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between font-bold text-green-300">
                    <span>Coupon discount</span>
                    <span>-₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-white/70">
                  <span>Home delivery</span>
                  <span>
                    {shippingFee === 0 ? <span className="font-bold text-green-300">FREE</span> : `₹${shippingFee}`}
                  </span>
                </div>
                {shippingFee > 0 && (
                  <p className="text-xs text-[#FFC72C]">Add ₹{799 - subtotal} more for FREE home delivery!</p>
                )}
                <div className="flex items-baseline justify-between border-t border-white/15 pt-3">
                  <span className="font-bold">Total</span>
                  <span className="font-serif text-3xl font-black text-[#FFC72C]">₹{total}</span>
                </div>
              </div>

              {/* CTA */}
              <button
                type="submit"
                form="checkout-form"
                disabled={isSubmitting}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FFC72C] px-6 py-4 text-xs font-extrabold uppercase tracking-widest text-[#5A0A10] shadow-lg transition hover:bg-white disabled:opacity-60 cursor-pointer sm:text-sm"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <Loader size={18} tone="light" />
                    <span>Placing order...</span>
                  </span>
                ) : (
                  <>
                    <FiLock />
                    <span>Place order · ₹{total}</span>
                    <FiArrowRight />
                  </>
                )}
              </button>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-white/70">
                <FiShield className="shrink-0 text-[#FFC72C]" />
                <span>100% purity guarantee · Pay after delivery call</span>
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}