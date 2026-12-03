'use client';

import React, { useState, useEffect } from 'react';
import { adminApiRequest } from '../lib/api';
import {
  ShoppingBag,
  FileText,
  CalendarClock,
  Star,
  RefreshCw,
  Trash2,
  CheckCircle2,
  XCircle,
  PauseCircle,
  PlayCircle
} from 'lucide-react';

type SubTab = 'orders' | 'rfqs' | 'subscriptions' | 'reviews';

export default function OperationsHubTab() {
  const [subTab, setSubTab] = useState<SubTab>('orders');
  const [orders, setOrders] = useState<any[]>([]);
  const [rfqs, setRfqs] = useState<any[]>([]);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState<boolean>(true);
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const qs = statusFilter !== 'ALL' ? `?status=${encodeURIComponent(statusFilter)}` : '';
      if (subTab === 'orders') {
        const res = await adminApiRequest(`/admin/orders${qs}`);
        if (res.success) setOrders(res.orders || []);
      } else if (subTab === 'rfqs') {
        const res = await adminApiRequest(`/admin/rfqs${qs}`);
        if (res.success) setRfqs(res.rfqs || []);
      } else if (subTab === 'subscriptions') {
        const res = await adminApiRequest(`/admin/subscriptions${qs}`);
        if (res.success) setSubscriptions(res.subscriptions || []);
      } else {
        const res = await adminApiRequest('/admin/reviews');
        if (res.success) setReviews(res.reviews || []);
      }
    } catch (err) {
      console.error('Failed to load admin operations data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [subTab, statusFilter]);

  const updateOrderStatus = async (orderId: string, status: string) => {
    const res = await adminApiRequest(`/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    if (res.success) {
      showNotice(res.message || `Order updated to ${status}`);
      loadData();
    }
  };

  const updateRfqStatus = async (rfqId: string, status: string) => {
    const res = await adminApiRequest(`/admin/rfqs/${rfqId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    if (res.success) {
      showNotice(res.message || `RFQ updated to ${status}`);
      loadData();
    }
  };

  const updateSubStatus = async (subId: string, status: string) => {
    const res = await adminApiRequest(`/admin/subscriptions/${subId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    if (res.success) {
      showNotice(res.message || `Subscription updated to ${status}`);
      loadData();
    }
  };

  const deleteReview = async (reviewId: string) => {
    const res = await adminApiRequest(`/admin/reviews/${reviewId}`, { method: 'DELETE' });
    if (res.success) {
      showNotice('Review removed');
      loadData();
    }
  };

  return (
    <div className="space-y-4">
      {notice && (
        <div className="p-3 rounded-2xl bg-violet-900 text-violet-100 text-xs font-bold flex items-center justify-between shadow-md">
          <span>{notice}</span>
          <button onClick={() => setNotice(null)} className="text-violet-300 hover:text-white">✕</button>
        </div>
      )}

      {/* Header & Sub-tab Switcher */}
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h3 className="font-black text-base text-slate-900">
            Top-Level Operations: Orders, RFQs, Subscriptions &amp; Reviews
          </h3>
          <p className="text-xs text-slate-500">
            Full admin visibility and manual override controls across all 3 ShortEdge engines
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'orders', label: 'Orders', icon: ShoppingBag },
            { id: 'rfqs', label: 'RFQs', icon: FileText },
            { id: 'subscriptions', label: 'Subscriptions', icon: CalendarClock },
            { id: 'reviews', label: 'Reviews', icon: Star }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setStatusFilter('ALL');
                  setSubTab(item.id as SubTab);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  subTab === item.id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            onClick={loadData}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
            title="Refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Status Filter Bar */}
      {subTab !== 'reviews' && (
        <div className="flex flex-wrap gap-1.5">
          {(subTab === 'orders'
            ? ['ALL', 'PLACED', 'CONFIRMED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']
            : subTab === 'rfqs'
            ? ['ALL', 'OPEN', 'QUOTES_RECEIVED', 'ACCEPTED', 'COMPLETED', 'CANCELLED']
            : ['ALL', 'ACTIVE', 'PAUSED', 'CANCELLED']
          ).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-all ${
                statusFilter === s
                  ? 'bg-violet-600 text-white border-violet-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* List Content */}
      {loading ? (
        <div className="h-44 rounded-3xl bg-slate-200/70 animate-pulse" />
      ) : subTab === 'orders' ? (
        orders.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center text-xs text-slate-500">
            No commerce orders match the current filter.
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-black text-slate-900">#{o.orderNumber}</span>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">{o.status}</span>
                    <span className="text-xs font-black text-emerald-700">₹{o.totalAmount}</span>
                    <span className="text-[10px] font-bold text-slate-400">{o.paymentMode} • {o.paymentStatus}</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Customer: <strong>{o.customer?.name}</strong> ({o.customer?.phone}) → Vendor: <strong>{o.vendor?.businessName}</strong>
                  </p>
                  <p className="text-[11px] text-slate-400">📍 {o.deliveryAddress}</p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {o.status !== 'DELIVERED' && o.status !== 'CANCELLED' && (
                    <>
                      <button
                        onClick={() => updateOrderStatus(o.id, 'DELIVERED')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark Delivered</span>
                      </button>
                      <button
                        onClick={() => updateOrderStatus(o.id, 'CANCELLED')}
                        className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancel</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : subTab === 'rfqs' ? (
        rfqs.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center text-xs text-slate-500">
            No RFQs match the current filter.
          </div>
        ) : (
          <div className="space-y-3">
            {rfqs.map((r) => (
              <div key={r.id} className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-black text-xs text-slate-900">{r.title}</span>
                    <span className="font-mono text-[10px] text-slate-400">#{r.rfqNumber}</span>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">{r.status}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {r._count?.quotes || 0} Quotes
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Customer: <strong>{r.customer?.name}</strong> ({r.customer?.phone}) • Category: {r.category?.name}
                  </p>
                  <p className="text-[11px] text-slate-400">📍 {r.locationAddress}</p>
                </div>

                {r.status !== 'COMPLETED' && r.status !== 'CANCELLED' && (
                  <button
                    onClick={() => updateRfqStatus(r.id, 'CANCELLED')}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold self-start sm:self-auto"
                  >
                    Close / Cancel RFQ
                  </button>
                )}
              </div>
            ))}
          </div>
        )
      ) : subTab === 'subscriptions' ? (
        subscriptions.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center text-xs text-slate-500">
            No subscriptions match the current filter.
          </div>
        ) : (
          <div className="space-y-3">
            {subscriptions.map((s) => (
              <div key={s.id} className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-black text-slate-900">#{s.subNumber}</span>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">{s.status}</span>
                    <span className="text-xs font-bold text-slate-700">{s.product?.name} × {s.quantityPerDelivery} ({s.frequency})</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Customer: <strong>{s.customer?.name}</strong> → Vendor: <strong>{s.vendor?.businessName}</strong> • Slot: {s.timeSlot}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  {s.status === 'ACTIVE' && (
                    <button
                      onClick={() => updateSubStatus(s.id, 'PAUSED')}
                      className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-bold flex items-center gap-1"
                    >
                      <PauseCircle className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </button>
                  )}
                  {s.status === 'PAUSED' && (
                    <button
                      onClick={() => updateSubStatus(s.id, 'ACTIVE')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>Resume</span>
                    </button>
                  )}
                  {s.status !== 'CANCELLED' && (
                    <button
                      onClick={() => updateSubStatus(s.id, 'CANCELLED')}
                      className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : reviews.length === 0 ? (
        <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center text-xs text-slate-500">
          No customer reviews submitted yet.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div key={rev.id} className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-amber-600">{'⭐'.repeat(Math.max(1, Math.min(5, rev.rating)))} ({rev.rating}/5)</span>
                  <span className="text-xs font-bold text-slate-900">{rev.vendor?.businessName}</span>
                </div>
                <p className="text-xs text-slate-600">{rev.comment || 'No comment text'}</p>
                <p className="text-[11px] text-slate-400">By {rev.customer?.name} ({rev.customer?.phone})</p>
              </div>
              <button
                onClick={() => deleteReview(rev.id)}
                className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200"
                title="Remove Review"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
