'use client';

import React, { useState, useEffect } from 'react';
import { MapPin, Camera, Bell, Mic, PhoneCall, ShieldCheck, X, CheckCircle2 } from 'lucide-react';

export default function PermissionsPromptModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [granting, setGranting] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const seen = localStorage.getItem('shortedge_permissions_prompted_v2');
    if (!seen) {
      const timer = setTimeout(() => setIsOpen(true), 600);
      return () => clearTimeout(timer);
    }
  }, []);

  if (!isOpen) return null;

  const handleDismiss = () => {
    localStorage.setItem('shortedge_permissions_prompted_v2', '1');
    setIsOpen(false);
  };

  const handleAllowAll = async () => {
    setGranting(true);
    try {
      // 1. Request GPS Location
      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          () => {},
          () => {},
          { enableHighAccuracy: true, timeout: 5000 }
        );
      }

      // 2. Request Push Notifications
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission().catch(() => {});
      }

      // 3. Request Microphone for Voice Search
      if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          // Stop immediately after granting
          stream.getTracks().forEach((track) => track.stop());
        } catch {}
      }
    } finally {
      setGranting(false);
      localStorage.setItem('shortedge_permissions_prompted_v2', '1');
      setIsOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[88dvh] sm:max-h-[90dvh] overflow-y-auto overscroll-contain">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 mb-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              App Permissions Setup
            </span>
            <h3 className="font-black text-base sm:text-lg text-slate-900 leading-snug">
              Allow Permissions for the Best Experience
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
          ShortEdge requires these permissions to dispatch nearby verified pros, deliver live map tracking, and enable voice commands:
        </p>

        <div className="space-y-2 text-xs">
          {/* Location */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0 mt-0.5">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-slate-900">Location (GPS)</p>
              <p className="text-slate-500 text-[11px] leading-tight">Find nearby partners in your locality &amp; track live runner arrival on the map.</p>
            </div>
          </div>

          {/* Notifications */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-slate-900">Notifications</p>
              <p className="text-slate-500 text-[11px] leading-tight">Receive real-time alerts for partner acceptance, arrival, and Start/End OTPs.</p>
            </div>
          </div>

          {/* Microphone */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
              <Mic className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-slate-900">Microphone (Voice Search)</p>
              <p className="text-slate-500 text-[11px] leading-tight">Speak service requests hands-free in Hindi, English, and regional languages.</p>
            </div>
          </div>

          {/* Camera, Photos & Videos */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0 mt-0.5">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-slate-900">Camera, Photos &amp; Videos</p>
              <p className="text-slate-500 text-[11px] leading-tight">Upload damage photos/breakdown videos for instant quotes, download invoices, &amp; post verified reviews.</p>
            </div>
          </div>

          {/* Phone */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center shrink-0 mt-0.5">
              <PhoneCall className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-slate-900">Phone &amp; Direct Call</p>
              <p className="text-slate-500 text-[11px] leading-tight">1-tap direct call to highway fuel runner or 24/7 roadside breakdown helpline.</p>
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
            className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-orange-500/20 active:scale-98 transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{granting ? 'Requesting Access...' : 'Allow All Permissions'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
