'use client';

import React, { useState, useEffect } from 'react';
import { Bell, ShieldCheck, FileText, Volume2, X, CheckCircle2 } from 'lucide-react';

export default function AdminPermissionsModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [granting, setGranting] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const seen = localStorage.getItem('shortedge_admin_permissions_v2');
    if (!seen) {
      const timer = setTimeout(() => setIsOpen(true), 600);
      return () => clearTimeout(timer);
    }
  }, []);

  if (!isOpen) return null;

  const handleDismiss = () => {
    localStorage.setItem('shortedge_admin_permissions_v2', '1');
    setIsOpen(false);
  };

  const handleAllowAll = async () => {
    setGranting(true);
    try {
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission().catch(() => {});
      }
    } finally {
      setGranting(false);
      localStorage.setItem('shortedge_admin_permissions_v2', '1');
      setIsOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-700 mb-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Command Center Setup
            </span>
            <h3 className="font-black text-base sm:text-lg text-slate-900 leading-snug">
              Enable Admin Push Alerts &amp; Audit Tools
            </h3>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-500">
          Super-Admin command alerts for 24/7 city operations, emergency dispatches, and incoming partner KYC:
        </p>

        <div className="space-y-2 text-xs">
          <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center shrink-0 mt-0.5">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-slate-900">Urgent KYC &amp; SOS Alerts</p>
              <p className="text-slate-500 text-[11px] leading-tight">Instant push notifications when new partners register or emergency roadside assistance is triggered.</p>
            </div>
          </div>

          <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-slate-900">Certificate &amp; Image Auditing</p>
              <p className="text-slate-500 text-[11px] leading-tight">Inspect high-resolution KYC certificates, trade licenses, and workshop photos with 1-tap zoom.</p>
            </div>
          </div>

          <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
              <Volume2 className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-slate-900">Emergency Audio Radar Chime</p>
              <p className="text-slate-500 text-[11px] leading-tight">Audio alert tone on the admin radar screen whenever a live SOS dispatch is awaiting runner assignment.</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleDismiss}
            className="px-4 py-2.5 rounded-2xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Later
          </button>
          <button
            type="button"
            disabled={granting}
            onClick={handleAllowAll}
            className="flex-1 py-3 rounded-2xl bg-slate-900 hover:bg-black text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-lg active:scale-98 transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{granting ? 'Enabling...' : 'Enable Admin Alerts'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
