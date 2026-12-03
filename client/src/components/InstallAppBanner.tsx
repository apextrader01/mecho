'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { DeviceSensorService } from '../lib/deviceSensors';
import { Bell, Smartphone, X, CheckCircle2, Download } from 'lucide-react';

const InstallModal = dynamic(() => import('./InstallModal'), { ssr: false });

export default function InstallAppBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showBanner, setShowBanner] = useState(true);
  const [isNativeApp, setIsNativeApp] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [notifGranted, setNotifGranted] = useState(false);

  useEffect(() => {
    // Check if running inside native Android APK (Capacitor) or standalone PWA
    if (typeof window !== 'undefined') {
      const isNative = Boolean(
        (window as any).Capacitor?.isNativePlatform?.() ||
        ((window as any).Capacitor?.getPlatform?.() && (window as any).Capacitor.getPlatform() !== 'web') ||
        window.location.protocol === 'capacitor:' ||
        /ShortEdgeAndroid|ShortEdgeNativeApp|ShortEdgeCustomerApp|wv|WebView|in\.shortedge/i.test(navigator.userAgent) ||
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true ||
        localStorage.getItem('shortedge_app_installed') === 'true'
      );
      if (isNative) {
        setIsNativeApp(true);
      }
      if (localStorage.getItem('shortedge_hide_client_banner') === 'true') {
        setShowBanner(false);
      }
    }

    // Check Notification status
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotifGranted(Notification.permission === 'granted');
    }

    // Register Service Worker for PWA installability
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => console.log('ShortEdge PWA ServiceWorker registered:', reg.scope))
        .catch((err) => console.log('ServiceWorker registration error:', err));
    }

    // Capture PWA install prompt
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
          setDeferredPrompt(null);
        }
      } catch (err) {
        setInstallModalOpen(true);
      }
    } else {
      setInstallModalOpen(true);
    }
  };

  const handleEnableNotifications = async () => {
    const granted = await DeviceSensorService.requestNotificationPermission();
    setNotifGranted(granted);
    if (granted) {
      DeviceSensorService.playChime('success');
      DeviceSensorService.sendPushNotification('ShortEdge Notifications Active', {
        body: 'You will receive instant alerts for emergency dispatches, OTPs, and partner messages.'
      });
    } else {
      DeviceSensorService.playChime('sos');
    }
  };

  if (isNativeApp || !showBanner) return null;

  return (
    <>
      <div className="bg-orange-50 dark:bg-gradient-to-r dark:from-orange-950 dark:via-slate-900 dark:to-amber-950 text-slate-900 dark:text-white text-xs px-3 sm:px-4 py-1.5 sm:py-2 border-b border-orange-200 dark:border-orange-500/20 shadow-2xs dark:shadow-inner transition-colors">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 truncate">
            <span className="p-1 rounded-md sm:rounded-lg bg-orange-100 dark:bg-orange-600/30 text-orange-600 dark:text-orange-400 shrink-0">
              <Smartphone className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </span>
            <span className="font-bold text-slate-900 dark:text-slate-100 text-[11px] sm:text-xs truncate">
              ShortEdge App
            </span>
            <span className="text-slate-600 dark:text-slate-300 hidden sm:inline text-xs">
              · On-demand home services, multi-vendor quotes &amp; daily essentials
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Enable Notifications Button */}
            {!notifGranted ? (
              <button
                onClick={handleEnableNotifications}
                className="hidden xs:flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-bold transition-all text-[11px] active:scale-95"
              >
                <Bell className="w-3 h-3" />
                <span>Alerts</span>
              </button>
            ) : (
              <button
                onClick={() => DeviceSensorService.playChime('sos')}
                className="hidden xs:flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-600/20 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/30 font-bold transition-all text-[10px]"
                title="Test Sound Siren"
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span>Alerts On</span>
              </button>
            )}

            {/* Install PWA / App Button */}
            <button
              onClick={handleInstallClick}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 text-white font-bold transition-all shadow-sm active:scale-95 text-[11px]"
            >
              <Download className="w-3 h-3" />
              <span>Get App</span>
            </button>

            <button
              onClick={() => {
                setShowBanner(false);
                try { localStorage.setItem('shortedge_hide_client_banner', 'true'); } catch (e) {}
              }}
              className="p-1 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <InstallModal
        isOpen={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        deferredPrompt={deferredPrompt}
        onInstallDirect={handleInstallClick}
      />
    </>
  );
}
