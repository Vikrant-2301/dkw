'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product, ProductVolume, Coupon, CouponUsageRecord } from '@/types';
import {
  FiPackage,
  FiShoppingBag,
  FiDollarSign,
  FiClock,
  FiCheckCircle,
  FiTruck,
  FiXCircle,
  FiSearch,
  FiRefreshCw,
  FiPhone,
  FiMail,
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
  FiSlash,
  FiAlertCircle,
  FiGrid,
  FiList,
  FiImage,
  FiEye,
  FiTag,
  FiUsers,
  FiPercent,
  FiX
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { Loader, SectionLoader } from '@/components/ui/loader';
import { GOOGLE_APPS_SCRIPT_TEMPLATE } from '@/lib/googleSheetTemplate';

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

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'coupons'>('orders');

  // Orders State
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderFilter, setOrderFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  // Google Sheet Webhook Modal State
  const [sheetModalOpen, setSheetModalOpen] = useState(false);
  const [sheetWebhookUrl, setSheetWebhookUrl] = useState('');
  const [sheetSaving, setSheetSaving] = useState(false);
  const [sheetSuccessMsg, setSheetSuccessMsg] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  // Coupons State
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [couponsLoading, setCouponsLoading] = useState(false);
  const [isCreatingCoupon, setIsCreatingCoupon] = useState(false);
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    discountType: 'percentage' as 'percentage' | 'fixed',
    discountValue: 10,
    minOrderValue: 0,
    maxDiscountCap: '',
    expiryDate: '',
    usageLimit: '',
    isActive: true,
  });
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [inspectingCoupon, setInspectingCoupon] = useState<Coupon | null>(null);
  const [couponSubmitting, setCouponSubmitting] = useState(false);

  // Products State
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [productSuccessMsg, setProductSuccessMsg] = useState('');
  const [productFilter, setProductFilter] = useState<'all' | 'in_stock' | 'out_of_stock' | 'partial' | 'bestseller' | 'special_offer'>('all');
  const [productSearch, setProductSearch] = useState('');
  const [productViewMode, setProductViewMode] = useState<'grid' | 'list'>('grid');
  const [quickStockUpdatingId, setQuickStockUpdatingId] = useState<string | null>(null);

  // Check existing session
  useEffect(() => {
    const saved = localStorage.getItem('dkw_admin_auth');
    if (saved === 'true') {
      setIsAuthenticated(true);
    }
    const savedView = localStorage.getItem('dkw_admin_product_view');
    if (savedView === 'list' || savedView === 'grid') {
      setProductViewMode(savedView);
    }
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
        setAuthError(data.error || 'Authentication failed. Please check password.');
      }
    } catch {
      setAuthError('Connection error. Please try again.');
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
    const headers = [
      'Order ID',
      'Date',
      'Customer Name',
      'Phone',
      'Email',
      'Address',
      'City',
      'State',
      'Pincode',
      'Items Summary',
      'Subtotal',
      'Shipping Fee',
      'Total',
      'Status',
      'Notes',
    ];
    const rows = orders.map((o) => [
      `"${o.orderId}"`,
      `"${o.dateFormatted || o.createdAt}"`,
      `"${o.customerName}"`,
      `"${o.phone}"`,
      `"${o.email || ''}"`,
      `"${(o.address || '').replace(/"/g, '""')}"`,
      `"${o.city}"`,
      `"${o.state}"`,
      `"${o.pincode}"`,
      `"${(o.itemsSummary || '').replace(/"/g, '""')}"`,
      o.subtotal,
      o.shippingFee,
      o.total,
      `"${o.status}"`,
      `"${(o.notes || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `DKW_Orders_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Fetch Orders
  const fetchOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const url = new URL('/api/orders', window.location.origin);
      if (orderFilter !== 'all') url.searchParams.set('status', orderFilter);
      if (orderSearch.trim()) url.searchParams.set('search', orderSearch.trim());

      const res = await fetch(url.toString());
      const data = await res.json();
      if (data.success && Array.isArray(data.orders)) {
        setOrders(data.orders);
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setOrdersLoading(false);
    }
  }, [orderFilter, orderSearch]);

  // Fetch Products
  const fetchProducts = useCallback(async () => {
    setProductsLoading(true);
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (data.success && Array.isArray(data.products)) {
        setProducts(data.products);
      }
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  // Fetch Coupons
  const fetchCoupons = useCallback(async () => {
    setCouponsLoading(true);
    try {
      const res = await fetch('/api/coupons');
      const data = await res.json();
      if (data.success && Array.isArray(data.coupons)) {
        setCoupons(data.coupons);
      }
    } catch (err) {
      console.error('Failed to fetch coupons:', err);
    } finally {
      setCouponsLoading(false);
    }
  }, []);

  // Fetch Google Sheet URL
  const fetchSheetUrl = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/sheet-url');
      const data = await res.json();
      if (data.success && data.url) {
        setSheetWebhookUrl(data.url);
      }
    } catch {}
  }, []);

  const handleSaveSheetUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setSheetSaving(true);
    setSheetSuccessMsg('');
    try {
      const res = await fetch('/api/admin/sheet-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: sheetWebhookUrl.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setSheetSuccessMsg('Google Sheet Webhook URL saved successfully!');
        setTimeout(() => setSheetSuccessMsg(''), 3000);
      }
    } catch {
      alert('Failed to save webhook URL.');
    } finally {
      setSheetSaving(false);
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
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
          maxDiscountCap: newCoupon.maxDiscountCap ? Number(newCoupon.maxDiscountCap) : null,
          expiryDate: newCoupon.expiryDate || null,
          usageLimit: newCoupon.usageLimit ? Number(newCoupon.usageLimit) : null,
          isActive: newCoupon.isActive,
        }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setCouponSuccess(data.message || 'Coupon created successfully!');
        setNewCoupon({
          code: '',
          discountType: 'percentage',
          discountValue: 10,
          minOrderValue: 0,
          maxDiscountCap: '',
          expiryDate: '',
          usageLimit: '',
          isActive: true,
        });
        fetchCoupons();
        setTimeout(() => {
          setIsCreatingCoupon(false);
          setCouponSuccess('');
        }, 1200);
      } else {
        setCouponError(data.error || 'Failed to create coupon');
      }
    } catch {
      setCouponError('Network error creating coupon');
    } finally {
      setCouponSubmitting(false);
    }
  };

  const handleToggleCouponActive = async (coupon: Coupon) => {
    try {
      const res = await fetch(`/api/coupons/${coupon.code}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !coupon.isActive }),
      });
      const data = await res.json();
      if (data.success) {
        setCoupons((prev) =>
          prev.map((c) => (c.code === coupon.code ? { ...c, isActive: !c.isActive } : c))
        );
      }
    } catch (err) {
      console.error('Failed to toggle coupon:', err);
    }
  };

  const handleDeleteCoupon = async (code: string) => {
    if (!window.confirm(`Are you sure you want to delete coupon '${code}'?`)) return;
    try {
      const res = await fetch(`/api/coupons/${code}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setCoupons((prev) => prev.filter((c) => c.code !== code));
      }
    } catch (err) {
      console.error('Failed to delete coupon:', err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders();
      fetchProducts();
      fetchCoupons();
      fetchSheetUrl();
    }
  }, [isAuthenticated, fetchOrders, fetchProducts, fetchCoupons, fetchSheetUrl]);

  // Update Order Status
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
        setOrders((prev) =>
          prev.map((ord) =>
            ord.orderId === orderId ? { ...ord, status: newStatus as OrderRecord['status'] } : ord
          )
        );
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Quick toggle product stock (entire product)
  const handleToggleProductStock = async (product: Product, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    const newStock = !Boolean(product.inStock);
    setQuickStockUpdatingId(product.id);

    // Optimistic UI update
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, inStock: newStock } : p))
    );

    try {
      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: product.id,
          action: 'toggle_product_stock',
        }),
      });
      const data = await res.json();
      if (data.success && data.product) {
        setProducts((prev) => prev.map((p) => (p.id === data.product.id ? data.product : p)));
        setProductSuccessMsg(
          `✓ ${product.name} is now marked ${newStock ? 'IN STOCK' : 'OUT OF STOCK'}`
        );
        setTimeout(() => setProductSuccessMsg(''), 3000);
      }
    } catch (err) {
      console.error('Failed to toggle product stock:', err);
      // Revert on error
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, inStock: !newStock } : p))
      );
    } finally {
      setQuickStockUpdatingId(null);
    }
  };

  // Quick toggle volume variant stock
  const handleToggleVolumeStock = async (product: Product, volumeSize: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    const currentVol = product.volumes?.find((v) => v.size === volumeSize);
    const newVolStock = currentVol?.inStock === false ? true : false;
    setQuickStockUpdatingId(`${product.id}-${volumeSize}`);

    // Optimistic UI update
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== product.id) return p;
        return {
          ...p,
          volumes: (p.volumes || []).map((v) =>
            v.size === volumeSize ? { ...v, inStock: newVolStock } : v
          ),
        };
      })
    );

    try {
      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: product.id,
          action: 'toggle_volume_stock',
          volumeSize,
        }),
      });
      const data = await res.json();
      if (data.success && data.product) {
        setProducts((prev) => prev.map((p) => (p.id === data.product.id ? data.product : p)));
        setProductSuccessMsg(
          `✓ ${product.name} (${volumeSize}) is now marked ${newVolStock ? 'IN STOCK' : 'OUT OF STOCK'}`
        );
        setTimeout(() => setProductSuccessMsg(''), 3000);
      }
    } catch (err) {
      console.error('Failed to toggle volume stock:', err);
      fetchProducts();
    } finally {
      setQuickStockUpdatingId(null);
    }
  };

  // Filtered products for admin
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Search
      if (productSearch.trim()) {
        const q = productSearch.toLowerCase().trim();
        const matches =
          p.name.toLowerCase().includes(q) ||
          p.hindiName?.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.volumes || []).some((v) => v.size.toLowerCase().includes(q));
        if (!matches) return false;
      }

      // Filter
      const hasAnyVolumeOut = (p.volumes || []).some((v) => v.inStock === false);
      const isCompletelyOut = p.inStock === false || (p.volumes || []).every((v) => v.inStock === false);

      if (productFilter === 'bestseller') {
        return Boolean(p.bestSeller);
      }
      if (productFilter === 'special_offer') {
        return Boolean(p.isSpecialOffer || p.specialOffer);
      }
      if (productFilter === 'in_stock') {
        return p.inStock !== false && !isCompletelyOut;
      }
      if (productFilter === 'out_of_stock') {
        return isCompletelyOut;
      }
      if (productFilter === 'partial') {
        return p.inStock !== false && hasAnyVolumeOut && !isCompletelyOut;
      }
      return true;
    });
  }, [products, productSearch, productFilter]);

  // Save Edited Product
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    setIsSavingProduct(true);
    setProductSuccessMsg('');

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
          image: editingProduct.image,
          price: Number(editingProduct.price),
          originalPrice: Number(editingProduct.originalPrice),
          inStock: Boolean(editingProduct.inStock),
          bestSeller: Boolean(editingProduct.bestSeller),
          isSpecialOffer: Boolean(editingProduct.isSpecialOffer),
          specialOffer: editingProduct.specialOffer || '',
          specialDiscountPercent: editingProduct.specialDiscountPercent ? Number(editingProduct.specialDiscountPercent) : undefined,
          volumes: editingProduct.volumes,
        }),
      });

      const data = await res.json();
      if (data.success && data.product) {
        setProducts((prev) => prev.map((p) => (p.id === data.product.id ? data.product : p)));
        setProductSuccessMsg(`✓ Saved pricing & stock for ${editingProduct.name}`);
        setTimeout(() => setEditingProduct(null), 1200);
      }
    } catch (err) {
      console.error('Failed to save product:', err);
    } finally {
      setIsSavingProduct(false);
    }
  };

  // Metrics
  const totalRevenue = orders.reduce((acc, ord) => acc + (ord.status !== 'cancelled' ? ord.total : 0), 0);
  const pendingOrdersCount = orders.filter((o) => o.status === 'pending_confirmation').length;
  const confirmedCount = orders.filter((o) => o.status === 'confirmed').length;

  // Unauthenticated screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#FFF9ED] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-xl border border-[#E8D5B5] space-y-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#5A171D] text-[#FFE2A0] flex items-center justify-center mx-auto shadow-md">
            <FiLock className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-serif text-[#5A171D] font-bold">DKW Admin Control</h1>
            <p className="text-xs text-[#765C4A] mt-1">
              Delhi Kolhu Wale &bull; Orders, Inventory &amp; Google Sheet
            </p>
          </div>

          {authError && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="text-left">
              <label className="block text-xs font-semibold text-[#5A171D] uppercase tracking-wider mb-1.5">
                Admin Password
              </label>
              <input
                type="password"
                required
                placeholder="Enter Admin Password (e.g. DKW)"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#D0C8B8] focus:border-[#5A171D] focus:outline-none text-[#321B12] text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 bg-[#5A171D] hover:bg-[#7A2228] text-[#FFE2A0] font-semibold text-sm rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
            >
              {isLoggingIn ? 'Verifying...' : 'Access Dashboard'}
            </button>
          </form>

          <p className="text-[11px] text-[#8A7E6E]">
            Internal management dashboard for Delhi Kolhu Wale orders, stock, and sheet sync.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF9ED] pb-24">
      {/* Top Admin Header */}
      <header className="bg-[#5A171D] text-white sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#F4A51C] text-[#5A171D] flex items-center justify-center font-bold text-sm">
              DKW
            </div>
            <div>
              <h1 className="font-serif font-bold text-base sm:text-lg tracking-wide text-[#FFE2A0]">
                Delhi Kolhu Wale Admin
              </h1>
              <p className="text-[10px] text-[#F4C75F]">
                Orders, Live Inventory &amp; Google Sheet Sync
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => setSheetModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F4A51C] hover:bg-[#e79c17] text-xs font-bold text-[#3E1711] transition-colors cursor-pointer shadow-xs"
            >
              <span>Google Sheet Webhook</span>
            </button>
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors"
            >
              <span>View Website</span>
              <FiExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg border border-white/20 hover:bg-white/10 text-xs font-medium text-white transition-colors cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-2 border-t border-white/10 overflow-x-auto">
          <button
            onClick={() => setActiveTab('orders')}
            className={`py-3 px-4 text-xs font-semibold uppercase tracking-wider border-b-2 whitespace-nowrap transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'orders'
                ? 'border-[#F4A51C] text-[#FFE2A0]'
                : 'border-transparent text-white/70 hover:text-white'
            }`}
          >
            <FiShoppingBag className="w-4 h-4" />
            <span>Orders ({orders.length})</span>
            {pendingOrdersCount > 0 && (
              <span className="bg-[#F4A51C] text-[#3E1711] text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                {pendingOrdersCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`py-3 px-4 text-xs font-semibold uppercase tracking-wider border-b-2 whitespace-nowrap transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'products'
                ? 'border-[#F4A51C] text-[#FFE2A0]'
                : 'border-transparent text-white/70 hover:text-white'
            }`}
          >
            <FiPackage className="w-4 h-4" />
            <span>Product Prices &amp; Stock</span>
          </button>
          <button
            onClick={() => setActiveTab('coupons')}
            className={`py-3 px-4 text-xs font-semibold uppercase tracking-wider border-b-2 whitespace-nowrap transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'coupons'
                ? 'border-[#F4A51C] text-[#FFE2A0]'
                : 'border-transparent text-white/70 hover:text-white'
            }`}
          >
            <FiTag className="w-4 h-4" />
            <span>Coupons &amp; Offers ({coupons.length})</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Metric Cards Banner */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#E8D5B5] shadow-xs">
            <div className="flex items-center justify-between text-[#765C4A] text-xs font-medium">
              <span>Total Orders</span>
              <FiShoppingBag className="w-4 h-4 text-[#5A171D]" />
            </div>
            <p className="text-2xl font-serif font-bold text-[#5A171D] mt-2">{orders.length}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E8D5B5] shadow-xs">
            <div className="flex items-center justify-between text-[#765C4A] text-xs font-medium">
              <span>Pending Calls</span>
              <FiClock className="w-4 h-4 text-[#F4A51C]" />
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <p className="text-2xl font-serif font-bold text-[#F4A51C]">{pendingOrdersCount}</p>
              <span className="text-[11px] text-[#8A7E6E]">need confirmation</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E8D5B5] shadow-xs">
            <div className="flex items-center justify-between text-[#765C4A] text-xs font-medium">
              <span>Confirmed Orders</span>
              <FiCheckCircle className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-serif font-bold text-emerald-700 mt-2">{confirmedCount}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E8D5B5] shadow-xs">
            <div className="flex items-center justify-between text-[#765C4A] text-xs font-medium">
              <span>Total Revenue</span>
              <FiDollarSign className="w-4 h-4 text-[#5A171D]" />
            </div>
            <p className="text-2xl font-serif font-bold text-[#5A171D] mt-2">
              ₹{totalRevenue.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        {/* ======================================================== */}
        {/* TAB 1: ORDERS LIST                                      */}
        {/* ======================================================== */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {/* Search & Filter Toolbar */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E8D5B5] shadow-xs flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <FiSearch className="absolute left-3.5 top-3 text-[#8A7E6E]" />
                <input
                  type="text"
                  placeholder="Search by Order ID, Customer Name, Phone..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#D0C8B8] text-xs sm:text-sm focus:outline-none focus:border-[#5A171D]"
                />
              </div>

              <div className="flex items-center gap-2 overflow-x-auto">
                {[
                  { id: 'all', label: 'All Orders' },
                  { id: 'pending_confirmation', label: 'Pending Call' },
                  { id: 'confirmed', label: 'Confirmed' },
                  { id: 'out_for_delivery', label: 'Out for Delivery' },
                  { id: 'delivered', label: 'Delivered' },
                  { id: 'cancelled', label: 'Cancelled' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setOrderFilter(opt.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      orderFilter === opt.id
                        ? 'bg-[#5A171D] text-white shadow-xs'
                        : 'bg-[#F2EEE5] text-[#5A171D] hover:bg-[#E8D5B5]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}

                <button
                  onClick={fetchOrders}
                  disabled={ordersLoading}
                  className="p-2 rounded-lg bg-[#FAF8F3] border border-[#D0C8B8] hover:bg-white text-[#5A171D] transition-colors cursor-pointer shrink-0"
                  title="Refresh Orders"
                >
                  <FiRefreshCw className={`w-4 h-4 ${ordersLoading ? 'animate-spin text-[#5A171D]' : ''}`} />
                </button>

                <button
                  onClick={handleExportCSV}
                  disabled={orders.length === 0}
                  className="px-3 py-2 rounded-lg bg-[#5A171D] hover:bg-[#7A2228] text-[#FFE2A0] text-xs font-semibold transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 shadow-xs"
                  title="Export orders to CSV"
                >
                  <FiFileText className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline">Export CSV</span>
                </button>
              </div>
            </div>

            {/* Orders Feed */}
            {ordersLoading && orders.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-[#E8D5B5]">
                <SectionLoader label="Loading orders from MongoDB (dkw.orders)..." />
              </div>
            ) : orders.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center text-[#765C4A] border border-[#E8D5B5] space-y-2">
                <FiShoppingBag className="w-10 h-10 mx-auto text-[#C8BFA8]" />
                <h3 className="font-serif text-lg text-[#321B12]">No Orders Found</h3>
                <p className="text-xs">Orders placed through the checkout page will appear here immediately.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const isPending = order.status === 'pending_confirmation';
                  const isConfirmed = order.status === 'confirmed';
                  const isDelivered = order.status === 'delivered';
                  const isCancelled = order.status === 'cancelled';

                  return (
                    <div
                      key={order.orderId}
                      className={`bg-white rounded-2xl p-5 sm:p-6 border transition-all shadow-xs ${
                        isPending
                          ? 'border-[#F4A51C]/60 bg-[#FFFDF7]'
                          : isConfirmed
                          ? 'border-emerald-300'
                          : 'border-[#E8D5B5]'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E8D5B5] pb-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <span className="font-mono font-bold text-sm sm:text-base text-[#5A171D] bg-[#FFF0DC] px-2.5 py-0.5 rounded-md border border-[#E8D5B5]">
                              {order.orderId}
                            </span>
                            <span className="text-xs text-[#8A7E6E]">
                              {order.dateFormatted || new Date(order.createdAt).toLocaleString('en-IN')}
                            </span>
                            {order.googleSheetSynced && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                <FiCheck className="w-3 h-3" /> Google Sheet Synced
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-xs pt-0.5">
                            <span className="font-semibold text-[#321B12] text-sm">{order.customerName}</span>
                            <span className="text-[#8A7E6E]">&bull;</span>
                            <span className="text-[#5A171D] uppercase tracking-wider font-semibold text-[11px]">
                              {order.paymentMethod}
                            </span>
                          </div>
                        </div>

                        {/* Customer Quick Contact Actions */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <a
                            href={`tel:${order.phone}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5A171D] hover:bg-[#7A2228] text-[#FFE2A0] text-xs font-semibold shadow-xs transition-colors"
                          >
                            <FiPhone className="w-3.5 h-3.5" />
                            <span>Call: {order.phone}</span>
                          </a>

                          <a
                            href={`https://wa.me/91${order.phone.replace(/[^0-9]/g, '').slice(-10)}?text=${encodeURIComponent(
                              `Hello ${order.customerName}, calling from Delhi Kolhu Wale regarding your order #${order.orderId} (₹${order.total}).`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1ebf5b] text-white text-xs font-semibold shadow-xs transition-colors"
                          >
                            <FaWhatsapp className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>

                          {/* Status Dropdown */}
                          <div className="relative">
                            <select
                              value={order.status}
                              disabled={updatingOrderId === order.orderId}
                              onChange={(e) => handleUpdateStatus(order.orderId, e.target.value)}
                              className={`text-xs font-semibold px-3 py-1.5 rounded-lg border cursor-pointer focus:outline-none ${
                                isPending
                                  ? 'bg-[#FDF4D8] text-[#8C6500] border-[#E8D080]'
                                  : isConfirmed
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                  : isDelivered
                                  ? 'bg-blue-50 text-blue-800 border-blue-300'
                                  : isCancelled
                                  ? 'bg-red-50 text-red-800 border-red-300'
                                  : 'bg-stone-100 text-stone-800 border-stone-300'
                              }`}
                            >
                              <option value="pending_confirmation">⏳ Pending Call Confirmation</option>
                              <option value="confirmed">✅ Confirmed (Called Customer)</option>
                              <option value="out_for_delivery">🚚 Out for Delivery</option>
                              <option value="delivered">📦 Delivered</option>
                              <option value="cancelled">❌ Cancelled</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Items & Address Details */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 text-xs">
                        {/* Ordered Items */}
                        <div className="lg:col-span-7 space-y-2">
                          <p className="font-semibold text-[#765C4A] uppercase tracking-wider text-[11px]">
                            Items Ordered ({order.items.length})
                          </p>
                          <div className="space-y-1.5 bg-[#FAF8F3] p-3 rounded-xl border border-[#E8D5B5]">
                            {order.items.map((it, idx) => (
                              <div key={idx} className="flex justify-between items-center text-[#321B12]">
                                <div>
                                  <span className="font-semibold">{it.name}</span>
                                  <span className="text-[#765C4A] ml-2">({it.size}) &times; {it.quantity}</span>
                                </div>
                                <span className="font-bold text-[#5A171D]">₹{it.price * it.quantity}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Customer Delivery Address & Total */}
                        <div className="lg:col-span-5 space-y-2">
                          <p className="font-semibold text-[#765C4A] uppercase tracking-wider text-[11px]">
                            Delivery Destination
                          </p>
                          <div className="bg-[#FAF8F3] p-3 rounded-xl border border-[#E8D5B5] space-y-1 text-[#4A2916]">
                            <p className="font-medium text-[#321B12]">{order.address}</p>
                            <p>{order.city}, {order.state} - {order.pincode}</p>
                            {order.email && <p className="text-[#8A7E6E]">Email: {order.email}</p>}
                            {order.notes && (
                              <p className="text-[#F4A51C] font-medium pt-1">
                                Note: &ldquo;{order.notes}&rdquo;
                              </p>
                            )}
                            <div className="pt-2 mt-2 border-t border-[#E8D5B5] flex justify-between font-bold text-sm text-[#5A171D]">
                              <span>Grand Total:</span>
                              <span className="font-serif text-base">₹{order.total}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: PRODUCTS, STOCK & QUANTITY CONTROL                */}
        {/* ======================================================== */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E8D5B5] shadow-xs space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-[#F4A51C] uppercase tracking-wider bg-[#FFF0DC] px-2.5 py-0.5 rounded-full border border-[#E8D5B5]">
                      Inventory &amp; Pricing Management
                    </span>
                    <span className="text-[11px] text-[#765C4A]">
                      {products.length} Products Cataloged
                    </span>
                  </div>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#5A171D] mt-1">
                    Product &amp; Quantity Stock Inventory
                  </h2>
                  <p className="text-xs text-[#765C4A] mt-0.5">
                    Toggle stock on/off per product or per volume variant (e.g. 500ml out of stock, 1L in stock).
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <div className="flex items-center bg-[#FAF8F3] p-1 rounded-xl border border-[#D0C8B8]">
                    <button
                      type="button"
                      onClick={() => {
                        setProductViewMode('grid');
                        localStorage.setItem('dkw_admin_product_view', 'grid');
                      }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        productViewMode === 'grid'
                          ? 'bg-[#5A171D] text-[#FFE2A0] shadow-xs'
                          : 'text-[#765C4A] hover:text-[#5A171D]'
                      }`}
                    >
                      <FiGrid className="w-3.5 h-3.5" />
                      <span>Cards</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProductViewMode('list');
                        localStorage.setItem('dkw_admin_product_view', 'list');
                      }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        productViewMode === 'list'
                          ? 'bg-[#5A171D] text-[#FFE2A0] shadow-xs'
                          : 'text-[#765C4A] hover:text-[#5A171D]'
                      }`}
                    >
                      <FiList className="w-3.5 h-3.5" />
                      <span>List View</span>
                    </button>
                  </div>

                  <button
                    onClick={fetchProducts}
                    disabled={productsLoading}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF8F3] border border-[#D0C8B8] hover:bg-white text-xs font-semibold text-[#5A171D] cursor-pointer"
                  >
                    <FiRefreshCw className={`w-3.5 h-3.5 ${productsLoading ? 'animate-spin' : ''}`} />
                    <span className="hidden sm:inline">Refresh</span>
                  </button>
                </div>
              </div>

              {/* Search + Filter Chips */}
              <div className="pt-3 border-t border-[#E8D5B5] flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                <div className="relative flex-1 max-w-md">
                  <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A7E6E]" />
                  <input
                    type="text"
                    placeholder="Search by name, category, or size..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#D0C8B8] text-xs font-medium focus:border-[#5A171D] focus:outline-none bg-[#FAF8F3]"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {[
                    { id: 'all', label: 'All Products' },
                    { id: 'in_stock', label: 'In Stock' },
                    { id: 'out_of_stock', label: 'Out of Stock' },
                    { id: 'bestseller', label: 'Most Selling' },
                    { id: 'special_offer', label: 'Special Offers' },
                  ].map((chip) => (
                    <button
                      key={chip.id}
                      onClick={() => setProductFilter(chip.id as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        productFilter === chip.id
                          ? 'bg-[#5A171D] text-white shadow-xs'
                          : 'bg-[#F2EEE5] text-[#5A171D] hover:bg-[#E8D5B5]'
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>

              {productSuccessMsg && (
                <div className="p-3 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200">
                  {productSuccessMsg}
                </div>
              )}
            </div>

            {/* Products List View or Grid View */}
            {productsLoading && products.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-[#E8D5B5]">
                <SectionLoader label="Loading products from database..." />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((p) => {
                  const isCompletelyOut = p.inStock === false;

                  return (
                    <div
                      key={p.id}
                      className={`bg-white rounded-2xl p-5 border shadow-xs space-y-4 flex flex-col justify-between ${
                        isCompletelyOut ? 'border-red-200 bg-red-50/20' : 'border-[#E8D5B5]'
                      }`}
                    >
                      <div>
                        <div className="flex gap-3 items-start">
                          <div className="w-16 h-20 relative bg-[#FFF9ED] rounded-xl border border-[#E8D5B5] p-1 flex-shrink-0 flex items-center justify-center">
                            <Image
                              src={p.image}
                              alt={p.name}
                              width={55}
                              height={70}
                              className="object-contain max-h-full"
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[10px] font-bold text-[#F4A51C] uppercase bg-[#FFF0DC] px-2 py-0.5 rounded-md border border-[#E8D5B5]">
                                {p.category}
                              </span>
                              {p.bestSeller && (
                                <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
                                  Bestseller
                                </span>
                              )}
                            </div>
                            <h3 className="font-bold text-sm text-[#321B12] mt-1 truncate">
                              {p.name}
                            </h3>
                            <p className="text-xs text-[#765C4A] truncate">{p.hindiName}</p>
                            <p className="text-xs font-extrabold text-[#5A171D] mt-1">
                              Starts at ₹{p.price}
                            </p>
                          </div>
                        </div>

                        {/* Volume Sizes Stock Chips */}
                        <div className="mt-4 pt-3 border-t border-[#E8D5B5] space-y-1.5">
                          <p className="text-[11px] font-semibold text-[#765C4A]">Quantity Variants Stock:</p>
                          <div className="flex flex-wrap gap-1.5">
                            {(p.volumes || []).map((v) => {
                              const inStock = v.inStock !== false;
                              return (
                                <button
                                  key={v.size}
                                  type="button"
                                  onClick={(e) => handleToggleVolumeStock(p, v.size, e)}
                                  className={`px-2.5 py-1 text-[11px] rounded-lg font-bold border cursor-pointer transition-all ${
                                    inStock
                                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                                      : 'bg-red-50 text-red-700 border-red-300 hover:bg-red-100 line-through'
                                  }`}
                                  title={`Click to mark ${v.size} ${inStock ? 'Out of Stock' : 'In Stock'}`}
                                >
                                  {v.size} &bull; ₹{v.price} ({inStock ? 'In Stock' : 'Out'})
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Card Actions */}
                      <div className="pt-3 border-t border-[#E8D5B5] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={(e) => handleToggleProductStock(p, e)}
                          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            p.inStock !== false
                              ? 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200'
                              : 'bg-red-100 text-red-900 hover:bg-red-200'
                          }`}
                        >
                          {p.inStock !== false ? '✓ Entire Product Active' : '✕ Product Out of Stock'}
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingProduct(p)}
                          className="p-2 rounded-xl border border-[#D0C8B8] hover:bg-[#FAF8F3] text-[#5A171D] transition-colors"
                          title="Edit Product Pricing & Details"
                        >
                          <FiEdit className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: COUPONS & DISCOUNTS                               */}
        {/* ======================================================== */}
        {activeTab === 'coupons' && (
          <div className="space-y-6">
            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E8D5B5] shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#5A171D]">
                  Coupons &amp; Promotional Discounts
                </h2>
                <p className="text-xs text-[#765C4A] mt-0.5">
                  Create discount codes (e.g. DKW10, FESTIVE50) with usage limits and minimum order conditions.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsCreatingCoupon(true)}
                className="px-4 py-2.5 bg-[#5A171D] hover:bg-[#7A2228] text-[#FFE2A0] font-bold text-xs rounded-xl shadow transition-all cursor-pointer flex items-center gap-2"
              >
                <FiPlus className="w-4 h-4" />
                <span>Create New Coupon</span>
              </button>
            </div>

            {/* Coupons List */}
            {couponsLoading && coupons.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-[#E8D5B5]">
                <SectionLoader label="Loading active coupons..." />
              </div>
            ) : coupons.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center text-[#765C4A] border border-[#E8D5B5] space-y-2">
                <FiTag className="w-10 h-10 mx-auto text-[#C8BFA8]" />
                <h3 className="font-serif text-lg text-[#321B12]">No Coupons Found</h3>
                <p className="text-xs">Click &ldquo;Create New Coupon&rdquo; to launch your first promotional discount.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {coupons.map((c) => (
                  <div
                    key={c.code}
                    className="bg-white rounded-2xl p-5 border border-[#E8D5B5] shadow-xs space-y-4 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="font-mono text-lg font-black text-[#5A171D] tracking-wider bg-[#FFF0DC] px-3 py-1 rounded-lg border border-[#E8D5B5]">
                          {c.code}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            c.isActive
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-stone-100 text-stone-500'
                          }`}
                        >
                          {c.isActive ? 'ACTIVE' : 'INACTIVE'}
                        </span>
                      </div>

                      <div className="mt-3 space-y-1.5 text-xs text-[#321B12]">
                        <p className="font-bold text-sm text-emerald-700">
                          {c.discountType === 'percentage'
                            ? `${c.discountValue}% OFF`
                            : `Flat ₹${c.discountValue} OFF`}
                        </p>
                        {c.minOrderValue > 0 && (
                          <p className="text-[#765C4A]">Min Order: ₹{c.minOrderValue}</p>
                        )}
                        {c.maxDiscountCap && (
                          <p className="text-[#765C4A]">Max Cap: ₹{c.maxDiscountCap}</p>
                        )}
                        <p className="text-[#765C4A]">Total Times Used: <strong>{c.usageCount || 0}</strong></p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E8D5B5] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleCouponActive(c)}
                        className="text-xs font-bold text-[#5A171D] hover:underline"
                      >
                        {c.isActive ? 'Deactivate' : 'Activate'}
                      </button>

                      {c.usedBy && c.usedBy.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setInspectingCoupon(c)}
                          className="text-xs font-semibold text-[#F4A51C] hover:underline"
                        >
                          Usage History ({c.usedBy.length})
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteCoupon(c.code)}
                        className="text-red-700 hover:text-red-900 p-1.5"
                        title="Delete Coupon"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* ======================================================== */}
      {/* MODAL 1: GOOGLE SHEET WEBHOOK SYNC CONFIG                */}
      {/* ======================================================== */}
      {sheetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#E8D5B5] pb-4">
              <div>
                <h3 className="font-serif text-xl font-bold text-[#5A171D]">
                  Google Sheet Auto-Sync Setup
                </h3>
                <p className="text-xs text-[#765C4A]">
                  Every new order placed on Delhi Kolhu Wale will automatically append to your private Google Sheet!
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSheetModalOpen(false)}
                className="p-2 text-stone-400 hover:text-stone-700 rounded-full"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSheetUrl} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#321B12] mb-1">
                  Google Apps Script Webhook URL
                </label>
                <input
                  type="url"
                  placeholder="https://script.google.com/macros/s/AKfycbx.../exec"
                  value={sheetWebhookUrl}
                  onChange={(e) => setSheetWebhookUrl(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs font-mono rounded-xl border border-[#D0C8B8] focus:border-[#5A171D] focus:outline-none bg-[#FAF8F3]"
                />
              </div>

              {sheetSuccessMsg && (
                <p className="text-xs font-bold text-emerald-700">{sheetSuccessMsg}</p>
              )}

              <button
                type="submit"
                disabled={sheetSaving}
                className="px-6 py-2.5 bg-[#5A171D] hover:bg-[#7A2228] text-[#FFE2A0] text-xs font-bold rounded-xl shadow cursor-pointer"
              >
                {sheetSaving ? 'Saving...' : 'Save Webhook URL'}
              </button>
            </form>

            {/* Step-by-step Apps Script guide */}
            <div className="bg-[#FFF9ED] p-5 rounded-2xl border border-[#E8D5B5] space-y-3 text-xs text-[#321B12]">
              <div className="flex justify-between items-center">
                <span className="font-bold text-[#5A171D]">Google Apps Script Code</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_TEMPLATE);
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 2000);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#5A171D] text-[#FFE2A0] font-bold rounded-lg text-xs cursor-pointer"
                >
                  {copiedCode ? <FiCheck /> : <FiCopy />}
                  <span>{copiedCode ? 'Copied!' : 'Copy Script Code'}</span>
                </button>
              </div>
              <ol className="list-decimal pl-4 space-y-1 text-[#765C4A]">
                <li>Create a blank Google Sheet in your Google Drive.</li>
                <li>Go to <strong>Extensions &rarr; Apps Script</strong>.</li>
                <li>Delete everything and paste the code above.</li>
                <li>Click <strong>Deploy &rarr; New deployment</strong>, select <strong>Web app</strong>.</li>
                <li>Set <em>Execute as:</em> <strong>Me</strong> and <em>Who has access:</em> <strong>Anyone</strong>.</li>
                <li>Click <strong>Deploy</strong>, copy the Web App URL, and paste it into the field above!</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: CREATE COUPON MODAL                             */}
      {/* ======================================================== */}
      {isCreatingCoupon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6">
            <div className="flex justify-between items-center border-b border-[#E8D5B5] pb-4">
              <h3 className="font-serif text-xl font-bold text-[#5A171D]">
                Create New Coupon
              </h3>
              <button
                type="button"
                onClick={() => setIsCreatingCoupon(false)}
                className="p-2 text-stone-400 hover:text-stone-700"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            {couponError && (
              <p className="text-xs font-semibold text-red-700 bg-red-50 p-3 rounded-xl border border-red-200">
                {couponError}
              </p>
            )}

            {couponSuccess && (
              <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                {couponSuccess}
              </p>
            )}

            <form onSubmit={handleCreateCoupon} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#321B12] mb-1">Coupon Code *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DKW20"
                  value={newCoupon.code}
                  onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                  className="w-full px-4 py-2.5 text-xs uppercase font-mono rounded-xl border border-[#D0C8B8] focus:border-[#5A171D] focus:outline-none bg-[#FAF8F3]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#321B12] mb-1">Discount Type</label>
                  <select
                    value={newCoupon.discountType}
                    onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#D0C8B8] bg-[#FAF8F3]"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Flat Amount (₹)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#321B12] mb-1">Discount Value *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newCoupon.discountValue}
                    onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) })}
                    className="w-full px-4 py-2 text-xs rounded-xl border border-[#D0C8B8] bg-[#FAF8F3]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#321B12] mb-1">Min Order Value (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={newCoupon.minOrderValue}
                    onChange={(e) => setNewCoupon({ ...newCoupon, minOrderValue: Number(e.target.value) })}
                    className="w-full px-4 py-2 text-xs rounded-xl border border-[#D0C8B8] bg-[#FAF8F3]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#321B12] mb-1">Max Cap (₹, Optional)</label>
                  <input
                    type="number"
                    placeholder="e.g. 200"
                    value={newCoupon.maxDiscountCap}
                    onChange={(e) => setNewCoupon({ ...newCoupon, maxDiscountCap: e.target.value })}
                    className="w-full px-4 py-2 text-xs rounded-xl border border-[#D0C8B8] bg-[#FAF8F3]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={couponSubmitting}
                className="w-full py-3 bg-[#5A171D] hover:bg-[#7A2228] text-[#FFE2A0] text-xs font-bold rounded-xl shadow cursor-pointer"
              >
                {couponSubmitting ? 'Creating...' : 'Create Coupon'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 3: EDIT PRODUCT MODAL                              */}
      {/* ======================================================== */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#E8D5B5] pb-4">
              <div>
                <h3 className="font-serif text-xl font-bold text-[#5A171D]">
                  Edit Product: {editingProduct.name}
                </h3>
                <p className="text-xs text-[#765C4A]">ID: {editingProduct.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-2 text-stone-400 hover:text-stone-700"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#321B12] mb-1">Base Price (₹)</label>
                  <input
                    type="number"
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#D0C8B8] bg-[#FAF8F3]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#321B12] mb-1">Original / MRP (₹)</label>
                  <input
                    type="number"
                    value={editingProduct.originalPrice}
                    onChange={(e) => setEditingProduct({ ...editingProduct, originalPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#D0C8B8] bg-[#FAF8F3]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#321B12] mb-1">Product Image URL</label>
                <input
                  type="text"
                  value={editingProduct.image}
                  onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#D0C8B8] bg-[#FAF8F3]"
                />
              </div>

              {/* Volume Variants */}
              <div className="space-y-2 border-t border-[#E8D5B5] pt-4">
                <label className="block text-xs font-bold text-[#5A171D]">Quantity Sizes &amp; Prices</label>
                {(editingProduct.volumes || []).map((vol, idx) => (
                  <div key={idx} className="flex gap-2 items-center text-xs">
                    <input
                      type="text"
                      value={vol.size}
                      onChange={(e) => {
                        const vols = [...editingProduct.volumes];
                        vols[idx].size = e.target.value;
                        setEditingProduct({ ...editingProduct, volumes: vols });
                      }}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-[#D0C8B8] bg-[#FAF8F3]"
                    />
                    <input
                      type="number"
                      value={vol.price}
                      onChange={(e) => {
                        const vols = [...editingProduct.volumes];
                        vols[idx].price = Number(e.target.value);
                        setEditingProduct({ ...editingProduct, volumes: vols });
                      }}
                      className="w-24 px-3 py-1.5 rounded-lg border border-[#D0C8B8] bg-[#FAF8F3]"
                    />
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#E8D5B5]">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 border border-[#D0C8B8] rounded-xl text-xs font-bold text-[#5A171D]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingProduct}
                  className="px-6 py-2 bg-[#5A171D] hover:bg-[#7A2228] text-[#FFE2A0] rounded-xl text-xs font-bold shadow"
                >
                  {isSavingProduct ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 4: COUPON USAGE HISTORY MODAL                      */}
      {/* ======================================================== */}
      {inspectingCoupon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#E8D5B5] pb-3">
              <h3 className="font-serif text-lg font-bold text-[#5A171D]">
                Coupon Usage: {inspectingCoupon.code}
              </h3>
              <button
                type="button"
                onClick={() => setInspectingCoupon(null)}
                className="p-1.5 text-stone-400 hover:text-stone-700"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              {(inspectingCoupon.usedBy || []).map((u, idx) => (
                <div key={idx} className="p-3 bg-[#FFF9ED] rounded-xl border border-[#E8D5B5] flex justify-between items-center">
                  <div>
                    <p className="font-bold text-[#321B12]">{u.customerName} ({u.phone})</p>
                    <p className="text-[11px] text-[#765C4A]">Order: #{u.orderId}</p>
                  </div>
                  <span className="font-bold text-emerald-700">-₹{u.discountAmount}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
