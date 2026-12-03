'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import VendorHeader from '../components/VendorHeader';
import SosDispatchesFeed from '../components/SosDispatchesFeed';
import VendorInstallAppBanner from '../components/VendorInstallAppBanner';
import VendorPermissionsModal from '../components/VendorPermissionsModal';
import { useVendorAuth } from '../context/VendorAuthContext';

const TabSkeleton = () => (
  <div className="h-48 rounded-3xl bg-slate-200/70 dark:bg-slate-800/60 animate-pulse" />
);

const QuoteRequestsFeed = dynamic(() => import('../components/QuoteRequestsFeed'), { loading: TabSkeleton });
const SubscriptionManager = dynamic(() => import('../components/SubscriptionManager'), { loading: TabSkeleton });
const EarningsSummary = dynamic(() => import('../components/EarningsSummary'), { loading: TabSkeleton });
const VendorProfileView = dynamic(() => import('../components/VendorProfileView'), { loading: TabSkeleton });
const VendorProductCatalog = dynamic(() => import('../components/VendorProductCatalog'), { loading: TabSkeleton });
const VendorChatModal = dynamic(() => import('../components/VendorChatModal'), { ssr: false });
const VendorAuthModal = dynamic(() => import('../components/VendorAuthModal'), { ssr: false });
const VendorProfileDrawer = dynamic(() => import('../components/VendorProfileDrawer'), { ssr: false });

export default function VendorHomePage() {
  const { vendor, toggleOnline, t } = useVendorAuth();
  const [activeTab, setActiveTabState] = useState<string>('dispatches');
  const [chatOpen, setChatOpenState] = useState(false);
  const [chatContext, setChatContext] = useState<any>(null);

  // Vendor Account Modals
  const [authModalOpen, setAuthModalOpenState] = useState(false);
  const [profileDrawerOpen, setProfileDrawerOpenState] = useState(false);

  // Live refs for back navigation
  const activeTabRef = useRef(activeTab);
  const chatOpenRef = useRef(chatOpen);
  const authModalOpenRef = useRef(authModalOpen);
  const profileDrawerOpenRef = useRef(profileDrawerOpen);

  activeTabRef.current = activeTab;
  chatOpenRef.current = chatOpen;
  authModalOpenRef.current = authModalOpen;
  profileDrawerOpenRef.current = profileDrawerOpen;

  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    if (typeof window !== 'undefined' && tab !== 'dispatches') {
      window.history.pushState({ tab }, '', window.location.pathname);
    }
  };

  const setChatOpen = (open: boolean) => {
    setChatOpenState(open);
    if (open && typeof window !== 'undefined') {
      window.history.pushState({ modal: 'chat' }, '', window.location.pathname);
    }
  };

  const setAuthModalOpen = (open: boolean) => {
    setAuthModalOpenState(open);
    if (open && typeof window !== 'undefined') {
      window.history.pushState({ modal: 'auth' }, '', window.location.pathname);
    }
  };

  const setProfileDrawerOpen = (open: boolean) => {
    setProfileDrawerOpenState(open);
    if (open && typeof window !== 'undefined') {
      window.history.pushState({ modal: 'profile' }, '', window.location.pathname);
    }
  };

  // Capacitor Native Back Button & Browser Swipe Back Navigation Handler
  useEffect(() => {
    let backListenerHandle: any = null;

    const setupCapacitorBack = async () => {
      try {
        const { App } = await import('@capacitor/app');
        backListenerHandle = await App.addListener('backButton', ({ canGoBack }) => {
          if (profileDrawerOpenRef.current) {
            setProfileDrawerOpenState(false);
            return;
          }
          if (authModalOpenRef.current) {
            setAuthModalOpenState(false);
            return;
          }
          if (chatOpenRef.current) {
            setChatOpenState(false);
            return;
          }
          if (activeTabRef.current !== 'dispatches') {
            setActiveTabState('dispatches');
            return;
          }
          if (canGoBack) {
            window.history.back();
          } else {
            App.exitApp();
          }
        });
      } catch (err) {
        // Web fallback
      }
    };

    setupCapacitorBack();

    // Standard Browser / WebView Gesture Swipe Back (popstate)
    const handlePopState = () => {
      if (profileDrawerOpenRef.current) {
        setProfileDrawerOpenState(false);
      } else if (authModalOpenRef.current) {
        setAuthModalOpenState(false);
      } else if (chatOpenRef.current) {
        setChatOpenState(false);
      } else if (activeTabRef.current !== 'dispatches') {
        setActiveTabState('dispatches');
      }
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      if (backListenerHandle) {
        backListenerHandle.remove();
      }
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const handleOpenChat = (context: any) => {
    setChatContext(context);
    setChatOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <VendorHeader
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onOpenProfileDrawer={() => setProfileDrawerOpen(true)}
      />

      {/* PWA Partner Mobile App Install & Siren Alerts Banner */}
      <VendorInstallAppBanner />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 pb-28 md:pb-8 space-y-4 sm:space-y-5">
        {/* Vendor Profile & Verification Summary Banner */}
        {!vendor ? (
          <div className="bg-gradient-to-br from-sky-50 via-white to-blue-50 dark:from-slate-900 dark:to-sky-950 rounded-3xl border border-sky-200 dark:border-sky-800/50 p-6 sm:p-8 text-slate-900 dark:text-white shadow-sm dark:shadow-xl space-y-4 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center font-black text-2xl text-white shadow-lg shadow-sky-500/30">
                🚀
              </div>
              <div>
                <h2 className="font-black text-xl tracking-tight text-slate-900 dark:text-white">ShortEdge Partner Console</h2>
                <p className="text-xs text-sky-700 dark:text-sky-200">24/7 Hyperlocal Network for Mechanics, Runners, Transporters & Pros</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Sign in with your registered phone number or onboard your shop to start receiving live SOS emergency dispatches, RFQ quotation bids, and daily subscriptions near your exact location.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white text-xs font-black shadow-lg shadow-sky-500/25 transition-all active:scale-95"
              >
                + Register New Business / Shop
              </button>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="px-5 py-2.5 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold transition-all active:scale-95"
              >
                Sign In with Mobile OTP
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 transition-colors">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-black text-base text-slate-900 dark:text-white">{vendor.businessName}</h2>
                <span className="text-[10px] font-mono font-black text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full border border-slate-200 dark:border-slate-700">
                  ID: SA-P-{vendor.id.replace(/-/g, '').slice(0, 10).toUpperCase()}
                </span>
                <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${
                  vendor.kycStatus === 'APPROVED'
                    ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                    : vendor.kycStatus === 'PENDING'
                    ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                    : 'bg-red-100 dark:bg-red-950/70 text-red-800 dark:text-red-300 border-red-300 dark:border-red-800'
                }`}>
                  {vendor.kycStatus === 'APPROVED'
                    ? (t.verifiedPro || '✓ Verified Pro')
                    : vendor.kycStatus === 'PENDING'
                    ? (t.kycPending || '⏳ KYC Pending')
                    : (t.actionNeeded || 'Action Needed')}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                📍 <strong className="text-slate-700 dark:text-slate-200">{vendor.city}</strong> • {vendor.address} • Coverage: <strong className="text-slate-700 dark:text-slate-200">{vendor.serviceRadiusKm} km</strong>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('catalog')}
                className="px-3.5 py-2 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-black shrink-0 transition-all flex items-center justify-center gap-1.5 active:scale-95 shadow-md shadow-orange-500/20"
              >
                <span>🍔 Products &amp; Menu Catalog (+ Add Dish)</span>
              </button>
              <button
                type="button"
                onClick={() => setProfileDrawerOpen(true)}
                className="px-3.5 py-2 rounded-2xl bg-slate-900 hover:bg-black dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-xs font-extrabold shrink-0 transition-all flex items-center justify-center gap-1.5 active:scale-95 shadow-sm"
              >
                {vendor.kycStatus === 'APPROVED'
                  ? (t.manageShopCity || '⚙️ Manage Shop & City')
                  : (t.viewUploadKyc || '🛡️ View Details & Upload KYC')}
              </button>
            </div>
          </div>
        )}

        {vendor && !vendor.isOnline && (
          <div className="bg-rose-50 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-700 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            <div className="flex items-start sm:items-center gap-2.5">
              <span className="text-lg shrink-0">🔴</span>
              <div>
                <p className="text-xs sm:text-sm font-black text-rose-900 dark:text-rose-200">
                  Your Shop is Currently Offline
                </p>
                <p className="text-[11px] font-medium text-rose-700 dark:text-rose-300">
                  Customers browsing in {vendor.city || 'your area'} may not receive instant dispatches or online orders while you are offline.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleOnline(true)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shrink-0 shadow-md shadow-emerald-600/25 active:scale-95 transition-all"
            >
              🟢 Go Online Now
            </button>
          </div>
        )}

        {activeTab === 'dispatches' && (
          <SosDispatchesFeed onOpenChat={handleOpenChat} />
        )}

        {activeTab === 'quotes' && (
          <QuoteRequestsFeed onOpenChat={handleOpenChat} />
        )}

        {activeTab === 'catalog' && (
          <VendorProductCatalog />
        )}

        {activeTab === 'subscriptions' && (
          <SubscriptionManager />
        )}

        {activeTab === 'earnings' && (
          <EarningsSummary />
        )}

        {/* Dedicated Full-Page Partner Profile & Workshop View (Zomato Partner Style) */}
        {activeTab === 'profile' && (
          <VendorProfileView
            onOpenLogin={() => setAuthModalOpen(true)}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        )}
      </main>

      {/* Real Mobile App Partner Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 px-1 sm:px-4 py-1.5 shadow-2xl flex flex-row items-center justify-around safe-bottom w-full max-w-full transition-colors">
        <button
          onClick={() => setActiveTab('dispatches')}
          className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-2xl transition-all ${
            activeTab === 'dispatches' ? 'text-red-600 dark:text-red-400 font-extrabold scale-105' : 'text-slate-500 dark:text-slate-400 font-medium hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <span className="text-lg sm:text-xl">🚨</span>
          <span className="text-[10px] sm:text-[11px] tracking-tight whitespace-nowrap sm:hidden">SOS</span>
          <span className="text-[11px] tracking-tight whitespace-nowrap hidden sm:inline">{t.sosFeedTab || 'SOS Feed'}</span>
        </button>

        <button
          onClick={() => setActiveTab('quotes')}
          className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-2xl transition-all ${
            activeTab === 'quotes' ? 'text-sky-600 dark:text-sky-400 font-extrabold scale-105' : 'text-slate-500 dark:text-slate-400 font-medium hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <span className="text-lg sm:text-xl">📋</span>
          <span className="text-[10px] sm:text-[11px] tracking-tight whitespace-nowrap">{t.rfqsTab || 'RFQs'}</span>
        </button>

        <button
          onClick={() => setActiveTab('catalog')}
          className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-2xl transition-all ${
            activeTab === 'catalog' ? 'text-orange-600 dark:text-orange-400 font-extrabold scale-105' : 'text-slate-500 dark:text-slate-400 font-medium hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <span className="text-lg sm:text-xl">🍔</span>
          <span className="text-[10px] sm:text-[11px] tracking-tight whitespace-nowrap sm:hidden">Menu</span>
          <span className="text-[11px] tracking-tight whitespace-nowrap hidden sm:inline">Products &amp; Menu</span>
        </button>

        <button
          onClick={() => setActiveTab('subscriptions')}
          className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-2xl transition-all ${
            activeTab === 'subscriptions' ? 'text-emerald-600 dark:text-emerald-400 font-extrabold scale-105' : 'text-slate-500 dark:text-slate-400 font-medium hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <span className="text-lg sm:text-xl">📦</span>
          <span className="text-[10px] sm:text-[11px] tracking-tight whitespace-nowrap sm:hidden">Orders</span>
          <span className="text-[11px] tracking-tight whitespace-nowrap hidden sm:inline">Orders &amp; Subs</span>
        </button>

        <button
          onClick={() => setActiveTab('earnings')}
          className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-2xl transition-all ${
            activeTab === 'earnings' ? 'text-amber-600 dark:text-amber-400 font-extrabold scale-105' : 'text-slate-500 dark:text-slate-400 font-medium hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <span className="text-lg sm:text-xl">💰</span>
          <span className="text-[10px] sm:text-[11px] tracking-tight whitespace-nowrap sm:hidden">Wallet</span>
          <span className="text-[11px] tracking-tight whitespace-nowrap hidden sm:inline">{t.earningsTab || 'Earnings'}</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-2xl transition-all ${
            activeTab === 'profile' ? 'text-sky-600 dark:text-sky-400 font-extrabold scale-105' : 'text-slate-500 dark:text-slate-400 font-medium hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <span className="text-lg sm:text-xl">⚙️</span>
          <span className="text-[10px] sm:text-[11px] tracking-tight whitespace-nowrap">{t.shopTab || 'Profile'}</span>
        </button>
      </nav>

      {/* Partner Onboarding / Login Modal */}
      <VendorAuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onCompleteToKyc={() => {
          setAuthModalOpen(false);
          setProfileDrawerOpen(true);
        }}
      />

      {/* Partner Business Settings Drawer */}
      <VendorProfileDrawer
        isOpen={profileDrawerOpen}
        onClose={() => setProfileDrawerOpen(false)}
        onOpenLogin={() => setAuthModalOpen(true)}
      />

      {/* In-App Negotiation Chat */}
      <VendorChatModal
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        context={chatContext}
      />

      <VendorPermissionsModal />
    </div>
  );
}
