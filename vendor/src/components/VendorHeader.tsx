'use client';

import React, { useState } from 'react';
import { useVendorAuth } from '../context/VendorAuthContext';
import { VENDOR_SUPPORTED_LANGUAGES, Language } from '../lib/i18n';
import ThemeAndFontToggle from './ThemeAndFontToggle';
import {
  Power,
  Globe,
  ShieldCheck,
  MapPin,
  ChevronDown,
  Building,
  UserPlus,
  KeyRound,
  BellRing,
  Sparkles
} from 'lucide-react';

interface VendorHeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAuthModal?: () => void;
  onOpenProfileDrawer?: () => void;
}

export default function VendorHeader({
  activeTab,
  setActiveTab,
  onOpenAuthModal,
  onOpenProfileDrawer
}: VendorHeaderProps) {
  const { vendor, lang, setLang, toggleOnline, toggleEmergency247, loginAsVendor } = useVendorAuth();
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const currentLang = VENDOR_SUPPORTED_LANGUAGES.find(l => l.code === lang) || VENDOR_SUPPORTED_LANGUAGES[0];

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Brand & Partner Identity */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1 sm:flex-initial">
          <div
            onClick={onOpenProfileDrawer}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center font-black text-base sm:text-lg text-white shadow-md shadow-sky-500/20 shrink-0 cursor-pointer hover:scale-105 active:scale-95 transition-transform"
          >
            {vendor?.businessName?.charAt(0) || 'SE'}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                onClick={onOpenProfileDrawer}
                className="font-black text-sm sm:text-base text-slate-900 dark:text-white hover:text-sky-600 dark:hover:text-sky-400 cursor-pointer truncate max-w-[140px] sm:max-w-xs transition-colors"
              >
                {vendor?.businessName || 'ShortEdge Partner'}
              </span>

              {vendor ? (
                <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border shrink-0 ${
                  vendor.kycStatus === 'APPROVED'
                    ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                    : 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700 animate-pulse'
                }`}>
                  KYC {vendor.kycStatus || 'APPROVED'}
                </span>
              ) : (
                <span className="hidden sm:inline-block text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-400 border border-sky-200 dark:border-sky-800">
                  Partner Portal
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenProfileDrawer}
              className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-300 flex items-center gap-1 font-semibold truncate max-w-[145px] sm:max-w-xs transition-colors"
              title="View & Edit Partner Profile"
            >
              <MapPin className="w-3 h-3 text-sky-600 dark:text-sky-400 shrink-0" />
              <span className="truncate">{vendor?.address || vendor?.city || 'Partner Network • Login'}</span>
              <ChevronDown className="w-2.5 h-2.5 text-slate-400 dark:text-slate-500 shrink-0" />
            </button>
          </div>
        </div>

        {/* Right: Controls & Toggles */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Light / Dark Mode & Font Scale Widget */}
          <div className="flex items-center">
            <ThemeAndFontToggle />
          </div>

          {/* Multilingual Selector (Hidden on mobile header, available in Profile tab) */}
          <div className="relative hidden sm:block">
            <button
              onClick={() => setLangMenuOpen(!langMenuOpen)}
              className="h-8 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1 transition-colors"
              title="Change Language"
            >
              <Globe className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>{currentLang.label}</span>
              <ChevronDown className="w-2.5 h-2.5 text-slate-400" />
            </button>

            {langMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-44 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  Select Language
                </div>
                {VENDOR_SUPPORTED_LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => {
                      setLang(l.code);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
                      lang === l.code ? 'text-sky-600 dark:text-sky-400 font-bold bg-sky-50 dark:bg-slate-800/60' : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span>{l.nativeLabel}</span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">{l.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Vendor Active Controls (When Logged In) */}
          {vendor ? (
            <>
              {/* Online / Offline Toggle */}
              <button
                onClick={() => toggleOnline(!vendor.isOnline)}
                className={`h-8 px-2.5 sm:px-3 rounded-xl text-xs font-black flex items-center gap-1.5 border transition-all active:scale-95 shadow-sm ${
                  vendor.isOnline
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-emerald-500/20'
                    : 'bg-rose-100 dark:bg-rose-950 hover:bg-rose-200 dark:hover:bg-rose-900 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-700 shadow-rose-500/10'
                }`}
                title={vendor.isOnline ? 'Go Offline' : 'Go Online'}
              >
                <Power className="w-3 h-3" />
                <span className="inline">{vendor.isOnline ? 'Online' : 'Offline'}</span>
              </button>

              {/* 24/7 SOS Alert Standby Toggle */}
              <button
                onClick={() => toggleEmergency247(!vendor.is24x7Emergency)}
                className={`h-8 px-2.5 sm:px-3 rounded-xl text-xs font-black flex items-center gap-1.5 border transition-all active:scale-95 shadow-sm ${
                  vendor.is24x7Emergency
                    ? 'bg-rose-600 hover:bg-rose-500 text-white border-rose-500 shadow-rose-500/20'
                    : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                }`}
                title="Toggle 24/7 Priority Emergency Standby"
              >
                <BellRing className="w-3 h-3" />
                <span className="hidden sm:inline">24/7 SOS</span>
              </button>

              {/* Profile / Settings Button */}
              <button
                onClick={onOpenProfileDrawer}
                className="h-8 w-8 sm:w-auto sm:px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                title="Partner Profile & Settings"
              >
                <Building className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span className="hidden md:inline">Settings</span>
              </button>
            </>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="h-8 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-black flex items-center gap-1.5 shadow-md shadow-sky-600/20 transition-all active:scale-95"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Partner Login</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
