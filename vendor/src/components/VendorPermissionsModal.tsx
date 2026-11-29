'use client';

import React, { useState, useEffect } from 'react';
import { MapPin, Camera, Bell, ShieldCheck, X, CheckCircle2 } from 'lucide-react';

export default function VendorPermissionsModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [granting, setGranting] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const seen = localStorage.getItem('shortedge_vendor_permissions_v1');
    if (!seen) {
      const timer = setTimeout(() => setIsOpen(true), 800);
      return () => clearTimeout(timer);
    }
  }, []);

  if (!isOpen) return null;

  const handleDismiss = () => {
    localStorage.setItem('shortedge_vendor_permissions_v1', '1');
    setIsOpen(false);
  };

  const handleAllowAll = async () => {
    setGranting(true);
    try {
      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          () => {},
          () => {},
          { enableHighAccuracy: true, timeout: 5000 }
        );
      }
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission().catch(() => {});
      }
    } finally {
      setGranting(false);
      localStorage.setItem('shortedge_vendor_permissions_v1', '1');
      setIsOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
      <div className="bg-slate-900 text-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-700 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30 mb-1">
              <ShieldCheck className="w-3 h-3" />
              Partner Permissions
            </span>
            <h3 className="font-black text-lg text-white">
              Enable Partner Permissions
            </h3>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-start gap-3">
            <MapPin className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-white">Live GPS Location</p>
              <p className="text-slate-400">Receive nearby jobs in your city &amp; share live route with customers.</p>
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-start gap-3">
            <Camera className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-white">Camera &amp; Document Upload</p>
              <p className="text-slate-400">Upload KYC certificates, shop photos &amp; completion receipt proofs.</p>
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-start gap-3">
            <Bell className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-white">Instant Job Alerts</p>
              <p className="text-slate-400">Never miss a new SOS dispatch, RFQ bid, or customer message.</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleDismiss}
            className="px-4 py-2.5 rounded-2xl border border-slate-700 text-xs font-bold text-slate-300 hover:bg-slate-800"
          >
            Later
          </button>
          <button
            type="button"
            disabled={granting}
            onClick={handleAllowAll}
            className="flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{granting ? 'Enabling...' : 'Allow Partner Permissions'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
