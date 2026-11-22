'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import confetti from 'canvas-confetti';
import {
  FiCheckCircle,
  FiTruck,
  FiShoppingBag,
  FiArrowRight,
  FiPrinter,
  FiHome,
  FiPhone,
  FiShield,
  FiClock,
  FiTag,
  FiX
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
  items: Array<{
    id: string;
    name: string;
    size: string;
    quantity: number;
    price: number;
    image?: string;
  }>;
}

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
    removeCoupon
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

  // If order was placed, show the success confirmation receipt!
  if (completedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-8 animate-fadeIn">
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-[#E8D5B5] shadow-2xl text-center space-y-6">
          <div className="w-20 h-20 mx-auto rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shadow-inner">
            <FiCheckCircle className="w-12 h-12" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-black uppercase tracking-widest text-[#5A171D] bg-[#FFF0DC] px-3.5 py-1 rounded-full border border-[#E8D5B5]">
              Order Confirmed &amp; Queued For Delivery
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif text-[#321B12] font-normal">
              शुद्धता पर विश्वास के लिए धन्यवाद!
            </h1>
            <p className="text-sm sm:text-base text-[#765C4A] max-w-lg mx-auto">
              Your order <strong>#{completedOrder.orderId}</strong> has been received by our Delhi Kolhu Wale store. We will contact you shortly to confirm and dispatch your fresh bottles.
            </p>
          </div>

          {/* Receipt Summary Card */}
          <div className="bg-[#FFF9ED] rounded-2xl p-6 border border-[#E8D5B5] text-left space-y-4 text-xs sm:text-sm">
            <div className="flex justify-between border-b border-[#E8D5B5] pb-3">
              <span className="text-[#765C4A] font-semibold">Order ID:</span>
              <span className="font-extrabold text-[#5A171D] font-mono text-base">{completedOrder.orderId}</span>
            </div>
            <div className="flex justify-between border-b border-[#E8D5B5] pb-3">
              <span className="text-[#765C4A] font-semibold">Order Date &amp; Time:</span>
              <span className="font-semibold text-[#321B12]">{completedOrder.orderDate}</span>
            </div>
            <div className="flex justify-between border-b border-[#E8D5B5] pb-3">
              <span className="text-[#765C4A] font-semibold">Customer Details:</span>
              <span className="font-semibold text-[#321B12] text-right">
                {completedOrder.name} &bull; {completedOrder.phone}
              </span>
            </div>
            <div className="flex justify-between border-b border-[#E8D5B5] pb-3">
              <span className="text-[#765C4A] font-semibold">Delivery Address:</span>
              <span className="font-semibold text-[#321B12] text-right max-w-xs">
                {completedOrder.address}, {completedOrder.city}, {completedOrder.state} - {completedOrder.pincode}
              </span>
            </div>

            {/* Items Breakdown */}
            <div className="border-b border-[#E8D5B5] pb-3 space-y-2">
              <p className="text-[#765C4A] font-semibold text-xs uppercase tracking-wider">Ordered Products:</p>
              {completedOrder.items.map((it, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs">
                  <span className="font-medium text-[#321B12]">
                    {it.name} <span className="text-[#765C4A]">({it.size})</span> &times; {it.quantity}
                  </span>
                  <span className="font-semibold text-[#5A171D]">₹{it.price * it.quantity}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between border-b border-[#E8D5B5] pb-3">
              <span className="text-[#765C4A] font-semibold">Payment Method:</span>
              <span className="font-bold text-[#5A171D] uppercase">
                {completedOrder.paymentMethod}
              </span>
            </div>

            <div className="space-y-1.5 pt-1 text-xs">
              <div className="flex justify-between text-[#765C4A]">
                <span>Subtotal:</span>
                <span>₹{completedOrder.subtotal}</span>
              </div>
              {completedOrder.discount > 0 && (
                <div className="flex justify-between text-emerald-800 font-semibold">
                  <span>Discount:</span>
                  <span>-₹{completedOrder.discount}</span>
                </div>
              )}
              <div className="flex justify-between text-[#765C4A]">
                <span>Shipping:</span>
                <span>{completedOrder.shippingFee === 0 ? 'FREE' : `₹${completedOrder.shippingFee}`}</span>
              </div>
              <div className="flex justify-between pt-2 text-base font-extrabold text-[#5A171D] border-t border-[#E8D5B5]">
                <span>Total Amount Payable:</span>
                <span>₹{completedOrder.total}</span>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <a
              href={`https://wa.me/${SITE_CONFIG.contact.whatsappRaw}?text=${encodeURIComponent(
                `Hello Delhi Kolhu Wale, I placed order #${completedOrder.orderId} for ₹${completedOrder.total}. Please share confirmation update.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow flex items-center justify-center gap-2 transition-all"
            >
              <FaWhatsapp className="text-lg" />
              <span>WhatsApp Store Support</span>
            </a>

            <Link
              href={`/track?id=${completedOrder.orderId}`}
              className="py-3 px-6 rounded-xl bg-[#5A171D] hover:bg-[#7A2228] text-[#FFE2A0] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow"
            >
              <FiTruck />
              <span>Track Live Order</span>
            </Link>

            <button
              onClick={() => window.print()}
              className="py-3 px-5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all border border-stone-300"
            >
              <FiPrinter />
              <span>Print</span>
            </button>
          </div>

          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-bold text-[#5A171D] hover:underline pt-2"
            >
              <FiHome />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // If cart is empty
  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-full bg-[#FFF0DC] text-[#5A171D] flex items-center justify-center">
          <FiShoppingBag className="w-10 h-10" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-serif text-[#321B12]">
          Your Cart is Empty
        </h1>
        <p className="text-sm text-[#765C4A]">
          Explore our range of cold-pressed oils and pure Vedic bilona desi ghee to place an order.
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#5A171D] text-[#FFE2A0] font-bold text-sm rounded-xl shadow hover:bg-[#7A2228] transition-all"
        >
          <span>Browse Pure Products</span>
          <FiArrowRight />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-[#F4A51C]">
          Delhi Kolhu Wale Checkout
        </span>
        <h1 className="text-2xl sm:text-4xl font-serif text-[#321B12] mt-1">
          Complete Your Order
        </h1>
        <p className="text-xs sm:text-sm text-[#765C4A] mt-1">
          Fresh live cold-pressed oils &amp; Vedic ghee delivered to your doorstep. Pay on delivery or via UPI.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form: Delivery Information */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#E8D5B5] shadow-xs space-y-6">
          <div className="flex items-center gap-2.5 text-[#5A171D] border-b border-[#E8D5B5] pb-4">
            <FiTruck className="w-5 h-5 text-[#F4A51C]" />
            <h2 className="text-lg font-bold text-[#321B12]">Delivery Address &amp; Contact</h2>
          </div>

          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm p-4 rounded-xl">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handlePlaceOrder} id="checkout-form" className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#321B12] mb-1">
                  Full Name <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Kumar"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#D0C8B8] focus:outline-none focus:border-[#5A171D] bg-[#FAF8F3]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#321B12] mb-1">
                  Mobile Number <span className="text-red-600">*</span>
                </label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="10-digit mobile number"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/[^0-9]/g, '') })}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#D0C8B8] focus:outline-none focus:border-[#5A171D] bg-[#FAF8F3]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#321B12] mb-1">
                Email Address <span className="text-[#8A7E6E] font-normal">(Optional, for invoice)</span>
              </label>
              <input
                type="email"
                placeholder="you@gmail.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#D0C8B8] focus:outline-none focus:border-[#5A171D] bg-[#FAF8F3]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#321B12] mb-1">
                House / Flat / Street Address <span className="text-red-600">*</span>
              </label>
              <textarea
                required
                rows={3}
                placeholder="House / Flat No., Street, Landmark"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#D0C8B8] focus:outline-none focus:border-[#5A171D] bg-[#FAF8F3]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#321B12] mb-1">
                  City <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#D0C8B8] focus:outline-none focus:border-[#5A171D] bg-[#FAF8F3]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#321B12] mb-1">
                  State <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#D0C8B8] focus:outline-none focus:border-[#5A171D] bg-[#FAF8F3]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#321B12] mb-1">
                  Pincode <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="e.g. 110051"
                  value={formData.pincode}
                  onChange={(e) => setFormData({ ...formData, pincode: e.target.value.replace(/[^0-9]/g, '') })}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#D0C8B8] focus:outline-none focus:border-[#5A171D] bg-[#FAF8F3]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#321B12] mb-1">
                Order Notes / Special Instructions <span className="text-[#8A7E6E] font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Deliver after 5 PM, or please call before reaching"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#D0C8B8] focus:outline-none focus:border-[#5A171D] bg-[#FAF8F3]"
              />
            </div>

            {/* Payment Mode Selection */}
            <div className="pt-4 border-t border-[#E8D5B5] space-y-3">
              <label className="block text-xs font-bold text-[#321B12] uppercase tracking-wider">
                Payment Method
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                    formData.paymentMethod === 'Cash / Pay on Delivery'
                      ? 'border-[#5A171D] bg-[#FFF0DC] text-[#5A171D]'
                      : 'border-[#D0C8B8] bg-[#FAF8F3] text-[#321B12]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Cash / Pay on Delivery"
                    checked={formData.paymentMethod === 'Cash / Pay on Delivery'}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="mt-1"
                  />
                  <div>
                    <span className="block font-bold text-xs sm:text-sm">Cash on Delivery (COD)</span>
                    <span className="text-[11px] text-[#765C4A]">Pay with Cash or QR Code at your doorstep</span>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                    formData.paymentMethod === 'UPI / Online on Confirmation'
                      ? 'border-[#5A171D] bg-[#FFF0DC] text-[#5A171D]'
                      : 'border-[#D0C8B8] bg-[#FAF8F3] text-[#321B12]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="UPI / Online on Confirmation"
                    checked={formData.paymentMethod === 'UPI / Online on Confirmation'}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="mt-1"
                  />
                  <div>
                    <span className="block font-bold text-xs sm:text-sm">UPI / QR Code</span>
                    <span className="text-[11px] text-[#765C4A]">Pay via GPay, PhonePe, Paytm on call confirmation</span>
                  </div>
                </label>
              </div>
            </div>
          </form>
        </div>

        {/* Right Column: Order Summary & Coupon */}
        <div className="lg:col-span-5 space-y-6">
          {/* Cart Items Summary Box */}
          <div className="bg-white rounded-3xl p-6 border border-[#E8D5B5] shadow-xs space-y-4">
            <h2 className="text-base font-bold text-[#321B12] border-b border-[#E8D5B5] pb-3 flex justify-between items-center">
              <span>Order Summary ({cart.length} items)</span>
              <Link href="/shop" className="text-xs text-[#5A171D] hover:underline font-normal">
                Edit Cart
              </Link>
            </h2>

            {/* Items List */}
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {cart.map((item, idx) => (
                <div key={idx} className="flex gap-3 items-center text-xs">
                  <div className="w-12 h-14 relative bg-[#FFF9ED] rounded-lg border border-[#E8D5B5] flex-shrink-0 overflow-hidden flex items-center justify-center p-1">
                    <Image
                      src={item.product.image}
                      alt={item.product.name}
                      width={40}
                      height={50}
                      className="object-contain max-h-full"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#321B12] truncate">{item.product.name}</p>
                    <p className="text-[11px] text-[#765C4A]">{item.selectedVolume.size} &times; {item.quantity}</p>
                  </div>
                  <span className="font-extrabold text-[#5A171D]">
                    ₹{item.selectedVolume.price * item.quantity}
                  </span>
                </div>
              ))}
            </div>

            {/* Coupon Code Section */}
            <div className="border-t border-[#E8D5B5] pt-4">
              <label className="block text-xs font-bold text-[#321B12] mb-2 flex items-center gap-1.5">
                <FiTag className="text-[#F4A51C]" />
                <span>Apply Coupon Code</span>
              </label>

              {couponCode ? (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-emerald-800">{couponCode}</span>
                    <span className="text-emerald-700 font-semibold">(Applied)</span>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-stone-500 hover:text-red-700 p-1"
                    title="Remove coupon"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Try DKW10 or PURE10"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="flex-1 px-3 py-2 text-xs uppercase font-mono rounded-xl border border-[#D0C8B8] focus:outline-none focus:border-[#5A171D] bg-[#FAF8F3]"
                    />
                    <button
                      type="button"
                      disabled={couponLoading || !couponInput.trim()}
                      onClick={handleApplyCoupon}
                      className="px-4 py-2 bg-[#5A171D] hover:bg-[#7A2228] text-[#FFE2A0] text-xs font-bold rounded-xl transition-all cursor-pointer disabled:opacity-50"
                    >
                      {couponLoading ? '...' : 'Apply'}
                    </button>
                  </div>
                  {couponFeedback.message && (
                    <p
                      className={`text-[11px] font-semibold ${
                        couponFeedback.success ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {couponFeedback.message}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Price Calculations */}
            <div className="border-t border-[#E8D5B5] pt-3 space-y-2 text-xs">
              <div className="flex justify-between text-[#765C4A]">
                <span>Items Subtotal:</span>
                <span>₹{subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Coupon Discount:</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between text-[#765C4A]">
                <span>Home Delivery Fee:</span>
                <span>
                  {shippingFee === 0 ? (
                    <span className="text-emerald-700 font-bold">FREE</span>
                  ) : (
                    `₹${shippingFee}`
                  )}
                </span>
              </div>
              {shippingFee > 0 && (
                <p className="text-[10px] text-[#8A7E6E]">
                  Add ₹{799 - subtotal} more for FREE Home Delivery!
                </p>
              )}
              <div className="flex justify-between pt-2 text-base font-black text-[#5A171D] border-t border-[#E8D5B5]">
                <span>Total Amount:</span>
                <span>₹{total}</span>
              </div>
            </div>

            {/* Place Order CTA */}
            <button
              type="submit"
              form="checkout-form"
              disabled={isSubmitting}
              className="w-full py-4 px-6 bg-gradient-to-r from-[#5A171D] to-[#7A2228] hover:from-[#7A2228] hover:to-[#5A171D] text-[#FFE2A0] font-extrabold text-sm rounded-2xl shadow-lg hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <Loader size={18} tone="light" />
                  <span>Placing Order...</span>
                </span>
              ) : (
                <>
                  <span>CONFIRM &amp; PLACE ORDER &bull; ₹{total}</span>
                  <FiArrowRight className="text-base" />
                </>
              )}
            </button>

            <div className="text-center pt-2 space-y-1">
              <p className="text-[11px] text-[#765C4A] flex items-center justify-center gap-1.5">
                <FiShield className="text-emerald-700" />
                <span>100% Purity Guarantee &bull; Pay After Delivery Call</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
