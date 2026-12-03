'use client';

import React, { useState, useEffect } from 'react';
import { adminApiRequest } from '../lib/api';
import { MapPin, Clock, Fuel, Wrench, ShieldAlert, CheckCircle, Pill, PackageCheck, Truck, UserCheck } from 'lucide-react';

const getCategoryIcon = (slug?: string) => {
  switch (slug) {
    case 'emergency-fuel': return <Fuel className="w-4 h-4 text-amber-600" />;
    case 'roadside-puncture': return <Wrench className="w-4 h-4 text-red-600" />;
    case 'emergency-pharmacy': return <Pill className="w-4 h-4 text-rose-600" />;
    case 'genie-pickup-drop': return <PackageCheck className="w-4 h-4 text-orange-600" />;
    case 'goods-auto-booking': return <Truck className="w-4 h-4 text-blue-600" />;
    case 'acting-drivers': return <UserCheck className="w-4 h-4 text-indigo-600" />;
    default: return <ShieldAlert className="w-4 h-4 text-slate-600" />;
  }
};

export default function LiveDispatchesTab() {
  const [liveDispatches, setLiveDispatches] = useState<any[]>([]);
  const [onlineVendors, setOnlineVendors] = useState<any[]>([]);
  const [reassignTargets, setReassignTargets] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadLiveFeed = async () => {
    try {
      setLoading(true);
      const [mapRes, vendorsRes] = await Promise.all([
        adminApiRequest('/admin/live-map'),
        adminApiRequest('/admin/vendors?kycStatus=APPROVED&limit=100')
      ]);
      if (mapRes.success && mapRes.liveDispatches) {
        setLiveDispatches(mapRes.liveDispatches);
      }
      if (vendorsRes.success && vendorsRes.vendors) {
        setOnlineVendors(vendorsRes.vendors);
      }
    } catch (err) {
      console.error('Failed to load live feed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOverride = async (dispatchId: string, action: 'CANCEL' | 'REASSIGN') => {
    const vendorId = reassignTargets[dispatchId];
    if (action === 'REASSIGN' && !vendorId) return;
    const res = await adminApiRequest(`/admin/dispatches/${dispatchId}/override`, {
      method: 'PATCH',
      body: JSON.stringify({ action, vendorId })
    });
    if (res.success) {
      setNotice(res.message || `Dispatch ${action.toLowerCase()}ed`);
      setTimeout(() => setNotice(null), 3000);
      loadLiveFeed();
    }
  };

  useEffect(() => {
    loadLiveFeed();
    const interval = setInterval(loadLiveFeed, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-4">
      {notice && (
        <div className="p-3 rounded-2xl bg-violet-900 text-violet-100 text-xs font-bold shadow-md">
          {notice}
        </div>
      )}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-extrabold text-base text-slate-900 tracking-tight">
            Citywide Live On-Demand Dispatches & Orders ({liveDispatches.length})
          </h3>
          <p className="text-xs text-slate-500">
            Real-time GPS &amp; 4-digit OTP telemetry across all active Indian city hubs
          </p>
        </div>
      </div>

      {/* Simulated Live Map Visualizer */}
      <div className="bg-slate-900 rounded-3xl p-6 text-white relative overflow-hidden shadow-xl border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="text-xs font-mono font-bold tracking-wider text-slate-300">
              PAN_INDIA_LIVE_GPS_NETWORK • ACTIVE NODES: {liveDispatches.length}
            </span>
          </div>
          <span className="text-[11px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
            Polling 5000ms
          </span>
        </div>

        {/* Map Grid Canvas Simulation */}
        <div className="h-48 bg-slate-950/70 rounded-2xl border border-slate-800 p-4 relative flex items-center justify-center">
          <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] opacity-40"></div>

          <div className="text-center z-10 space-y-1">
            <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full text-xs font-mono border border-emerald-500/30">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              All Dispatches Monitored with 4-Digit OTP Security
            </div>
            <p className="text-[11px] text-slate-400 max-w-md">
              Trivandrum • Kochi • Bangalore • Chennai • Hyderabad • Mumbai • Delhi NCR
            </p>
          </div>
        </div>
      </div>

      {/* Tabular Live Feed */}
      <div className="space-y-3">
        {liveDispatches.map((d) => (
          <div
            key={d.id}
            className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center font-bold">
                {getCategoryIcon(d.category?.slug)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-slate-900">{d.category?.name}</span>
                  <span className="font-mono text-[10px] text-slate-400">#{d.bookingNumber}</span>
                </div>
                <p className="text-slate-500 mt-0.5">
                  📍 {d.pickupAddress} • Customer: <strong>{d.customer?.name}</strong>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
              <div className="text-left sm:text-right">
                <span className="font-mono font-bold block text-slate-700">
                  OTP: {d.startOtp} / {d.endOtp}
                </span>
                <span className="text-[10px] text-slate-400">
                  {d.vendor ? `Partner: ${d.vendor.businessName}` : 'Assigning...'}
                </span>
              </div>

              <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 animate-pulse shrink-0">
                {d.status}
              </span>

              <div className="flex items-center gap-1.5">
                <select
                  value={reassignTargets[d.id] || ''}
                  onChange={(e) => setReassignTargets({ ...reassignTargets, [d.id]: e.target.value })}
                  className="text-[11px] px-2 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 max-w-[140px]"
                >
                  <option value="">Reassign partner...</option>
                  {onlineVendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.businessName} ({v.city})
                    </option>
                  ))}
                </select>
                {reassignTargets[d.id] && (
                  <button
                    onClick={() => handleOverride(d.id, 'REASSIGN')}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-900 text-white text-[11px] font-bold"
                  >
                    Assign
                  </button>
                )}
                <button
                  onClick={() => handleOverride(d.id, 'CANCEL')}
                  className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
