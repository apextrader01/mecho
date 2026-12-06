'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useAuth } from '../context/AuthContext';
import { apiRequest, hasAuthToken, promptLogin } from '../lib/api';
import { parseProductSpecs } from '../lib/productSpecs';

const ProductDetailModal = dynamic(() => import('./ProductDetailModal'), { ssr: false });
import {
  ShoppingBag,
  CalendarDays,
  Plus,
  Minus,
  CheckCircle2,
  Clock,
  Sparkles,
  Droplet,
  Milk,
  ArrowRight,
  ShieldCheck,
  Pause,
  Play
} from 'lucide-react';

interface CommerceSectionProps {
  initialSubTab?: 'catalog' | 'subscriptions';
  triggerSubModal?: boolean;
}

export default function CommerceSection({ initialSubTab, triggerSubModal }: CommerceSectionProps) {
  const { user, t, userCoords, lang } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState<'catalog' | 'subscriptions'>(initialSubTab || 'subscriptions');
  const [products, setProducts] = useState<any[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [budgetFilter, setBudgetFilter] = useState<number | null>(null);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // New Subscription Modal State
  const [showSubModal, setShowSubModal] = useState(false);
  const [subProductId, setSubProductId] = useState('');
  const [frequency, setFrequency] = useState('DAILY');
  const [timeSlot, setTimeSlot] = useState('06:00 AM - 08:00 AM');
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialSubTab) {
      setActiveSubTab(initialSubTab);
    }
    if (triggerSubModal) {
      setShowSubModal(true);
    }
  }, [initialSubTab, triggerSubModal]);

  const loadCommerceData = async () => {
    try {
      const lat = userCoords?.lat || 12.9716;
      const lng = userCoords?.lng || 77.5946;
      const cityParam = userCoords?.city ? `&city=${encodeURIComponent(userCoords.city)}` : '';
      const prodsRes = await apiRequest(`/commerce/products?lat=${lat}&lng=${lng}${cityParam}`);
      if (prodsRes.success) {
        setProducts(prodsRes.products || []);
        if (prodsRes.products?.length > 0 && !subProductId) {
          setSubProductId(prodsRes.products[0].id);
        }
      }

      const token = typeof window !== 'undefined' ? localStorage.getItem('shortedge_token') : null;
      if (token) {
        try {
          const subsRes = await apiRequest('/commerce/subscriptions/my');
          if (subsRes.success) setSubscriptions(subsRes.subscriptions || []);
        } catch (subErr) {
          console.warn('Subscriptions load skipped:', subErr);
        }
      } else {
        setSubscriptions([]);
      }
    } catch (err) {
      console.error('Error fetching commerce data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCommerceData();
  }, [user?.id, userCoords?.lat, userCoords?.lng, userCoords?.city]);

  const addToCart = (prodId: string) => {
    const prod = products.find((p) => p.id === prodId);
    const maxLimit = prod?.maxOrderQty && prod.maxOrderQty > 0 ? Number(prod.maxOrderQty) : null;
    setCart(prev => {
      const nextQty = (prev[prodId] || 0) + 1;
      if (maxLimit !== null && nextQty > maxLimit) {
        alert(`Maximum order limit for "${prod.name}" is ${maxLimit} per order.`);
        return prev;
      }
      return { ...prev, [prodId]: nextQty };
    });
  };

  const removeFromCart = (prodId: string) => {
    setCart(prev => {
      const updated = { ...prev };
      if (updated[prodId] > 1) {
        updated[prodId] -= 1;
      } else {
        delete updated[prodId];
      }
      return updated;
    });
  };

  const [commerceToast, setCommerceToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const showToast = (type: 'success' | 'error', text: string) => {
    setCommerceToast({ type, text });
    setTimeout(() => setCommerceToast(null), 4000);
  };

  const handleCheckout = async () => {
    if (!hasAuthToken()) {
      showToast('error', 'Please sign in with your mobile number to place your order.');
      promptLogin('Please sign in to complete your Kirana order.');
      return;
    }
    const items = Object.entries(cart).map(([prodId, qty]) => {
      const prod = products.find(p => p.id === prodId)!;
      return {
        productId: prod.id,
        name: prod.name,
        price: prod.price,
        qty,
        total: prod.price * qty
      };
    });

    if (items.length === 0) return;

    try {
      const vendorId = products.find(p => p.id === items[0].productId)?.vendorId;
      const res = await apiRequest('/commerce/orders', {
        method: 'POST',
        body: JSON.stringify({
          vendorId,
          items,
          deliveryAddress: userCoords.address,
          deliveryLat: userCoords.lat,
          deliveryLng: userCoords.lng,
          paymentMode: 'UPI'
        })
      });

      if (res.success) {
        showToast('success', `Order placed! Delivery OTP: ${res.order.deliveryOtp}`);
        setCart({});
      }
    } catch (err: any) {
      showToast('error', err.message || 'Checkout failed');
    }
  };

  const handleCreateSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasAuthToken()) {
      showToast('error', 'Please sign in with your mobile number to start a daily subscription.');
      promptLogin('Please sign in to activate your daily subscription.');
      return;
    }
    setSubmitting(true);

    try {
      const chosenProd = products.find(p => p.id === subProductId);
      if (!chosenProd) return;

      const res = await apiRequest('/commerce/subscriptions', {
        method: 'POST',
        body: JSON.stringify({
          vendorId: chosenProd.vendorId,
          productId: chosenProd.id,
          frequency,
          timeSlot,
          quantityPerDelivery: quantity,
          deliveryAddress: userCoords.address,
          deliveryLat: userCoords.lat,
          deliveryLng: userCoords.lng
        })
      });

      if (res.success) {
        showToast('success', 'Daily delivery subscription activated!');
        setShowSubModal(false);
        loadCommerceData();
      }
    } catch (err: any) {
      showToast('error', err.message || 'Subscription failed');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleSubPause = async (subId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    try {
      const res = await apiRequest(`/commerce/subscriptions/${subId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.success) {
        loadCommerceData();
      }
    } catch (err) {
      console.error('Error toggling status:', err);
    }
  };

  const cartTotal = Object.entries(cart).reduce((sum, [prodId, qty]) => {
    const p = products.find(prod => prod.id === prodId);
    return sum + (p ? p.price * qty : 0);
  }, 0);

  const totalItemsCount = Object.values(cart).reduce((a, b) => a + b, 0);

  return (
    <div className="mb-10">
      {commerceToast && (
        <div
          className={`mb-4 p-3.5 rounded-2xl text-xs font-bold flex items-center justify-between shadow-sm border ${
            commerceToast.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800'
              : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border-rose-200 dark:border-rose-800'
          }`}
        >
          <span>{commerceToast.text}</span>
          <button onClick={() => setCommerceToast(null)} className="opacity-70 hover:opacity-100">✕</button>
        </div>
      )}
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl p-6 text-white mb-6 shadow-xl shadow-emerald-500/10">
        <div className="max-w-2xl">
          <span className="text-[10px] font-extrabold uppercase tracking-widest bg-white/20 px-2.5 py-1 rounded-full backdrop-blur-sm">
            Engine C: Hyperlocal Commerce & Daily Recurring Deliveries
          </span>
          <h2 className="text-xl sm:text-2xl font-black mt-2 tracking-tight">
            {t.kiranaTitle}
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100 mt-1">
            {t.kiranaDesc}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={() => setShowSubModal(true)}
              className="bg-white dark:bg-white text-emerald-900 dark:text-emerald-900 font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-md hover:bg-emerald-50 dark:hover:bg-emerald-50 active:scale-95 transition-all flex items-center gap-1.5"
            >
              <CalendarDays className="w-4 h-4 text-emerald-600" />
              <span>{t.subscribeNow} (20L Water / Milk)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Toggle View */}
      <div className="flex items-center gap-2 mb-6 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          onClick={() => setActiveSubTab('subscriptions')}
          className={`pb-1 text-sm font-extrabold flex items-center gap-1.5 border-b-2 transition-all ${
            activeSubTab === 'subscriptions'
              ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <CalendarDays className="w-4 h-4" />
          <span>My Daily Subscriptions ({subscriptions.length})</span>
        </button>
        <button
          onClick={() => setActiveSubTab('catalog')}
          className={`pb-1 text-sm font-extrabold flex items-center gap-1.5 border-b-2 transition-all ${
            activeSubTab === 'catalog'
              ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Kirana Catalog &amp; Cart ({Object.keys(cart).length})</span>
        </button>
      </div>

      {/* VIEW 1: ACTIVE SUBSCRIPTIONS */}
      {activeSubTab === 'subscriptions' && (
        <div className="space-y-4">
          {subscriptions.length === 0 ? (
            <div className="p-10 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
              <CalendarDays className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              {user
                ? 'No active subscriptions. Tap "Subscribe Now" to automate your morning 20L water cans or fresh milk!'
                : 'Browse our Kirana & Daily Subscriptions catalog or sign in to manage your automated morning deliveries.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subscriptions.map((sub) => {
                const isWater = sub.product?.unit?.toLowerCase().includes('can');
                const isPaused = sub.status === 'PAUSED';

                return (
                  <div
                    key={sub.id}
                    className="p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                            isWater ? 'bg-sky-100 text-sky-600' : 'bg-emerald-100 text-emerald-600'
                          }`}>
                            {isWater ? <Droplet className="w-6 h-6" /> : <Milk className="w-6 h-6" />}
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              {sub.subNumber}
                            </span>
                            <h4 className="font-extrabold text-sm text-slate-900 leading-tight">
                              {lang === 'hi' ? sub.product?.nameHi || sub.product?.name : sub.product?.name}
                            </h4>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {sub.vendor?.businessName}
                            </p>
                          </div>
                        </div>

                        <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                          isPaused
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800 animate-pulse'
                        }`}>
                          {sub.status}
                        </span>
                      </div>

                      <div className="bg-slate-50 rounded-2xl p-3 text-xs space-y-1 mb-4">
                        <div className="flex justify-between text-slate-600">
                          <span>Delivery Schedule:</span>
                          <span className="font-bold text-slate-900">{sub.frequency}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Morning Time Slot:</span>
                          <span className="font-bold text-slate-900">{sub.timeSlot}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Quantity per Day:</span>
                          <span className="font-bold text-slate-900">
                            {sub.quantityPerDelivery} {sub.product?.unit}
                          </span>
                        </div>
                        <div className="flex justify-between text-slate-600 pt-1 border-t border-slate-200">
                          <span>Delivery Address:</span>
                          <span className="font-medium text-slate-800 truncate max-w-[200px]">
                            {sub.deliveryAddress}
                          </span>
                        </div>
                      </div>

                      {/* Recent Delivery Proof Log */}
                      {sub.deliveries?.length > 0 && (
                        <div className="mb-4 text-xs">
                          <span className="font-bold text-slate-700 block mb-1">
                            Latest Delivery Verification:
                          </span>
                          <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-emerald-800 font-semibold">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              <span>Delivered this morning</span>
                            </div>
                            <span className="text-[10px] text-emerald-700 font-bold bg-white px-2 py-0.5 rounded shadow-xs">
                              OTP: {sub.deliveries[0].deliveryOtp || '4821'}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        onClick={() => toggleSubPause(sub.id, sub.status)}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all ${
                          isPaused
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {isPaused ? (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>Resume Delivery</span>
                          </>
                        ) : (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>Pause for Vacation</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: KIRANA CATALOG & CART */}
      {activeSubTab === 'catalog' && (
        <div className="space-y-4">
          {/* Category & Budget Filter Pills */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
              {[
                { id: 'ALL', label: 'All Local Products' },
                { id: 'kirana-grocery', label: '🛒 Kirana & Grocery' },
                { id: 'daily-subscriptions', label: '🥛 Milk & Water Subs' },
                { id: 'food-delivery', label: '🍔 Fresh Food' },
                { id: 'home-tiffin-dabba', label: '🍱 Home Tiffin' },
                { id: 'home-bakes-cakes', label: '🎂 Home Bakes' }
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setCategoryFilter(pill.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap border transition-all ${
                    categoryFilter === pill.id
                      ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-orange-400'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
              {[
                { label: 'All Prices', limit: null },
                { label: 'Under ₹100', limit: 100 },
                { label: 'Under ₹500', limit: 500 },
                { label: 'Under ₹1,000', limit: 1000 },
                { label: 'Under ₹10,000', limit: 10000 }
              ].map((b) => (
                <button
                  key={b.label}
                  type="button"
                  onClick={() => setBudgetFilter(b.limit)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-black whitespace-nowrap border transition-all ${
                    budgetFilter === b.limit
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
                  }`}
                >
                  🏷️ {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {products
              .filter((p) => categoryFilter === 'ALL' || p.category?.slug === categoryFilter)
              .filter((p) => budgetFilter === null || Number(p.price) <= budgetFilter)
              .map((prod) => {
                const parsedSpecs = parseProductSpecs(prod.description);
                return (
              <div
                key={prod.id}
                onClick={() => setSelectedProduct(prod)}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-3.5 sm:p-4 flex flex-col justify-between hover:border-orange-500 hover:shadow-lg hover:shadow-orange-500/5 transition-all group cursor-pointer"
              >
                <div className="flex gap-3">
                  {prod.imageUrl ? (
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 relative shadow-xs">
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-white/95 dark:bg-slate-900/90 backdrop-blur-xs text-[9px] font-black text-emerald-800 dark:text-emerald-300 shadow-xs border border-emerald-200 dark:border-emerald-800 flex items-center gap-0.5">
                        <Clock className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
                        {prod.distanceKm !== undefined ? `${prod.distanceKm} km` : '12m'}
                      </span>
                    </div>
                  ) : (
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-orange-50 dark:bg-orange-950/60 text-orange-600 flex items-center justify-center font-black text-2xl shrink-0 border border-orange-100 dark:border-orange-900">
                      🛍️
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 text-xs text-slate-400 mb-1">
                      <span className="truncate max-w-[110px] text-[11px] font-semibold">{prod.category?.name}</span>
                      <span className={`font-bold px-2 py-0.5 rounded-full text-[10px] border ${
                        prod.vendor?.isOnline === false
                          ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                          : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      }`}>
                        {prod.vendor?.isOnline === false ? '🔴 Offline' : '🟢 In Stock'}
                      </span>
                    </div>
                    <h4 className="font-black text-xs sm:text-sm text-slate-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors leading-snug line-clamp-2">
                      {lang === 'hi' ? prod.nameHi || prod.name : prod.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {parsedSpecs.highlights || parsedSpecs.description}
                    </p>
                    {prod.vendor?.businessName && (
                      <p className="text-[10px] font-bold text-slate-600 dark:text-slate-300 mt-1 truncate">
                        🏪 {prod.vendor.businessName}
                        {prod.vendor.address ? ` • ${prod.vendor.address}` : ''}
                        {prod.distanceKm !== undefined ? ` (${prod.distanceKm} km)` : ''}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="font-black text-sm sm:text-base text-slate-900 dark:text-white">₹{prod.price}</span>
                    <span className="text-[11px] text-slate-400 font-semibold"> / {prod.unit}</span>
                    {prod.maxOrderQty && prod.maxOrderQty > 0 && (
                      <span className="ml-1.5 text-[10px] font-black text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-200 dark:border-amber-800">
                        Max {prod.maxOrderQty}/order
                      </span>
                    )}
                  </div>

                  {cart[prod.id] ? (
                    <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-300 px-2 py-1 rounded-xl shadow-xs">
                      <button
                        onClick={() => removeFromCart(prod.id)}
                        className="p-1 rounded text-emerald-700 hover:bg-emerald-100"
                      >
                        <Minus className="w-3.5 h-3.5 stroke-[3]" />
                      </button>
                      <span className="text-xs font-black text-emerald-800 min-w-[16px] text-center">
                        {cart[prod.id]}
                      </span>
                      <button
                        onClick={() => addToCart(prod.id)}
                        disabled={Boolean(prod.maxOrderQty && prod.maxOrderQty > 0 && cart[prod.id] >= prod.maxOrderQty)}
                        title={prod.maxOrderQty && cart[prod.id] >= prod.maxOrderQty ? `Limit: Max ${prod.maxOrderQty} per order` : 'Add one more'}
                        className="p-1 rounded text-emerald-700 hover:bg-emerald-100 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-3.5 h-3.5 stroke-[3]" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(prod.id);
                      }}
                      className="border-2 border-emerald-600 text-emerald-700 hover:bg-emerald-600 hover:text-white text-xs font-black px-3.5 py-1.5 rounded-xl shadow-xs active:scale-95 transition-all flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[3]" />
                      <span>ADD</span>
                    </button>
                  )}
                </div>
              </div>
              );
            })}
          </div>

          {/* Cart Sidebar */}
          <div id="checkout-cart-panel" className="lg:col-span-1 bg-white rounded-3xl border border-slate-200 p-5 shadow-sm h-fit">
            <h3 className="font-black text-sm text-slate-900 mb-3 flex items-center justify-between">
              <span>Checkout Cart</span>
              <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-bold">
                {Object.keys(cart).length} Items
              </span>
            </h3>

            {Object.keys(cart).length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                Cart is empty. Add kirana provisions or dairy milk to checkout!
              </div>
            ) : (
              <div className="space-y-3">
                <div className="space-y-2 text-xs">
                  {Object.entries(cart).map(([prodId, qty]) => {
                    const prod = products.find(p => p.id === prodId)!;
                    return (
                      <div key={prodId} className="flex justify-between items-center text-slate-700">
                        <span className="truncate max-w-[180px]">{prod.name} (x{qty})</span>
                        <span className="font-bold">₹{prod.price * qty}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-1 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal:</span>
                    <span>₹{cartTotal}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Hyperlocal Delivery:</span>
                    <span>{cartTotal > 500 ? 'FREE' : '₹30'}</span>
                  </div>
                  <div className="flex justify-between font-black text-sm text-slate-900 pt-1">
                    <span>Grand Total:</span>
                    <span className="text-orange-600">
                      ₹{cartTotal + (cartTotal > 500 ? 0 : 30)}
                    </span>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-500">
                  📍 Delivering to: <strong>{userCoords.address}</strong>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white font-extrabold py-3 rounded-2xl shadow-md text-xs active:scale-95 transition-all"
                >
                  Pay via UPI / COD & Generate Delivery OTP
                </button>
              </div>
            )}
          </div>
        </div>
        </div>
      )}

      {/* Floating Sticky Mobile Cart Bar */}
      {activeSubTab === 'catalog' && totalItemsCount > 0 && (
        <div className="lg:hidden fixed bottom-20 left-3 right-3 z-30 bg-slate-950/95 backdrop-blur-md text-white p-3.5 rounded-2xl shadow-2xl border border-slate-800 flex items-center justify-between animate-in slide-in-from-bottom duration-200">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-black shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-black">
                <span className="bg-orange-500 text-white px-2 py-0.5 rounded-full text-[10px]">
                  {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}
                </span>
                <span className="text-white font-black">₹{cartTotal + (cartTotal > 500 ? 0 : 30)}</span>
              </div>
              <p className="text-[10px] text-slate-400">
                {cartTotal > 500 ? 'Free Hyperlocal Delivery' : '+ ₹30 delivery fee'}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              const el = document.getElementById('checkout-cart-panel');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-black text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-orange-500/30 flex items-center gap-1.5 transition-all"
          >
            <span>View Cart</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Subscription Creator Modal */}
      {showSubModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl max-h-[88dvh] sm:max-h-[90dvh] overflow-y-auto overscroll-contain flex flex-col">
            <h3 className="font-extrabold text-lg text-slate-900 dark:text-white mb-1">
              Start Daily Morning Subscription
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Get factory-sealed 20L mineral water cans and fresh dairy milk delivered before 8:00 AM.
            </p>

            <form onSubmit={handleCreateSubscription} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Select Product</label>
                <select
                  value={subProductId}
                  onChange={(e) => setSubProductId(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {products.length === 0 ? (
                    <option value="">Loading products...</option>
                  ) : (
                    products.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} (₹{p.price} / {p.unit})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Frequency</label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="DAILY">Daily (Every Day)</option>
                    <option value="ALTERNATE_DAYS">Alternate Days</option>
                    <option value="WEEKDAYS_ONLY">Monday to Friday</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Time Slot</label>
                <div className="grid grid-cols-2 gap-2">
                  {['06:00 AM - 08:00 AM', '06:00 PM - 08:00 PM'].map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTimeSlot(slot)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border text-center transition-all ${
                        timeSlot === slot
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSubModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-md active:scale-95 transition-all"
                >
                  {submitting ? 'Activating...' : 'Activate Subscription'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          allProducts={products}
          cart={cart}
          onUpdateCart={(id, delta) => (delta > 0 ? addToCart(id) : removeFromCart(id))}
          onSelectProduct={(prod) => setSelectedProduct(prod)}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}
