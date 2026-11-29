'use client';

import React, { useState, useEffect } from 'react';
import { Bell, ShieldCheck, FileText, X, CheckCircle2 } from 'lucide-react';

export default function AdminPermissionsModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [granting, setGranting] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const seen = localStorage.getItem('shortedge_admin_permissions_v1');
    if (!seen) {
      const timer = setTimeout(() => setIsOpen(true), 800);
      return () => clearTimeout(timer);
    }
  }, []);

  if (!isOpen) return null;

  const handleDismiss = () => {
    localStorage.setItem('shortedge_admin_permissions_v1', '1');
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
      localStorage.setItem('shortedge_admin_permissions_v1', '1');
      setIsOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 mb-1">
              <ShieldCheck className="w-3 h-3" />
              Admin Command Permissions
            </span>
            <h3 className="font-black text-lg text-slate-900">
              Enable Admin Alerts &amp; Audit Access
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
            <Bell className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-slate-900">KYC &amp; SOS Escalation Alerts</p>
              <p className="text-slate-500">Get notified when new partners submit KYC documents for approval.</p>
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
            <FileText className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-slate-900">Document &amp; Photo Viewer</p>
              <p className="text-slate-500">Open uploaded vendor IDs, FSSAI certs &amp; customer proof photos.</p>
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
            className="flex-1 py-2.5 rounded-2xl bg-slate-900 hover:bg-black text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{granting ? 'Enabling...' : 'Enable Admin Alerts'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
