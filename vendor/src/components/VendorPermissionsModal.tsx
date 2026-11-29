'use client';

import React, { useState, useEffect } from 'react';
import { MapPin, Camera, Bell, Mic, PhoneCall, ShieldCheck, X, CheckCircle2 } from 'lucide-react';

export default function VendorPermissionsModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [granting, setGranting] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const seen = localStorage.getItem('shortedge_vendor_permissions_v2');
    if (!seen) {
      const timer = setTimeout(() => setIsOpen(true), 600);
      return () => clearTimeout(timer);
    }
  }, []);

  if (!isOpen) return null;

  const handleDismiss = () => {
    localStorage.setItem('shortedge_vendor_permissions_v2', '1');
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

      // 3. Request Microphone for Voice ETA / Notes
      if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          stream.getTracks().forEach((track) => track.stop());
        } catch {}
      }
    } finally {
      setGranting(false);
      localStorage.setItem('shortedge_vendor_permissions_v2', '1');
      setIsOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 text-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-700 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30 mb-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Partner Cockpit Setup
            </span>
            <h3 className="font-black text-base sm:text-lg text-white leading-snug">
              Enable Partner Permissions to Receive Jobs
            </h3>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-400">
          To receive instant SOS dispatch broadcasts and stream real-time GPS routes to customers:
        </p>

        <div className="space-y-2 text-xs">
          {/* Live GPS */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-white">Live GPS Location</p>
              <p className="text-slate-400 text-[11px] leading-tight">Broadcast live coordinates during active dispatches so customers see your live arrival.</p>
            </div>
          </div>

          {/* Instant Job Alerts */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-white">Loud Job Notifications</p>
              <p className="text-slate-400 text-[11px] leading-tight">Never miss a high-priority 24/7 fuel SOS dispatch, RFQ bid opportunity, or OTP alert.</p>
            </div>
          </div>

          {/* Camera & Documents */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0 mt-0.5">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-white">Camera, Photos &amp; Video Media</p>
              <p className="text-slate-400 text-[11px] leading-tight">Upload KYC certificates, shop front, driving license, and job inspection photos/videos.</p>
            </div>
          </div>

          {/* Microphone */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0 mt-0.5">
              <Mic className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-white">Microphone (Voice Updates)</p>
              <p className="text-slate-400 text-[11px] leading-tight">Send hands-free voice status updates or route clarification notes to the customer.</p>
            </div>
          </div>

          {/* Direct Phone */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
              <PhoneCall className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-white">Customer Phone Calling</p>
              <p className="text-slate-400 text-[11px] leading-tight">Direct 1-tap call to customer for landmark guidance and delivery gate access.</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleDismiss}
            className="px-4 py-2.5 rounded-2xl border border-slate-700 text-xs font-bold text-slate-300 hover:bg-slate-800 transition-colors"
          >
            Later
          </button>
          <button
            type="button"
            disabled={granting}
            onClick={handleAllowAll}
            className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-orange-600/30 active:scale-98 transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{granting ? 'Enabling...' : 'Allow Partner Permissions'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
