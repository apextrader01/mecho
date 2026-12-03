'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { SERVICE_NAME_TRANSLATIONS } from '../lib/i18n';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  MessageSquare,
  KeyRound,
  FileCheck2,
  Receipt,
  User,
  Phone,
  RefreshCw,
  Star,
  Camera,
  Bike,
  UtensilsCrossed,
  MapPin,
  Package
} from 'lucide-react';
import { VerifiedReviewModal } from './VerifiedReviewModal';
import { DeviceSensorService } from '../lib/deviceSensors';
import { io } from 'socket.io-client';
import dynamic from 'next/dynamic';

const LiveMap = dynamic(() => import('./LiveMap'), { ssr: false });

interface OrdersTrackerProps {
  onOpenChat: (context: { dispatchId: string; receiverId: string; receiverName: string }) => void;
}

export default function OrdersTracker({ onOpenChat }: OrdersTrackerProps) {
  const { user, t, lang } = useAuth();
  const [activeTab, setActiveTab] = useState<'food' | 'sos'>('food');
  const [dispatches, setDispatches] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewTarget, setReviewTarget] = useState<any | null>(null);
  const [partnerLocations, setPartnerLocations] = useState<Record<string, { lat: number; lng: number }>>({});

  const loadAllData = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('shortedge_token') : null;
    if (!token) {
      setDispatches([]);
      setOrders([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const [dispRes, ordRes] = await Promise.all([
        apiRequest('/dispatch/my'),
        apiRequest('/commerce/orders/my')
      ]);
      if (dispRes.success && dispRes.dispatches) {
        setDispatches(dispRes.dispatches);
      }
      if (ordRes.success && ordRes.orders) {
        setOrders(ordRes.orders);
        // If has orders and no dispatches, default to food tab
        if (ordRes.orders.length > 0 && (!dispRes.dispatches || dispRes.dispatches.length === 0)) {
          setActiveTab('food');
        } else if (dispRes.dispatches?.length > 0 && (!ordRes.orders || ordRes.orders.length === 0)) {
          setActiveTab('sos');
        }
      }
    } catch (err) {
      console.error('Error fetching orders & dispatches:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
    const token = typeof window !== 'undefined' ? localStorage.getItem('shortedge_token') : null;
    if (!token) return;
    const interval = setInterval(loadAllData, 20000); // Polling sync every 20s
    const socket = io('/', { transports: ['websocket', 'polling'] });
    if (user?.id) {
      socket.emit('join:user', user.id);
    }
    socket.on('dispatch:updated', () => {
      DeviceSensorService.playChime('success');
      DeviceSensorService.sendPushNotification('ShortEdge Dispatch Update', {
        body: 'Your emergency dispatch status has been updated.'
      });
      loadAllData();
    });
    socket.on('order:status_update', () => {
      DeviceSensorService.playChime('success');
      DeviceSensorService.sendPushNotification('ShortEdge Order Update', {
        body: 'Your order status has been updated.'
      });
      loadAllData();
    });
    socket.on('order:new', () => loadAllData());
    socket.on('quote:new', () => loadAllData());
    socket.on('dispatch:location', (data: { dispatchId: string; lat: number; lng: number }) => {
      if (data?.dispatchId) {
        setPartnerLocations((prev) => ({
          ...prev,
          [data.dispatchId]: { lat: data.lat, lng: data.lng }
        }));
      }
    });
    return () => {
      clearInterval(interval);
      socket.disconnect();
    };
  }, [user?.id]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'REQUESTED':
        return { label: t.statusRequested, color: 'bg-amber-100 text-amber-800 animate-pulse' };
      case 'ACCEPTED':
      case 'ON_THE_WAY':
        return { label: t.statusAccepted, color: 'bg-blue-100 text-blue-800 animate-pulse' };
      case 'IN_PROGRESS':
        return { label: t.statusInProgress, color: 'bg-purple-100 text-purple-800 animate-pulse' };
      case 'COMPLETED':
        return { label: t.statusCompleted, color: 'bg-emerald-100 text-emerald-800' };
      default:
        return { label: status, color: 'bg-slate-100 text-slate-700' };
    }
  };

  return (
    <div className="mb-10">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <span>{t.activeBookings}</span>
            <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-bold">
              {dispatches.length} {t.total || 'Total'}
            </span>
          </h2>
          <p className="text-xs text-slate-500">
            {t.realtimeTracking || 'Real-time tracking with 4-digit Start & Completion OTP verification cards'}
          </p>
        </div>

        <button
          onClick={loadAllData}
          className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold flex items-center gap-1"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{t.refresh || 'Refresh'}</span>
        </button>
      </div>

      {/* Sub-Tab Selector: Food Orders vs SOS Dispatches */}
      <div className="flex items-center gap-2 mb-4 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('food')}
          className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
            activeTab === 'food'
              ? 'bg-white dark:bg-slate-700 text-orange-600 dark:text-orange-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <UtensilsCrossed className="w-3.5 h-3.5" />
          <span>🍔 Food &amp; Store Orders ({orders.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('sos')}
          className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
            activeTab === 'sos'
              ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Bike className="w-3.5 h-3.5" />
          <span>⚡ SOS Dispatches ({dispatches.length})</span>
        </button>
      </div>

      {/* ============================================================== */}
      {/* 1. FOOD & RESTAURANT ORDERS (Zomato / Swiggy Tracking Card)    */}
      {/* ============================================================== */}
      {activeTab === 'food' && (
        <div className="space-y-4">
          {loading && orders.length === 0 ? (
            <div className="space-y-3">
              {[1, 2].map(i => (
                <div key={i} className="h-40 bg-slate-100 rounded-3xl animate-pulse"></div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="p-10 rounded-3xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500 space-y-2">
              <div className="text-3xl">🍔</div>
              <h4 className="font-bold text-sm text-slate-800">No Food Orders Active</h4>
              <p className="max-w-xs mx-auto">
                Explore local biryani spots, dosas, thalis, and burgers to track kitchen cooking and live runner delivery here!
              </p>
            </div>
          ) : (
            orders.map(ord => {
              const isPlaced = ord.status === 'PLACED';
              const isPreparing = ord.status === 'PREPARING';
              const isOut = ord.status === 'OUT_FOR_DELIVERY';
              const isDelivered = ord.status === 'DELIVERED';
              const currentStep = isDelivered ? 4 : isOut ? 3 : isPreparing ? 2 : 1;

              return (
                <div
                  key={ord.id}
                  className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-black text-slate-800">
                          #{ord.orderNumber}
                        </span>
                        <span className="text-[10px] text-slate-400">• {new Date(ord.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <h3 className="font-extrabold text-base text-slate-900 mt-0.5">
                        {ord.vendor?.businessName || 'Restaurant / Kitchen'}
                      </h3>
                    </div>

                    <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${
                      isDelivered
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : isOut
                        ? 'bg-blue-100 text-blue-800 border-blue-300 animate-pulse'
                        : isPreparing
                        ? 'bg-amber-100 text-amber-800 border-amber-300 animate-pulse'
                        : 'bg-orange-100 text-orange-800 border-orange-300'
                    }`}>
                      {isDelivered
                        ? '✅ Delivered'
                        : isOut
                        ? '🛵 Runner on the Way'
                        : isPreparing
                        ? '🍳 Chef Cooking in Kitchen'
                        : '⏳ Sent to Restaurant'}
                    </span>
                  </div>

                  {/* Zomato-Style Live 4-Stage Stepper */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                      <span className={currentStep >= 1 ? 'text-orange-600 font-black' : ''}>1. Placed</span>
                      <span className={currentStep >= 2 ? 'text-orange-600 font-black' : ''}>2. Kitchen Prep</span>
                      <span className={currentStep >= 3 ? 'text-orange-600 font-black' : ''}>3. On The Way</span>
                      <span className={currentStep >= 4 ? 'text-emerald-600 font-black' : ''}>4. Delivered</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden flex">
                      <div
                        className="bg-gradient-to-r from-orange-500 to-amber-500 h-full transition-all duration-500 rounded-full"
                        style={{ width: `${(currentStep / 4) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Delivery OTP Card */}
                  {!isDelivered && (
                    <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-300 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <KeyRound className="w-5 h-5 text-amber-600 shrink-0" />
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                            Delivery Verification OTP (Give when food arrives):
                          </span>
                          <span className="font-mono text-xl font-black text-amber-800 tracking-widest">
                            {ord.deliveryOtp}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] bg-amber-200/80 text-amber-900 px-2 py-1 rounded-xl font-bold">
                        Keep Ready
                      </span>
                    </div>
                  )}

                  {/* Items Summary */}
                  <div className="space-y-1 text-xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Dishes in this order:
                    </span>
                    {(ord.items || []).map((it: any, idx: number) => (
                      <div key={idx} className="flex justify-between text-slate-700">
                        <span className="font-medium">{it.qty}x {it.name}</span>
                        <span className="font-mono font-bold">₹{it.total || it.price * it.qty}</span>
                      </div>
                    ))}
                    <div className="pt-2 border-t border-slate-100 flex justify-between font-black text-sm text-slate-900">
                      <span>Total Amount</span>
                      <span className="font-mono text-orange-600">₹{ord.totalAmount} ({ord.paymentMode})</span>
                    </div>
                  </div>

                  {/* Address & Restaurant Contact */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                    <div className="flex items-center gap-1.5 text-slate-500 truncate">
                      <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                      <span className="truncate">{ord.deliveryAddress}</span>
                    </div>
                    {ord.vendor?.user?.phone && (
                      <a
                        href={`tel:${ord.vendor.user.phone}`}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 shrink-0"
                      >
                        <Phone className="w-3 h-3 text-emerald-600" />
                        <span>Call Restaurant</span>
                      </a>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. SOS EMERGENCY DISPATCHES                                    */}
      {/* ============================================================== */}
      {activeTab === 'sos' && (
        <div className="space-y-4">
          {dispatches.length === 0 ? (
            <div className="p-10 rounded-3xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
              No active emergency dispatches right now. Use the top SOS buttons for fuel or roadside puncture assist!
            </div>
          ) : (
            dispatches.map((dispatch) => {
            const badge = getStatusBadge(dispatch.status);
            const isFuel = dispatch.category?.slug === 'emergency-fuel';

            return (
              <div
                key={dispatch.id}
                className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-orange-100 text-orange-600 font-black text-xs flex items-center justify-center">
                      SOS
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-sm text-slate-900">
                          {SERVICE_NAME_TRANSLATIONS[dispatch.category?.slug]?.[lang] || (lang === 'hi' ? dispatch.category?.nameHi || dispatch.category?.name : dispatch.category?.name)}
                        </h4>
                        <span className="text-[10px] font-bold text-slate-400">
                          #{dispatch.bookingNumber}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        📍 {dispatch.pickupAddress}
                      </p>
                    </div>
                  </div>

                  <span className={`text-[11px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider self-start sm:self-auto ${badge.color}`}>
                    {badge.label}
                  </span>
                </div>

                {/* Live Free Map Tracking (Accepted / On The Way / In Progress) */}
                {['ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'].includes(dispatch.status) && dispatch.vendor && (
                  <div className="my-3 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-extrabold text-emerald-700">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                        🛵 Live Partner Tracking (OpenStreetMap Free)
                      </span>
                      <span className="text-slate-400 font-semibold">Real-Time GPS</span>
                    </div>
                    <LiveMap
                      centerLat={dispatch.pickupLatitude || 12.9716}
                      centerLng={dispatch.pickupLongitude || 77.5946}
                      partnerLat={partnerLocations[dispatch.id]?.lat ?? dispatch.vendor.latitude}
                      partnerLng={partnerLocations[dispatch.id]?.lng ?? dispatch.vendor.longitude}
                      heightClass="h-44"
                    />
                  </div>
                )}

                {/* OTP & Verification Showcase Box */}
                <div className="my-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Start OTP Card */}
                  <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold mb-1">
                      <KeyRound className="w-3.5 h-3.5 text-orange-600" />
                      <span>{t.startOtpLabel}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xl font-black text-slate-900 tracking-wider">
                        {dispatch.startOtp}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        dispatch.status === 'IN_PROGRESS' || dispatch.status === 'COMPLETED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {dispatch.status === 'IN_PROGRESS' || dispatch.status === 'COMPLETED'
                          ? (t.verifiedOnArrival || '✓ Verified on Arrival')
                          : (t.pendingArrival || 'Pending Arrival')}
                      </span>
                    </div>
                  </div>

                  {/* End OTP Card */}
                  <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold mb-1">
                      <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{t.endOtpLabel}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xl font-black text-slate-900 tracking-wider">
                        {dispatch.endOtp}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        dispatch.status === 'COMPLETED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}>
                        {dispatch.status === 'COMPLETED'
                          ? (t.finishedAudited || '✓ Finished & Audited')
                          : (t.giveAfterWork || 'Give after work')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Partner Details & In-App Chat Trigger */}
                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs">
                      {dispatch.vendor?.businessName?.charAt(0) || 'P'}
                    </div>
                    <div>
                      <span className="font-extrabold text-xs text-slate-900 block">
                        {dispatch.vendor ? dispatch.vendor.businessName : (t.matchingPartner || 'Matching with nearby online partner...')}
                      </span>
                      {dispatch.vendor && (
                        <span className="text-[10px] text-slate-400">
                          ⭐ {dispatch.vendor.rating} • {dispatch.vendor.address}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Billing Summary */}
                    <div className="text-right text-xs mr-2">
                      <span className="text-slate-400 block text-[10px]">Total Amount</span>
                      <span className="font-extrabold text-slate-900">
                        ₹{dispatch.totalAmount || dispatch.runnerServiceFee}
                      </span>
                    </div>

                    {dispatch.vendor && (
                      <button
                        onClick={() =>
                          onOpenChat({
                            dispatchId: dispatch.id,
                            receiverId: dispatch.vendor.userId || dispatch.vendorId,
                            receiverName: dispatch.vendor.businessName
                          })
                        }
                        className="py-2 px-3 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{t.chatWithPartner}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Proof & Receipt Preview (If Completed) */}
                {dispatch.status === 'COMPLETED' && (
                  <div className="mt-4 space-y-2.5">
                    <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 text-emerald-800 font-semibold">
                        <Receipt className="w-4 h-4 text-emerald-600" />
                        <span>
                          Verified Bill: Runner Fee ₹{dispatch.runnerServiceFee} + Actual Receipt ₹{dispatch.actualFuelReceiptAmount}
                        </span>
                      </div>
                      {dispatch.completionPhotoUrl ? (
                        <a
                          href={dispatch.completionPhotoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-emerald-700 hover:text-emerald-900 font-bold underline flex items-center gap-1"
                        >
                          <span>View Attached Pump Receipt / Work Photo</span>
                          <span>&rarr;</span>
                        </a>
                      ) : (
                        <span className="text-slate-400 text-[11px] italic">
                          Digital Audit Recorded
                        </span>
                      )}
                    </div>

                    {/* Verified Customer Review Section */}
                    {dispatch.review ? (
                      <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-amber-900 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            Your Verified Review Posted
                          </span>
                          <span className="font-black text-amber-600">
                            {'★'.repeat(dispatch.review.rating)}{'☆'.repeat(5 - dispatch.review.rating)}
                          </span>
                        </div>
                        {dispatch.review.comment && (
                          <p className="text-slate-700">{dispatch.review.comment}</p>
                        )}
                      </div>
                    ) : dispatch.vendor && (
                      <button
                        onClick={() => setReviewTarget(dispatch)}
                        className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black text-xs flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all"
                      >
                        <Star className="w-4 h-4 fill-white" />
                        <span>Write a Verified Review (Add Photo)</span>
                        <Camera className="w-3.5 h-3.5 opacity-90" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    )}

      {reviewTarget && (
        <VerifiedReviewModal
          isOpen={!!reviewTarget}
          onClose={() => setReviewTarget(null)}
          targetType="DISPATCH"
          targetId={reviewTarget.id}
          serviceName={reviewTarget.category?.name || 'On-Demand Service'}
          vendorName={reviewTarget.vendor?.businessName || 'ShortEdge Partner'}
          onSuccess={loadAllData}
        />
      )}
    </div>
  );
}
