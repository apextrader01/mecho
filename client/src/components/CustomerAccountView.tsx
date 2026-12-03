'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { detectDeviceLocation } from '../lib/location';
import { apiRequest } from '../lib/api';
import ThemeAndFontToggle from './ThemeAndFontToggle';
import WalletDrawer from './WalletDrawer';
import {
  User,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  LogOut,
  Save,
  CheckCircle2,
  Clock,
  Sparkles,
  ShoppingBag,
  FileText,
  Fuel,
  Edit2,
  Wallet,
  Zap,
  ChevronRight,
  Compass,
  ArrowRight,
  Headphones,
  Globe,
  Truck,
  ExternalLink
} from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../lib/i18n';

interface CustomerAccountViewProps {
  onOpenLogin: () => void;
  onNavigateTab: (tab: string) => void;
  onOpenChat?: () => void;
}

export default function CustomerAccountView({
  onOpenLogin,
  onNavigateTab,
  onOpenChat
}: CustomerAccountViewProps) {
  const { user, logout, updateProfile, refreshUser, userCoords, setUserCoords, lang, setLang, t } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [address, setAddress] = useState(userCoords.address);
  const [saving, setSaving] = useState(false);
  const [detectingGps, setDetectingGps] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [showWallet, setShowWallet] = useState(false);
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    setStatusMsg(null);
    try {
      const res = await apiRequest('/auth/delete-account', { method: 'POST' });
      if (res.success) {
        setConfirmDeleteOpen(false);
        logout();
      } else {
        setStatusMsg(res.error || 'Unable to delete account right now.');
      }
    } catch (err: any) {
      setStatusMsg(err?.message || 'Unable to delete account right now.');
    } finally {
      setDeletingAccount(false);
    }
  };

  const fetchLiveWallet = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('shortedge_token') : null;
    if (!token) {
      setWalletBalance(null);
      return;
    }
    try {
      const res = await apiRequest('/wallet');
      if (res.success && res.wallet) {
        setWalletBalance(res.wallet.balance);
      }
    } catch (err) {
      console.warn('Failed to fetch wallet:', err);
    }
  };

  useEffect(() => {
    fetchLiveWallet();
  }, [showWallet, user?.id]);

  const currentLang = SUPPORTED_LANGUAGES.find(l => l.code === lang) || SUPPORTED_LANGUAGES[0];

  const handleDetectGps = async () => {
    setDetectingGps(true);
    setStatusMsg(null);
    try {
      const loc = await detectDeviceLocation();
      setUserCoords(loc);
      setAddress(loc.address);
      setStatusMsg(`📍 Live GPS detected: ${loc.address}`);
    } catch (err: any) {
      setStatusMsg('Could not detect GPS. Please ensure location is enabled in device settings.');
    } finally {
      setDetectingGps(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    const res = await updateProfile({
      name,
      email: email || undefined
    });

    if (address !== userCoords.address) {
      setUserCoords({
        ...userCoords,
        address
      });
    }

    setSaving(false);
    if (res.success) {
      setStatusMsg('Profile updated successfully!');
      setEditing(false);
    } else {
      setStatusMsg(res.error || 'Failed to update profile');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-12 animate-in fade-in duration-150">
      {/* 1. Header Profile Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 text-white rounded-3xl p-5 sm:p-6 shadow-xl relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

        {user ? (
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-400 p-0.5 shadow-lg flex items-center justify-center text-white text-2xl font-black">
                {user.name ? user.name.slice(0, 2).toUpperCase() : 'SE'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-black text-xl text-white tracking-tight">
                    {user.name || 'ShortEdge Member'}
                  </h2>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-orange-500/20 text-orange-300 border border-orange-500/30 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    Verified
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300 mt-1">
                  {user.phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-orange-400" />
                      {user.phone}
                    </span>
                  )}
                  {user.email && (
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-orange-400" />
                      {user.email}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={() => setEditing(!editing)}
              className="self-start sm:self-auto px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white transition-all flex items-center gap-1.5 active:scale-95"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>{editing ? 'Cancel' : 'Edit Profile'}</span>
            </button>
          </div>
        ) : (
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-2xl">
                👤
              </div>
              <div>
                <h2 className="font-black text-lg text-white">Guest Customer</h2>
                <p className="text-xs text-slate-400">Sign in to track orders, saved addresses &amp; wallet cashbacks</p>
              </div>
            </div>
            <button
              onClick={onOpenLogin}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-extrabold text-xs shadow-md active:scale-95 transition-all flex items-center gap-1.5"
            >
              <span>Login / Sign Up</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Status feedback */}
      {statusMsg && (
        <div className="p-3.5 rounded-2xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 text-xs font-semibold text-orange-900 dark:text-orange-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* 2. ShortEdge Pay / Wallet Card */}
      <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 text-white rounded-3xl p-5 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 relative overflow-hidden">
        <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-orange-100">
            <Wallet className="w-4 h-4" />
            <span>ShortEdge Pay Balance</span>
          </div>
          <div className="text-2xl sm:text-3xl font-black mt-1">
            ₹{walletBalance !== null ? walletBalance.toFixed(2) : (user?.walletBalance !== undefined ? user.walletBalance.toFixed(2) : '0.00')}
          </div>
          <span className="text-[11px] text-orange-100">Instant checkout • Zero bank OTP friction</span>
        </div>
        <button
          onClick={() => setShowWallet(true)}
          className="relative z-10 px-4 py-2 rounded-xl bg-white text-orange-700 hover:bg-orange-50 font-black text-xs shadow-sm active:scale-95 transition-all flex items-center gap-1.5"
        >
          <Zap className="w-3.5 h-3.5 fill-current" />
          <span>+ Add Money &amp; Passbook</span>
        </button>
      </div>

      {/* 3. Zomato / Blinkit Style Quick Action Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <button
          onClick={() => onNavigateTab('orders')}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-500 text-left transition-all shadow-xs flex flex-col justify-between group active:scale-95"
        >
          <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 flex items-center justify-center text-lg mb-2">
            📦
          </div>
          <div>
            <span className="font-black text-xs text-slate-900 dark:text-white block group-hover:text-orange-600 transition-colors">
              Your Orders
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">
              Food, Kirana &amp; SOS
            </span>
          </div>
        </button>

        <button
          onClick={() => onNavigateTab('quotes')}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-500 text-left transition-all shadow-xs flex flex-col justify-between group active:scale-95"
        >
          <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center text-lg mb-2">
            📋
          </div>
          <div>
            <span className="font-black text-xs text-slate-900 dark:text-white block group-hover:text-orange-600 transition-colors">
              Custom Quotes
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">
              Track Contractor RFQs
            </span>
          </div>
        </button>

        <button
          onClick={() => onNavigateTab('commerce')}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-500 text-left transition-all shadow-xs flex flex-col justify-between group active:scale-95"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-lg mb-2">
            🥛
          </div>
          <div>
            <span className="font-black text-xs text-slate-900 dark:text-white block group-hover:text-orange-600 transition-colors">
              Subscriptions
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">
              Daily Milk &amp; Water Can
            </span>
          </div>
        </button>

        <button
          onClick={() => {
            if (onOpenChat) onOpenChat();
          }}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-500 text-left transition-all shadow-xs flex flex-col justify-between group active:scale-95"
        >
          <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center text-lg mb-2">
            💬
          </div>
          <div>
            <span className="font-black text-xs text-slate-900 dark:text-white block group-hover:text-orange-600 transition-colors">
              24x7 Help Center
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">
              Live Chat &amp; Queries
            </span>
          </div>
        </button>
      </div>

      {/* 4. Edit Profile Form (if editing is open) */}
      {editing && user && (
        <form onSubmit={handleSaveProfile} className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3.5">
          <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
            <Edit2 className="w-4 h-4 text-orange-500" />
            <span>Update Personal Details</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Default Delivery Address</label>
              <button
                type="button"
                onClick={handleDetectGps}
                disabled={detectingGps}
                className="text-[11px] font-bold text-orange-600 dark:text-orange-400 flex items-center gap-1 hover:underline"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>{detectingGps ? 'Detecting...' : 'Detect Live GPS'}</span>
              </button>
            </div>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-black text-xs shadow-md active:scale-95 transition-all flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      )}

      {/* 5. App Preferences (Appearance & Language) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="font-black text-xs uppercase tracking-wider text-slate-400">
          Preferences &amp; Display
        </h3>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span className="font-black text-xs text-slate-900 dark:text-white block">Theme &amp; Font Size</span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Switch light/dark AMOLED mode or adjust text size</span>
          </div>
          <ThemeAndFontToggle />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="font-black text-xs text-slate-900 dark:text-white block">App Language</span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Selected: {currentLang.nativeLabel} ({currentLang.label})</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SUPPORTED_LANGUAGES.map((l) => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                  lang === l.code
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {l.nativeLabel}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 6. Partner Opportunity Banner */}
      <div className="bg-gradient-to-r from-sky-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-5 shadow-sm border border-sky-800/60 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-sky-500/20 text-sky-400 flex items-center justify-center text-2xl shrink-0">
            🛵
          </div>
          <div>
            <h4 className="font-black text-sm text-white">Join ShortEdge as a Partner</h4>
            <p className="text-xs text-sky-200/80">Register your shop, restaurant, auto, or vehicle fleet to receive dispatches</p>
          </div>
        </div>
        <a
          href="/vendor"
          className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-extrabold text-xs shadow-md whitespace-nowrap transition-all flex items-center gap-1 active:scale-95"
        >
          <span>Partner App</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* 7. Legal & Compliance Links */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="font-bold text-slate-500 dark:text-slate-400">Policies &amp; Account Safety</span>
        <div className="flex items-center gap-4 font-bold">
          <a href="/privacy" className="text-orange-600 hover:underline">
            Privacy Policy
          </a>
          <a href="/terms" className="text-orange-600 hover:underline">
            Terms of Service
          </a>
        </div>
      </div>

      {/* 8. Sign Out & Delete Account (if logged in) */}
      {user && (
        <div className="space-y-2.5">
          <button
            onClick={logout}
            className="w-full py-3.5 rounded-2xl bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-950/70 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 font-black text-xs transition-all flex items-center justify-center gap-2 active:scale-98"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out of Account</span>
          </button>

          {!confirmDeleteOpen ? (
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="w-full py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-rose-600 hover:border-rose-200 font-bold text-xs transition-all"
            >
              Delete Account &amp; Personal Data
            </button>
          ) : (
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 space-y-3">
              <p className="text-xs font-bold text-rose-800 dark:text-rose-200">
                Permanently delete your ShortEdge account? Active dispatches or orders must be completed first. This cannot be undone.
              </p>
              <div className="flex items-center gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteOpen(false)}
                  disabled={deletingAccount}
                  className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={deletingAccount}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black disabled:opacity-60"
                >
                  {deletingAccount ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Wallet Drawer integration */}
      <WalletDrawer
        isOpen={showWallet}
        onClose={() => {
          setShowWallet(false);
          fetchLiveWallet();
          refreshUser();
        }}
      />
    </div>
  );
}
