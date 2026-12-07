'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import SosSection, { SosModalType } from '../components/SosSection';
import CategoryGrid from '../components/CategoryGrid';
import InstallAppBanner from '../components/InstallAppBanner';
import PermissionsPromptModal from '../components/PermissionsPromptModal';

const TabSkeleton = () => (
  <div className="h-48 rounded-3xl bg-slate-200/70 dark:bg-slate-800/60 animate-pulse" />
);

const QuotesHub = dynamic(() => import('../components/QuotesHub'), { loading: TabSkeleton });
const CommerceSection = dynamic(() => import('../components/CommerceSection'), { loading: TabSkeleton });
const OrdersTracker = dynamic(() => import('../components/OrdersTracker'), { loading: TabSkeleton });
const SafetyAndDailyHub = dynamic(() => import('../components/SafetyAndDailyHub'), { loading: TabSkeleton });
const RidesSection = dynamic(() => import('../components/RidesSection'), { loading: TabSkeleton });
const CustomerAccountView = dynamic(() => import('../components/CustomerAccountView'), { loading: TabSkeleton });
const ChatModal = dynamic(() => import('../components/ChatModal'), { ssr: false });
const AuthModal = dynamic(() => import('../components/AuthModal'), { ssr: false });
const ProfileDrawer = dynamic(() => import('../components/ProfileDrawer'), { ssr: false });
const CityAreaModal = dynamic(() => import('../components/CityAreaModal'), { ssr: false });
const FoodDeliveryModal = dynamic(() => import('../components/FoodDeliveryModal'), { ssr: false });
import {
  FileText,
  ShoppingBag,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Clock,
  CheckCircle2,
  PhoneCall,
  MapPin,
  TrendingUp
} from 'lucide-react';

export default function HomePage() {
  const { userCoords, t } = useAuth();
  const [activeTab, setActiveTabState] = useState<string>('explore');
  const [sosModal, setSosModalState] = useState<SosModalType>(null);

  // Engine B (RFQ) Preselected State
  const [rfqPreselectedCategory, setRfqPreselectedCategory] = useState<string | null>(null);
  const [rfqPreselectedTitle, setRfqPreselectedTitle] = useState<string | null>(null);

  // Engine C (Commerce) Sub-Tab State
  const [commerceInitialSubTab, setCommerceInitialSubTab] = useState<'catalog' | 'subscriptions'>('subscriptions');
  const [triggerSubModal, setTriggerSubModal] = useState<boolean>(false);

  // Customer Account & Profile Modals
  const [authModalOpen, setAuthModalOpenState] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [profileDrawerOpen, setProfileDrawerOpenState] = useState(false);
  const [cityModalOpen, setCityModalOpenState] = useState(false);
  const [foodModalOpen, setFoodModalOpenState] = useState(false);

  // In-App Chat Modal Context
  const [chatOpen, setChatOpenState] = useState(false);
  const [chatContext, setChatContext] = useState<any>(null);

  // Keep live references for hardware backButton and popstate handlers
  const activeTabRef = useRef(activeTab);
  const sosModalRef = useRef(sosModal);
  const authModalOpenRef = useRef(authModalOpen);
  const profileDrawerOpenRef = useRef(profileDrawerOpen);
  const cityModalOpenRef = useRef(cityModalOpen);
  const foodModalOpenRef = useRef(foodModalOpen);
  const chatOpenRef = useRef(chatOpen);

  activeTabRef.current = activeTab;
  sosModalRef.current = sosModal;
  authModalOpenRef.current = authModalOpen;
  profileDrawerOpenRef.current = profileDrawerOpen;
  cityModalOpenRef.current = cityModalOpen;
  foodModalOpenRef.current = foodModalOpen;
  chatOpenRef.current = chatOpen;

  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    if (typeof window !== 'undefined' && tab !== 'explore') {
      window.history.pushState({ tab }, '', window.location.pathname);
    }
  };

  const setSosModal = (modal: SosModalType) => {
    setSosModalState(modal);
    if (modal && typeof window !== 'undefined') {
      window.history.pushState({ modal: 'sos', type: modal }, '', window.location.pathname);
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

  const setCityModalOpen = (open: boolean) => {
    setCityModalOpenState(open);
    if (open && typeof window !== 'undefined') {
      window.history.pushState({ modal: 'city' }, '', window.location.pathname);
    }
  };

  const setFoodModalOpen = (open: boolean) => {
    setFoodModalOpenState(open);
    if (open && typeof window !== 'undefined') {
      window.history.pushState({ modal: 'food' }, '', window.location.pathname);
    }
  };

  // Capacitor Native Back Button & Browser Swipe Back Navigation Handler
  useEffect(() => {
    let backListenerHandle: any = null;

    const setupCapacitorBack = async () => {
      try {
        const { App } = await import('@capacitor/app');
        backListenerHandle = await App.addListener('backButton', ({ canGoBack }) => {
          if (foodModalOpenRef.current) {
            setFoodModalOpenState(false);
            return;
          }
          if (sosModalRef.current) {
            setSosModalState(null);
            return;
          }
          if (chatOpenRef.current) {
            setChatOpenState(false);
            return;
          }
          if (authModalOpenRef.current) {
            setAuthModalOpenState(false);
            return;
          }
          if (profileDrawerOpenRef.current) {
            setProfileDrawerOpenState(false);
            return;
          }
          if (cityModalOpenRef.current) {
            setCityModalOpenState(false);
            return;
          }
          if (activeTabRef.current !== 'explore') {
            setActiveTabState('explore');
            return;
          }
          if (canGoBack) {
            window.history.back();
          } else {
            App.exitApp();
          }
        });
      } catch (err) {
        // Plain web fallback
      }
    };

    setupCapacitorBack();

    // Standard Browser / WebView Gesture Swipe Back (popstate)
    const handlePopState = () => {
      if (foodModalOpenRef.current) {
        setFoodModalOpenState(false);
      } else if (sosModalRef.current) {
        setSosModalState(null);
      } else if (chatOpenRef.current) {
        setChatOpenState(false);
      } else if (authModalOpenRef.current) {
        setAuthModalOpenState(false);
      } else if (profileDrawerOpenRef.current) {
        setProfileDrawerOpenState(false);
      } else if (cityModalOpenRef.current) {
        setCityModalOpenState(false);
      } else if (activeTabRef.current !== 'explore') {
        setActiveTabState('explore');
      }
    };

    window.addEventListener('popstate', handlePopState);

    const handleRequireAuth = (ev: any) => {
      const msg = ev?.detail?.message || 'Please sign in to continue.';
      setAuthNotice(msg);
      setAuthModalOpenState(true);
      setTimeout(() => setAuthNotice(null), 5000);
    };
    window.addEventListener('shortedge:require-auth', handleRequireAuth);

    return () => {
      if (backListenerHandle) {
        backListenerHandle.remove();
      }
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('shortedge:require-auth', handleRequireAuth);
    };
  }, []);

  const handleOpenChat = (context: any) => {
    setChatContext(context);
    setChatOpen(true);
  };

  const handleDispatchCreated = (dispatch: any) => {
    // Switch to orders tracker view so customer immediately sees their start OTP and matching status!
    setActiveTab('orders');
  };

  const handleSelectCategory = (category: any) => {
    if (category.slug === 'emergency-fuel') {
      setSosModal('fuel');
    } else if (category.slug === 'roadside-puncture') {
      setSosModal('puncture');
    } else if (category.slug === 'emergency-pharmacy') {
      setSosModal('pharmacy');
    } else if (category.slug === 'local-genie' || category.slug === 'genie-pickup-drop') {
      setSosModal('genie');
    } else if (category.slug === 'goods-auto-booking') {
      setSosModal('truck');
    } else if (category.slug === 'passenger-auto') {
      setActiveTab('rides');
    } else if (category.slug === 'heavy-commercial-truck') {
      setSosModal('heavy_truck');
    } else if (category.slug === 'acting-drivers') {
      setSosModal('driver');
    } else if (category.slug === 'electrician-services') {
      setSosModal('electrician');
    } else if (category.slug === 'plumbing-services') {
      setSosModal('plumber');
    } else if (category.engineType === 'ENGINE_B_QUOTE') {
      setRfqPreselectedCategory(category.slug);
      setRfqPreselectedTitle(`${category.name} - Request for Quotations`);
      setActiveTab('quotes');
    } else if (
      category.slug === 'food-delivery' ||
      category.slug === 'home-tiffin-dabba' ||
      category.slug === 'home-bakes-cakes'
    ) {
      setFoodModalOpen(true);
    } else if (category.slug === 'kirana-grocery' || category.slug === 'homemade-pickles-snacks') {
      setCommerceInitialSubTab('catalog');
      setTriggerSubModal(false);
      setActiveTab('commerce');
    } else if (category.slug === 'daily-subscriptions') {
      setCommerceInitialSubTab('subscriptions');
      setTriggerSubModal(true);
      setActiveTab('commerce');
    } else if (category.engineType?.startsWith('ENGINE_C')) {
      setCommerceInitialSubTab('catalog');
      setTriggerSubModal(false);
      setActiveTab('commerce');
    }
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-orange-500 selection:text-white bg-slate-50/60 dark:bg-slate-950">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        openSosModal={(type) => setSosModal(type as any)}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onOpenProfileDrawer={() => setProfileDrawerOpen(true)}
      />

      {/* PWA Mobile App Install Banner (compact) */}
      <InstallAppBanner />

      {authNotice && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-slate-900 dark:bg-orange-600 text-white px-4 py-2.5 rounded-2xl shadow-2xl text-xs font-bold flex items-center gap-2 border border-slate-700 dark:border-orange-400">
          <span>🔐 {authNotice}</span>
          <button onClick={() => setAuthNotice(null)} className="opacity-75 hover:opacity-100">✕</button>
        </div>
      )}

      <div className="flex-1 w-full">
        <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-3 sm:py-5 pb-28 md:pb-8 space-y-4 sm:space-y-6">
        {/* Dynamic View Switcher */}
        {activeTab === 'explore' && (
          <div className="space-y-4 sm:space-y-6">
            {/* Active Location Bar with Quick City/Area Switcher + Safety Hub Shortcut */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs transition-colors">
              <div className="flex items-center gap-2 text-xs">
                <span className="w-7 h-7 rounded-xl bg-orange-100 dark:bg-orange-950/70 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </span>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Showing Services Available In
                  </span>
                  <span className="font-extrabold text-slate-900 dark:text-white">
                    {userCoords?.address || 'Current Location'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('safety')}
                  className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold transition-colors shadow-xs"
                >
                  🛡️ Safety &amp; Daily
                </button>
                <button
                  type="button"
                  onClick={() => setCityModalOpen(true)}
                  className="px-3 py-1.5 rounded-xl bg-orange-50 dark:bg-orange-950/50 hover:bg-orange-100 dark:hover:bg-orange-900/60 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800 text-xs font-extrabold transition-colors"
                >
                  Change City / Area
                </button>
              </div>
            </div>

            {/* Top Quick SOS Emergency Cards */}
            <SosSection
              onDispatchCreated={handleDispatchCreated}
              sosModal={sosModal}
              setSosModal={setSosModal}
            />

            {/* All Local Services Category Grid */}
            <CategoryGrid
              onSelectCategory={handleSelectCategory}
              openSosModal={(type) => setSosModal(type)}
            />

            {/* Clean, Non-Intrusive Engine Highlights (Urban Company style cards) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {/* Quotes Teaser Card */}
              <div
                onClick={() => setActiveTab('quotes')}
                className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-3xl p-5 text-white border border-indigo-800/50 shadow-md hover:shadow-xl transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                      Multi-Vendor Bidding
                    </span>
                    <Sparkles className="w-4 h-4 text-indigo-400 group-hover:rotate-12 transition-transform" />
                  </div>
                  <h3 className="font-black text-lg sm:text-xl tracking-tight">
                    Get Free Contractor Quotes
                  </h3>
                  <p className="text-xs text-indigo-200/80 mt-1 line-clamp-2">
                    Compare side-by-side bids for House Painting, Custom Carpentry, Modular Kitchens & Car Denting from verified local body shops.
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-indigo-800/60 flex items-center justify-between text-xs font-bold text-indigo-300 group-hover:text-white transition-colors">
                  <span>Post RFQ & Receive 3+ Quotes</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Daily Commerce Teaser Card */}
              <div
                onClick={() => setActiveTab('commerce')}
                className="bg-gradient-to-br from-emerald-950 to-slate-900 rounded-3xl p-5 text-white border border-emerald-800/50 shadow-md hover:shadow-xl transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                      Doorstep Subscriptions
                    </span>
                    <Sparkles className="w-4 h-4 text-emerald-400 group-hover:rotate-12 transition-transform" />
                  </div>
                  <h3 className="font-black text-lg sm:text-xl tracking-tight">
                    Daily 20L Water & Milk Delivery
                  </h3>
                  <p className="text-xs text-emerald-200/80 mt-1 line-clamp-2">
                    Automated 6:00 AM – 8:00 AM doorstep delivery of 20L mineral water cans and farm-fresh milk packets with holiday pause.
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-emerald-800/60 flex items-center justify-between text-xs font-bold text-emerald-300 group-hover:text-white transition-colors">
                  <span>Explore Daily Plans & Kirana</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>

            {/* Why ShortEdge / Local Trust & Safety Guarantee Banner */}
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-700 shadow-sm space-y-4 transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-700">
                <div>
                  <h3 className="font-black text-sm sm:text-base text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Why 15,000+ {userCoords?.city || 'Local'} Residents Rely on ShortEdge</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Hyperlocal operations backed by police-verified partners, 4-digit start OTPs, and escrow guarantees.
                  </p>
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                  {userCoords?.city || 'City'} Hub
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700/60 space-y-1">
                  <span className="text-lg">⚡</span>
                  <h4 className="font-extrabold text-slate-900 dark:text-white text-xs">Fast Doorstep Arrival</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">Verified local electricians, plumbers, runners & mechanics arrive in 20-30 mins.</p>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700/60 space-y-1">
                  <span className="text-lg">🛡️</span>
                  <h4 className="font-extrabold text-slate-900 dark:text-white text-xs">Escrow Shield</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">10% advance deposit held safely until you inspect completed work.</p>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700/60 space-y-1">
                  <span className="text-lg">👮</span>
                  <h4 className="font-extrabold text-slate-900 dark:text-white text-xs">Police Verified</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">All local partners, mechanics, drivers, and painters background verified.</p>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700/60 space-y-1">
                  <span className="text-lg">🔒</span>
                  <h4 className="font-extrabold text-slate-900 dark:text-white text-xs">OTP Handshake</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">Zero billing surprises. Service starts only with your 4-digit secret OTP.</p>
                </div>
              </div>
            </div>

            {/* Verified Customer Stories Carousel/Grid */}
            <div className="bg-slate-50/80 dark:bg-slate-800/80 rounded-3xl p-5 border border-slate-200 dark:border-slate-700 space-y-3 transition-colors">
              <div className="flex items-center justify-between">
                <h4 className="font-black text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Real Customer Stories from {userCoords?.area || userCoords?.city || 'Your Area'}</span>
                </h4>
                <span className="text-xs text-amber-600 font-black">⭐ 4.9/5 Rating</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between text-amber-500 font-bold text-xs">
                    <span>⭐⭐⭐⭐⭐</span>
                    <span className="text-slate-400 text-[10px]">100ft Road</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed italic">
                    &ldquo;My car stalled near the flyover at 11 PM. Sharma Roadside runner reached in 12 minutes with 3L petrol. Truly a lifesaver!&rdquo;
                  </p>
                  <span className="font-bold text-slate-900 dark:text-white block text-[11px]">— Rahul S., Honda City Owner</span>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between text-amber-500 font-bold text-xs">
                    <span>⭐⭐⭐⭐⭐</span>
                    <span className="text-slate-400 text-[10px]">CMH Road</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed italic">
                    &ldquo;Posted my 3BHK painting requirement and got 2 competitive quotes. Saved ₹5,000 using the escrow rate comparison matrix.&rdquo;
                  </p>
                  <span className="font-bold text-slate-900 dark:text-white block text-[11px]">— Priya I., Homeowner</span>
                </div>

                <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between text-amber-500 font-bold text-xs">
                    <span>⭐⭐⭐⭐⭐</span>
                    <span className="text-slate-400 text-[10px]">Koramangala</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed italic">
                    &ldquo;Daily 20L Bisleri water can arrives at 6:30 AM before I wake up. Paused it for 4 days during my Goa trip with zero hassle.&rdquo;
                  </p>
                  <span className="font-bold text-slate-900 dark:text-white block text-[11px]">— Karthik M., Daily Subscriber</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Dedicated Rides Tab (Bike, Scooter, Auto, Car) */}
        {activeTab === 'rides' && (
          <RidesSection onDispatchCreated={handleDispatchCreated} />
        )}

        {/* Dedicated Quotes Hub View */}
        {activeTab === 'quotes' && (
          <QuotesHub
            onOpenChat={handleOpenChat}
            targetCategorySlug={rfqPreselectedCategory}
            targetCategoryTitle={rfqPreselectedTitle}
            onClearTargetCategory={() => {
              setRfqPreselectedCategory(null);
              setRfqPreselectedTitle(null);
            }}
          />
        )}

        {/* Dedicated Commerce & Subscriptions View */}
        {activeTab === 'commerce' && (
          <CommerceSection
            initialSubTab={commerceInitialSubTab}
            triggerSubModal={triggerSubModal}
          />
        )}

        {/* Dedicated Orders & Live Tracking View */}
        {activeTab === 'orders' && (
          <OrdersTracker onOpenChat={handleOpenChat} />
        )}

        {/* Personal Safety SOS, Medical ID & Day-to-Day Activity Hub */}
        {activeTab === 'safety' && (
          <SafetyAndDailyHub />
        )}

        {/* Dedicated Full-Page Account & Profile View (Zomato / Blinkit Style) */}
        {activeTab === 'account' && (
          <CustomerAccountView
            onOpenLogin={() => setAuthModalOpen(true)}
            onNavigateTab={(tab) => setActiveTab(tab)}
            onOpenChat={() => {
              setChatContext({ type: 'support', title: '24/7 Customer Care' });
              setChatOpen(true);
            }}
          />
        )}
      </main>

      {/* Real Mobile App Bottom Navigation Bar */}
      <nav className="fixed md:hidden bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200/90 dark:border-slate-800 px-2 py-1.5 shadow-2xl flex flex-row items-center justify-around safe-bottom w-full max-w-full">
        <button
          onClick={() => setActiveTab('explore')}
          className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all ${
            activeTab === 'explore' ? 'text-orange-600 font-black scale-105' : 'text-slate-500 font-medium'
          }`}
        >
          <span className="text-xl">⚡</span>
          <span className="text-[11px] truncate max-w-[70px]">{t.servicesTab || 'Services'}</span>
        </button>

        <button
          onClick={() => setActiveTab('quotes')}
          className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all ${
            activeTab === 'quotes' ? 'text-orange-600 font-black scale-105' : 'text-slate-500 font-medium'
          }`}
        >
          <span className="text-xl">📝</span>
          <span className="text-[11px] truncate max-w-[70px]">{t.quotesTab || 'Quotes'}</span>
        </button>

        <button
          onClick={() => setActiveTab('rides')}
          className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all ${
            activeTab === 'rides' ? 'text-orange-600 font-black scale-105' : 'text-slate-500 font-medium'
          }`}
        >
          <span className="text-xl">🚗</span>
          <span className="text-[11px] truncate max-w-[70px]">{t.ridesTab || 'Rides'}</span>
        </button>

        <button
          onClick={() => setActiveTab('commerce')}
          className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all ${
            activeTab === 'commerce' ? 'text-orange-600 font-black scale-105' : 'text-slate-500 font-medium'
          }`}
        >
          <span className="text-xl">🛒</span>
          <span className="text-[11px] truncate max-w-[70px]">{t.kiranaTab || 'Kirana'}</span>
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all ${
            activeTab === 'orders' ? 'text-orange-600 font-black scale-105' : 'text-slate-500 font-medium'
          }`}
        >
          <span className="text-xl">📦</span>
          <span className="text-[11px] truncate max-w-[70px]">{t.ordersTab || 'Orders'}</span>
        </button>

        <button
          onClick={() => setActiveTab('safety')}
          className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all ${
            activeTab === 'safety' ? 'text-rose-600 font-black scale-105' : 'text-slate-500 font-medium'
          }`}
        >
          <span className="text-xl">🛡️</span>
          <span className="text-[11px] truncate max-w-[70px]">Safety</span>
        </button>

        <button
          onClick={() => setActiveTab('account')}
          className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all ${
            activeTab === 'account' ? 'text-orange-600 font-black scale-105' : 'text-slate-500 font-medium'
          }`}
        >
          <span className="text-xl">👤</span>
          <span className="text-[11px] truncate max-w-[70px]">{t.accountTab || 'Account'}</span>
        </button>
      </nav>
      </div>

      {/* Customer Modals */}
      <ChatModal
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        context={chatContext}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />

      <ProfileDrawer
        isOpen={profileDrawerOpen}
        onClose={() => setProfileDrawerOpen(false)}
        onOpenLogin={() => {
          setProfileDrawerOpen(false);
          setAuthModalOpen(true);
        }}
      />

      <CityAreaModal
        isOpen={cityModalOpen}
        onClose={() => setCityModalOpen(false)}
      />

      {/* Zomato / Swiggy Style Food & Restaurant Delivery Modal */}
      <FoodDeliveryModal
        isOpen={foodModalOpen}
        onClose={() => setFoodModalOpen(false)}
        onOrderPlaced={() => setActiveTab('orders')}
      />

      <PermissionsPromptModal />
    </div>
  );
}
