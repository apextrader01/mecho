'use client';

import React, { useState, useEffect } from 'react';
import { MapPin, Camera, Bell, ShieldCheck, X, CheckCircle2 } from 'lucide-react';

export default function PermissionsPromptModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [granting, setGranting] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const seen = localStorage.getItem('shortedge_permissions_prompted_v1');
    if (!seen) {
      const timer = setTimeout(() => setIsOpen(true), 800);
      return () => clearTimeout(timer);
    }
  }, []);

  if (!isOpen) return null;

  const handleDismiss = () => {
    localStorage.setItem('shortedge_permissions_prompted_v1', '1');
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
      localStorage.setItem('shortedge_permissions_prompted_v1', '1');
      setIsOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 mb-1">
              <ShieldCheck className="w-3 h-3" />
              App Permissions
            </span>
            <h3 className="font-black text-lg text-slate-900">
              Enable Permissions for Best Experience
            </h3>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
            <MapPin className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-slate-900">Location (GPS)</p>
              <p className="text-slate-500">Find nearby partners in your city &amp; track live arrival on map.</p>
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
            <Camera className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-slate-900">Camera &amp; Photos</p>
              <p className="text-slate-500">Upload real photos for Verified Reviews &amp; quote requests.</p>
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
            <Bell className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-slate-900">Notifications</p>
              <p className="text-slate-500">Get instant alerts for Start/End OTPs, quotes &amp; partner arrival.</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleDismiss}
            className="px-4 py-2.5 rounded-2xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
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
            <span>{granting ? 'Enabling...' : 'Allow Permissions'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
