'use client';

import React, { useState, useEffect } from 'react';
import { useVendorAuth } from '../context/VendorAuthContext';
import { vendorApiRequest } from '../lib/api';
import { io } from 'socket.io-client';
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Droplet,
  Milk,
  KeyRound,
  FileCheck2,
  Camera,
  MapPin,
  Package,
  Bike,
  Sparkles,
  Phone,
  ArrowRight,
  AlertCircle,
  Truck,
  Car,
  X,
  UtensilsCrossed
} from 'lucide-react';
import VendorProductCatalog from './VendorProductCatalog';

export default function SubscriptionManager() {
  const { vendor, t } = useVendorAuth();
  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'subscriptions' | 'catalog'>('orders');

  // Commerce Product Orders State
  const [orders, setOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [dispatchingOrder, setDispatchingOrder] = useState<string | null>(null);
  const [dispatchSuccessMsg, setDispatchSuccessMsg] = useState<string | null>(null);

  // Multi-Vehicle Dispatch Modal State
  const [dispatchModalOrder, setDispatchModalOrder] = useState<any | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<'bike' | 'normal_auto' | 'car' | 'auto' | 'tempo' | 'truck'>('bike');
  const [dispatchNotes, setDispatchNotes] = useState('');

  // Subscriptions State
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [subsLoading, setSubsLoading] = useState(true);
  const [deliveryOtps, setDeliveryOtps] = useState<Record<string, string>>({});

  const loadOrders = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('shortedge_vendor_token') : null;
    if (!token || !vendor) {
      setOrders([]);
      setOrdersLoading(false);
      return;
    }
    try {
      setOrdersLoading(true);
      const res = await vendorApiRequest('/commerce/orders/my');
      if (res.success && res.orders) {
        setOrders(res.orders);
      }
    } catch (err) {
      console.warn('Failed to load vendor commerce orders:', err);
    } finally {
      setOrdersLoading(false);
    }
  };

  const loadSubscriptions = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('shortedge_vendor_token') : null;
    if (!token || !vendor) {
      setSubscriptions([]);
      setSubsLoading(false);
      return;
    }
    try {
      setSubsLoading(true);
      const res = await vendorApiRequest('/commerce/subscriptions/my');
      if (res.success && res.subscriptions) {
        setSubscriptions(res.subscriptions);
      }
    } catch (err) {
      console.error('Error fetching subscriptions:', err);
    } finally {
      setSubsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    loadSubscriptions();
    const token = typeof window !== 'undefined' ? localStorage.getItem('shortedge_vendor_token') : null;
    if (!token || !vendor?.id) return;
    const interval = setInterval(loadOrders, 25000);
    const socket = io('/', { transports: ['websocket', 'polling'] });
    socket.emit('join:vendor', vendor.id);
    socket.on('order:new', () => loadOrders());
    socket.on('order:status_update', () => loadOrders());
    return () => {
      clearInterval(interval);
      socket.disconnect();
    };
  }, [vendor?.id]);

  // Vendor Action: Call Multi-Vehicle Delivery Fleet
  const handleDispatchRunner = async (orderId: string, vehicleType: string = 'bike', notes: string = '') => {
    try {
      setDispatchingOrder(orderId);
      setDispatchSuccessMsg(null);
      const res = await vendorApiRequest(`/commerce/orders/${orderId}/dispatch-runner`, {
        method: 'POST',
        body: JSON.stringify({ vehicleType, notes })
      });

      if (res.success) {
        setDispatchSuccessMsg(`🚀 ${res.vehicleName || 'Vehicle'} Dispatched! (Booking #${res.bookingNumber || 'LIVE'}). Fee: ₹${res.runnerFee || 45}. Driver is arriving to pick up the parcel.`);
        setDispatchModalOrder(null);
        setDispatchNotes('');
        loadOrders();
      } else {
        alert(res.error || 'Failed to dispatch delivery vehicle');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to dispatch delivery vehicle');
    } finally {
      setDispatchingOrder(null);
    }
  };

  // Restaurant Action: Accept Kitchen Order & Set Cooking Timer
  const handleAcceptKitchen = async (orderId: string, prepMinutes: number) => {
    try {
      setDispatchSuccessMsg(null);
      const res = await vendorApiRequest(`/commerce/orders/${orderId}/kitchen-accept`, {
        method: 'POST',
        body: JSON.stringify({ prepMinutes })
      });
      if (res.success) {
        setDispatchSuccessMsg(`👨‍🍳 Kitchen accepted order! Cooking timer set to ${prepMinutes} mins. Customer notified live on app.`);
        loadOrders();
      } else {
        alert(res.error || 'Failed to accept order');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to accept order');
    }
  };

  // Vendor Action: Mark Order as Preparing / Packed
  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      const res = await vendorApiRequest(`/commerce/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      if (res.success) {
        loadOrders();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update order status');
    }
  };

  const handleLogDelivery = async (subId: string) => {
    const otp = deliveryOtps[subId] || '';
    try {
      const formData = new FormData();
      formData.append('status', 'DELIVERED');
      formData.append('otp', otp);

      const res = await vendorApiRequest(`/commerce/subscriptions/${subId}/log`, {
        method: 'POST',
        body: formData
      });

      if (res.success) {
        alert('Daily delivery logged with customer verification OTP!');
        loadSubscriptions();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to log delivery');
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Header & Section Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
        <div>
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <span>Product Orders &amp; Daily Deliveries</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-800">
              Engine C
            </span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage incoming orders for homemade pickles, crafts, cakes &amp; daily water/dairy subscribers
          </p>
        </div>

        {/* Sub-Tab Selector Chips */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setActiveSubTab('orders')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'orders'
                ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Store Orders ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('subscriptions')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'subscriptions'
                ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Daily Subs ({subscriptions.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('catalog')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'catalog'
                ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            <span>Products &amp; Menu</span>
          </button>
        </div>
      </div>

      {/* Success Banner */}
      {dispatchSuccessMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs flex items-center gap-2.5 animate-in fade-in duration-150">
          <Bike className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="font-semibold">{dispatchSuccessMsg}</span>
        </div>
      )}

      {/* ============================================================== */}
      {/* 1. PRODUCT ORDERS TAB (Pickles, Crafts, Cakes, Pots, Kirana)  */}
      {/* ============================================================== */}
      {activeSubTab === 'orders' && (
        <div className="space-y-3">
          {ordersLoading ? (
            <div className="space-y-3">
              {[1, 2].map(i => (
                <div key={i} className="h-36 bg-slate-100 dark:bg-slate-800 rounded-3xl animate-pulse" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 text-center space-y-3">
              <Package className="w-10 h-10 text-slate-400 mx-auto opacity-50" />
              <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">No Orders Received Yet</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                When customers order your homemade dishes, cakes, pots, crafts, or store items, they will appear here. Make sure your menu or catalog items are published!
              </p>
              <button
                type="button"
                onClick={() => setActiveSubTab('catalog')}
                className="px-4 py-2 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 text-white text-xs font-black shadow-md inline-flex items-center gap-1.5 active:scale-95 transition-all"
              >
                <UtensilsCrossed className="w-3.5 h-3.5" />
                <span>Manage &amp; Upload Dishes / Products</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {orders.map((ord) => {
                const isOutForDelivery = ord.status === 'OUT_FOR_DELIVERY';
                const isDelivered = ord.status === 'DELIVERED';

                return (
                  <div
                    key={ord.id}
                    className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between transition-colors space-y-4"
                  >
                    <div>
                      {/* Order Header */}
                      <div className="flex items-start justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-xs font-black text-slate-800 dark:text-slate-200">
                              #{ord.orderNumber}
                            </span>
                            <span className="text-[10px] text-slate-400">• {new Date(ord.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <h4 className="font-extrabold text-sm text-slate-900 dark:text-white mt-0.5">
                            Customer: {ord.customer?.name}
                          </h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <Phone className="w-3 h-3 text-sky-500" />
                            <span>{ord.customer?.phone}</span>
                          </p>
                        </div>

                        <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${
                          isDelivered
                            ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                            : isOutForDelivery
                            ? 'bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 border-sky-300 dark:border-sky-800 animate-pulse'
                            : 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                        }`}>
                          {isOutForDelivery ? '🛵 Runner Dispatched' : ord.status}
                        </span>
                      </div>

                      {/* Items List */}
                      <div className="py-2.5 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                          Ordered Items:
                        </span>
                        {(ord.items || []).map((it: any, idx: number) => (
                          <div key={idx} className="space-y-0.5">
                            <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300">
                              <span className="font-medium flex items-center gap-1.5">
                                {it.isNonVeg ? (
                                  <span className="w-2.5 h-2.5 rounded-xs border border-red-600 flex items-center justify-center shrink-0">
                                    <span className="w-1 h-1 rounded-full bg-red-600"></span>
                                  </span>
                                ) : it.isVeg ? (
                                  <span className="w-2.5 h-2.5 rounded-xs border border-emerald-600 flex items-center justify-center shrink-0">
                                    <span className="w-1 h-1 rounded-full bg-emerald-600"></span>
                                  </span>
                                ) : null}
                                <span>{it.qty}x {it.name}</span>
                              </span>
                              <span className="font-mono font-bold">₹{it.total || it.price * it.qty}</span>
                            </div>
                            {it.notes && (
                              <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold italic pl-4">
                                Note: &ldquo;{it.notes}&rdquo;
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Delivery Address */}
                      <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3 text-xs space-y-1">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                          Drop Address:
                        </span>
                        <p className="text-slate-800 dark:text-slate-200 font-medium flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
                          <span>{ord.deliveryAddress}</span>
                        </p>
                        <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-700 text-[11px]">
                          <span className="text-slate-500 dark:text-slate-400">Total: <strong className="text-slate-900 dark:text-white font-mono">₹{ord.totalAmount}</strong></span>
                          <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{ord.paymentMode} ({ord.paymentStatus || 'PAID'})</span>
                        </div>
                      </div>
                    </div>

                    {/* Delivery & Fulfillment Actions */}
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                      {/* Kitchen Prep Workflow (Zomato / Swiggy Style) */}
                      {!isDelivered && !isOutForDelivery && ord.status === 'PLACED' && (
                        <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 space-y-2">
                          <div className="flex items-center justify-between text-xs font-black text-amber-900 dark:text-amber-200">
                            <span className="flex items-center gap-1.5">
                              <span className="text-sm">🔔</span>
                              <span>ACCEPT TO COOK (KITCHEN TIMER):</span>
                            </span>
                            <span className="text-[10px] text-amber-700 dark:text-amber-400 font-mono">Zomato Flow</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            {[15, 25, 35].map(mins => (
                              <button
                                key={mins}
                                type="button"
                                onClick={() => handleAcceptKitchen(ord.id, mins)}
                                className="py-2 px-1 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 text-white font-extrabold text-[11px] shadow-sm active:scale-95 transition-all"
                              >
                                ⏱️ {mins} Mins
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {!isDelivered && !isOutForDelivery && ord.status === 'PREPARING' && (
                        <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 space-y-2">
                          <div className="flex items-center justify-between text-xs font-black text-emerald-900 dark:text-emerald-200">
                            <span className="flex items-center gap-1.5">
                              <span className="text-sm">🍳</span>
                              <span>CHEF IS PREPARING FOOD IN KITCHEN</span>
                            </span>
                            <span className="text-[10px] bg-emerald-200/80 dark:bg-emerald-900 px-2 py-0.5 rounded-full font-mono">
                              Cooking Active
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDispatchRunner(ord.id, 'bike', 'Hot Food Parcel - Keep Insulated & Upright')}
                            disabled={dispatchingOrder === ord.id}
                            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white font-black text-xs shadow-md shadow-emerald-600/20 active:scale-95 transition-all flex items-center justify-center gap-1.5"
                          >
                            <Bike className="w-4 h-4" />
                            <span>{dispatchingOrder === ord.id ? 'Calling Delivery Runner...' : '📦 Food Packed — Call Delivery Runner (Bike)'}</span>
                          </button>
                        </div>
                      )}

                      {!isDelivered && !isOutForDelivery && (
                        <div className="flex flex-col sm:flex-row gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedVehicle('bike');
                              setDispatchModalOrder(ord);
                            }}
                            disabled={dispatchingOrder === ord.id}
                            className="flex-1 py-2 px-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs border border-slate-200 dark:border-slate-700 active:scale-95 transition-all flex items-center justify-center gap-1.5"
                          >
                            <Truck className="w-3.5 h-3.5 text-sky-500" />
                            <span>Select Other Vehicle (Car / Auto / Truck)</span>
                          </button>
                        </div>
                      )}

                      {isOutForDelivery && (
                        <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-xs text-sky-800 dark:text-sky-300 flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <Bike className="w-4 h-4 text-sky-500 animate-bounce" />
                            <span className="font-bold">Runner / Driver on the way to collect &amp; deliver</span>
                          </div>
                          <span className="font-mono text-[10px] font-black text-slate-500">OTP: {ord.deliveryOtp}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ============================================================== */}
          {/* MULTI-VEHICLE SELECTION MODAL FOR VENDORS                      */}
          {/* ============================================================== */}
          {dispatchModalOrder && (
            <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150 space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-sky-500/20 shrink-0">
                      <Truck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-black text-base text-slate-900 dark:text-white">
                        Select Delivery Fleet Vehicle
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Order #{dispatchModalOrder.orderNumber} • {dispatchModalOrder.customer?.name}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setDispatchModalOrder(null)}
                    className="p-1 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Order Summary Pill */}
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-black uppercase tracking-wider text-slate-400 text-[10px]">Destination:</span>
                    <span className="font-mono font-bold text-sky-600 dark:text-sky-400">{dispatchModalOrder.customer?.phone}</span>
                  </div>
                  <p className="font-medium text-slate-800 dark:text-slate-200 line-clamp-2">
                    {dispatchModalOrder.deliveryAddress}
                  </p>
                </div>

                {/* 5-Tier Vehicle Selector */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
                    Choose Vehicle Based on Item Size &amp; Weight:
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      {
                        type: 'bike' as const,
                        emoji: '🛵',
                        name: '2-Wheeler Bike Courier',
                        capacity: 'Up to 20 kg',
                        rate: 'From ₹40',
                        bestFor: 'Pickles, Tiffins, Homemade Cakes & Small Parcels',
                        color: 'hover:border-amber-400'
                      },
                      {
                        type: 'normal_auto' as const,
                        emoji: '🛺',
                        name: 'Normal Passenger Auto (Auto Rickshaw)',
                        capacity: 'Up to 70 kg (or 3 Passengers)',
                        rate: 'From ₹60',
                        bestFor: 'Cartons, Luggage Bags, Medium Household Supplies & Parcels',
                        color: 'hover:border-yellow-400'
                      },
                      {
                        type: 'car' as const,
                        emoji: '🚗',
                        name: '4-Wheeler Car Boot Delivery',
                        capacity: 'Up to 100 kg',
                        rate: 'From ₹120',
                        bestFor: 'Delicate Tiered Cakes, Fragile Clay Pots, Glass Crafts & Rainproof',
                        color: 'hover:border-blue-400'
                      },
                      {
                        type: 'auto' as const,
                        emoji: '🛻',
                        name: '3-Wheeler Goods Auto (Piaggio Ape)',
                        capacity: 'Up to 500 kg',
                        rate: 'From ₹220',
                        bestFor: '20L Paint Buckets, Multiple Clay Pots, Small Furniture & Appliances',
                        color: 'hover:border-emerald-400'
                      },
                      {
                        type: 'tempo' as const,
                        emoji: '🚚',
                        name: 'Mini-Truck / Tempo (Tata Ace 1 Ton)',
                        capacity: 'Up to 1,000 kg',
                        rate: 'From ₹450',
                        bestFor: 'Steel Rods & Pipes (up to 8ft), Bulk Paint Barrels, Shifting & Cement',
                        color: 'hover:border-orange-400'
                      },
                      {
                        type: 'truck' as const,
                        emoji: '🚛',
                        name: 'Heavy Commercial Truck (Tata 407 / 3 Ton)',
                        capacity: 'Up to 3,000 kg',
                        rate: 'From ₹750',
                        bestFor: 'Heavy Structural Steel, Wholesale Industrial Cargo & Pallets',
                        color: 'hover:border-purple-400'
                      }
                    ].map((v) => (
                      <button
                        key={v.type}
                        type="button"
                        onClick={() => setSelectedVehicle(v.type)}
                        className={`p-3 rounded-2xl border text-left transition-all flex items-start gap-3 ${
                          selectedVehicle === v.type
                            ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-600 dark:border-sky-500 ring-2 ring-sky-500/30 shadow-sm'
                            : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 ' + v.color
                        }`}
                      >
                        <span className="text-2xl shrink-0 mt-0.5">{v.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-black text-xs text-slate-900 dark:text-white truncate">
                              {v.name}
                            </span>
                            <span className="text-[11px] font-mono font-black text-sky-600 dark:text-sky-400 shrink-0">
                              {v.rate}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5">
                            Max Capacity: {v.capacity}
                          </div>
                          <div className="text-[10px] text-slate-600 dark:text-slate-300 font-medium mt-1 bg-slate-100 dark:bg-slate-700/60 px-2 py-0.5 rounded-lg inline-block">
                            {v.bestFor}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Instructions / Fragile Note */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Pickup Instructions for Driver (Optional):
                  </label>
                  <input
                    type="text"
                    value={dispatchNotes}
                    onChange={(e) => setDispatchNotes(e.target.value)}
                    placeholder="e.g. Fragile ceramic pots inside, or 10 steel rods bundled"
                    className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                {/* Footer Actions */}
                <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setDispatchModalOrder(null)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDispatchRunner(dispatchModalOrder.id, selectedVehicle, dispatchNotes)}
                    disabled={dispatchingOrder === dispatchModalOrder.id}
                    className="flex-[2] py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-black text-xs shadow-md shadow-sky-600/25 active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    <Truck className="w-4 h-4" />
                    <span>{dispatchingOrder === dispatchModalOrder.id ? 'Dispatching...' : '🚀 Confirm & Call Fleet Vehicle'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. DAILY SUBSCRIPTIONS TAB (Water Jars & Dairy Milk Packets)  */}
      {/* ============================================================== */}
      {activeSubTab === 'subscriptions' && (
        <div className="space-y-3">
          {subsLoading ? (
            <div className="space-y-3">
              {[1, 2].map(i => (
                <div key={i} className="h-32 bg-slate-100 dark:bg-slate-800 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : subscriptions.length === 0 ? (
            <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400">
              No daily morning subscribers registered under your store yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subscriptions.map((sub) => {
                const isWater = sub.product?.unit?.toLowerCase().includes('can');

                return (
                  <div
                    key={sub.id}
                    className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between transition-colors"
                  >
                    <div>
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                            isWater ? 'bg-sky-100 text-sky-600 dark:bg-sky-950 dark:text-sky-300' : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300'
                          }`}>
                            {isWater ? <Droplet className="w-5 h-5" /> : <Milk className="w-5 h-5" />}
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-400">#{sub.subNumber}</span>
                            <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                              {sub.product?.name}
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              Qty: <strong>{sub.quantityPerDelivery} {sub.product?.unit}</strong> ({sub.timeSlot})
                            </p>
                          </div>
                        </div>

                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                          {sub.status}
                        </span>
                      </div>

                      <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3 text-xs mb-3 space-y-1">
                        <p className="text-slate-800 dark:text-slate-200 font-semibold">
                          Customer: {sub.customer?.name} ({sub.customer?.phone})
                        </p>
                        <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-emerald-600" />
                          <span>{sub.deliveryAddress}</span>
                        </p>
                      </div>
                    </div>

                    {/* Log Delivery Form */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          pattern="[0-9]*"
                          maxLength={4}
                          placeholder="Delivery OTP"
                          value={deliveryOtps[sub.id] || ''}
                          onChange={(e) =>
                            setDeliveryOtps({ ...deliveryOtps, [sub.id]: e.target.value.replace(/[^0-9]/g, '').slice(0, 4) })
                          }
                          className="w-32 font-mono text-center text-xs font-bold px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                        />
                        <button
                          onClick={() => handleLogDelivery(sub.id)}
                          className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-sm active:scale-95 transition-all flex items-center justify-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Log Today's Delivery</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* 3. STORE MENU & PRODUCT CATALOG (Dishes, Kirana, Bakery, Packs) */}
      {/* ============================================================== */}
      {activeSubTab === 'catalog' && (
        <VendorProductCatalog />
      )}
    </div>
  );
}
