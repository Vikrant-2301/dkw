'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  FiSearch,
  FiCheckCircle,
  FiTruck,
  FiPackage,
  FiClock,
  FiPhone,
  FiArrowRight,
  FiAlertCircle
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

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 space-y-10">
      <div className="text-center space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#F4A51C]">
          Live Order Tracking
        </p>
        <h1 className="text-3xl sm:text-5xl font-serif text-[#321B12] font-normal">
          Track Your DKW Order
        </h1>
        <p className="text-sm text-[#765C4A] max-w-md mx-auto">
          Enter your unique Order ID (e.g. DKW-20261122-123456) to check the live status of your order.
        </p>
      </div>

      {/* Search Input Box */}
      <form onSubmit={handleTrack} className="max-w-xl mx-auto">
        <div className="flex flex-col sm:flex-row gap-2 bg-[#FAF8F3] p-2 rounded-2xl border border-[#D0C8B8] shadow-sm">
          <div className="relative flex-1">
            <FiSearch className="absolute left-4 top-3.5 text-[#8A7E6E]" />
            <input
              type="text"
              required
              placeholder="e.g. DKW-20261122-918234"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-transparent text-sm font-mono uppercase tracking-wider text-[#321B12] focus:outline-none placeholder:normal-case placeholder:font-sans placeholder:tracking-normal"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-[#5A171D] hover:bg-[#7A2228] text-[#FFE2A0] font-semibold text-xs sm:text-sm rounded-xl transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader size={16} tone="light" />
                <span>Searching...</span>
              </span>
            ) : (
              <span>Track Status</span>
            )}
            <FiArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>

      {/* Not Found Box */}
      {notFound && (
        <div className="max-w-xl mx-auto bg-amber-50 border border-amber-200 p-5 rounded-2xl text-center space-y-2 animate-fadeIn">
          <FiAlertCircle className="w-6 h-6 text-amber-600 mx-auto" />
          <p className="text-sm font-semibold text-amber-900">Order Not Found</p>
          <p className="text-xs text-amber-700">
            We couldn&apos;t find an order with ID &ldquo;{searchId}&rdquo;. Please verify the order number or contact Delhi Kolhu Wale customer support.
          </p>
          <a
            href={`https://wa.me/${SITE_CONFIG.contact.whatsappRaw}?text=${encodeURIComponent(
              `Hello DKW, I want to check the status of my order ${searchId}`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A171D] underline underline-offset-4 pt-1"
          >
            <FaWhatsapp className="text-emerald-600" />
            <span>Ask Customer Care on WhatsApp</span>
          </a>
        </div>
      )}

      {/* Order Details & Timeline */}
      {order && (
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#E8D5B5] shadow-lg space-y-8 animate-fadeIn">
          {/* Header Info */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-[#E8D5B5]">
            <div>
              <span className="text-xs font-bold text-[#F4A51C] uppercase tracking-wider">
                Order Verified &bull; {order.dateFormatted || new Date(order.createdAt).toLocaleDateString('en-IN')}
              </span>
              <h2 className="text-2xl font-serif text-[#321B12] mt-0.5 font-bold">
                Order #{order.orderId}
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider bg-[#FFF0DC] text-[#5A171D] border border-[#E8D5B5]">
              {order.status === 'pending_confirmation' && '🟡 Order Received / Call Pending'}
              {order.status === 'confirmed' && '🟢 Order Confirmed &amp; Packing'}
              {order.status === 'out_for_delivery' && '🚚 Out for Delivery'}
              {order.status === 'delivered' && '✅ Delivered'}
              {order.status === 'cancelled' && '❌ Cancelled'}
            </div>
          </div>

          {/* 4-Step Progress Bar */}
          {order.status !== 'cancelled' ? (
            <div className="py-4">
              <div className="grid grid-cols-4 gap-2 text-center">
                {/* Step 1 */}
                <div className="space-y-2">
                  <div
                    className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center font-bold text-sm ${
                      currentStep >= 1
                        ? 'bg-[#5A171D] text-[#FFE2A0] shadow'
                        : 'bg-stone-100 text-stone-400'
                    }`}
                  >
                    <FiClock className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-[#321B12]">Received</p>
                  <p className="text-[10px] text-[#765C4A] hidden sm:block">Order Placed</p>
                </div>

                {/* Step 2 */}
                <div className="space-y-2">
                  <div
                    className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center font-bold text-sm ${
                      currentStep >= 2
                        ? 'bg-[#5A171D] text-[#FFE2A0] shadow'
                        : 'bg-stone-100 text-stone-400'
                    }`}
                  >
                    <FiPackage className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-[#321B12]">Confirmed</p>
                  <p className="text-[10px] text-[#765C4A] hidden sm:block">Packed Fresh</p>
                </div>

                {/* Step 3 */}
                <div className="space-y-2">
                  <div
                    className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center font-bold text-sm ${
                      currentStep >= 3
                        ? 'bg-[#5A171D] text-[#FFE2A0] shadow'
                        : 'bg-stone-100 text-stone-400'
                    }`}
                  >
                    <FiTruck className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-[#321B12]">On The Way</p>
                  <p className="text-[10px] text-[#765C4A] hidden sm:block">Dispatched</p>
                </div>

                {/* Step 4 */}
                <div className="space-y-2">
                  <div
                    className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center font-bold text-sm ${
                      currentStep >= 4
                        ? 'bg-emerald-700 text-white shadow'
                        : 'bg-stone-100 text-stone-400'
                    }`}
                  >
                    <FiCheckCircle className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-[#321B12]">Delivered</p>
                  <p className="text-[10px] text-[#765C4A] hidden sm:block">At Doorstep</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-center text-xs text-red-700">
              This order has been marked as cancelled. Please contact customer care for assistance.
            </div>
          )}

          {/* Delivery & Items Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#E8D5B5]">
            <div className="bg-[#FFF9ED] p-5 rounded-2xl border border-[#E8D5B5] space-y-3 text-xs">
              <h3 className="font-bold text-[#5A171D] uppercase tracking-wider">Delivery To</h3>
              <p className="font-semibold text-[#321B12] text-sm">{order.customerName}</p>
              <p className="text-[#765C4A]">{order.address}, {order.city}, {order.state} - {order.pincode}</p>
              <p className="text-[#765C4A]">Phone: {order.phone}</p>
              {order.paymentMethod && (
                <p className="pt-2 text-[11px] font-semibold text-[#5A171D]">
                  Payment: {order.paymentMethod}
                </p>
              )}
            </div>

            <div className="bg-[#FFF9ED] p-5 rounded-2xl border border-[#E8D5B5] space-y-3 text-xs">
              <h3 className="font-bold text-[#5A171D] uppercase tracking-wider">Items in Order</h3>
              <div className="space-y-2">
                {order.items?.map((it, idx) => (
                  <div key={idx} className="flex justify-between items-center">
                    <span className="font-medium text-[#321B12]">
                      {it.name} <span className="text-[#765C4A]">({it.size})</span> &times; {it.quantity}
                    </span>
                    <span className="font-bold text-[#5A171D]">₹{it.price * it.quantity}</span>
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-[#E8D5B5] flex justify-between items-center text-sm font-bold text-[#321B12]">
                <span>Total Amount:</span>
                <span className="text-[#5A171D]">₹{order.total}</span>
              </div>
            </div>
          </div>

          {/* Direct Support Button */}
          <div className="pt-4 text-center">
            <a
              href={`https://wa.me/${SITE_CONFIG.contact.whatsappRaw}?text=${encodeURIComponent(
                `Hello Delhi Kolhu Wale, I want an update regarding my order #${order.orderId}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow transition-all"
            >
              <FaWhatsapp className="text-base" />
              <span>Contact Store on WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center"><Loader size="lg" label="Loading Tracker..." /></div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
