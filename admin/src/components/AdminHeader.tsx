'use client';

import React from 'react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { ShieldCheck, Activity, Users, ShoppingBag, FileText, Settings, RefreshCw, Cpu, LogOut } from 'lucide-react';

interface AdminHeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function AdminHeader({ activeTab, setActiveTab }: AdminHeaderProps) {
  const { adminUser, stats, refreshStats, logout } = useAdminAuth();

  return (
    <header className="sticky top-0 z-40 bg-slate-950 text-white border-b border-slate-800 shadow-xl">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center font-black text-base sm:text-lg shadow-md shadow-violet-500/20">
              SE
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-extrabold text-sm sm:text-lg tracking-tight">
                  ShortEdge Command
                </h1>
                <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded-full bg-violet-900/60 text-violet-300 border border-violet-700">
                  Admin
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Hyperlocal Operations &amp; City Dispatch Control
              </p>
            </div>
          </div>

          {/* Mobile Refresh Button */}
          <button
            onClick={refreshStats}
            className="md:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
            title="Refresh"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Live Counters + Quick System Core Pill */}
        <div className="flex items-center justify-between sm:justify-start gap-2 text-xs overflow-x-auto scrollbar-none">
          <div className="bg-slate-900 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl border border-slate-800 flex-1 sm:flex-initial text-center sm:text-left">
            <span className="text-slate-400 block text-[9px] sm:text-[10px]">Active Dispatches</span>
            <span className="font-black text-emerald-400 text-xs sm:text-sm">{stats?.activeDispatches || 0} Live</span>
          </div>

          <div className="bg-slate-900 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl border border-slate-800 flex-1 sm:flex-initial text-center sm:text-left">
            <span className="text-slate-400 block text-[9px] sm:text-[10px]">Open RFQs</span>
            <span className="font-black text-blue-400 text-xs sm:text-sm">{stats?.openRfqs || 0} Open</span>
          </div>

          <div className="bg-slate-900 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl border border-slate-800 flex-1 sm:flex-initial text-center sm:text-left">
            <span className="text-slate-400 block text-[9px] sm:text-[10px]">KYC Queue</span>
            <span className="font-black text-amber-400 text-xs sm:text-sm">{stats?.pendingKyc || 0} Pending</span>
          </div>

          {/* Direct System Core Live Pill */}
          <button
            onClick={() => setActiveTab('core')}
            className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition-all text-xs font-bold ${
              activeTab === 'core'
                ? 'bg-violet-600 border-violet-500 text-white shadow-md shadow-violet-600/30'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
            }`}
            title="System Core Telemetry (CPU, GPU, DB, Redis, Clicks)"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="hidden sm:inline">System Core</span>
            <span className="sm:hidden">Core</span>
          </button>

          <button
            onClick={refreshStats}
            className="hidden md:block p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Refresh Stats"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={logout}
            className="p-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 border border-rose-800/60 text-rose-300 hover:text-white transition-colors flex items-center gap-1 text-xs font-bold"
            title={`Sign out (${adminUser?.name || 'Admin'})`}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Sign Out</span>
          </button>
        </div>
      </div>

      {/* Desktop Tabs Header (Hidden on Mobile, handled by Bottom Nav) */}
      <div className="hidden md:flex flex-wrap max-w-7xl mx-auto px-4 sm:px-6 items-center gap-1 text-[11px] font-extrabold pb-0">
        {[
          { id: 'kyc', label: 'Vendor KYC Approvals', icon: '🛡️' },
          { id: 'dispatches', label: 'Live Operations & Map', icon: '🗺️' },
          { id: 'operations', label: 'Orders, RFQs & Subs', icon: '📦', badge: 'OPS' },
          { id: 'customers', label: 'Customer Database', icon: '👥' },
          { id: 'vendors', label: 'Vendor Roster & Fleet', icon: '🏪' },
          { id: 'categories', label: 'Category & Fees Manager', icon: '⚙️' },
          { id: 'financials', label: 'Financials & Gateways', icon: '💳', badge: 'LEDGER' },
          { id: 'core', label: 'System Core', icon: '🖥️', badge: 'LIVE' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-2 px-2.5 border-b-2 whitespace-nowrap transition-all flex items-center gap-1 ${
              activeTab === tab.id
                ? 'border-violet-500 text-violet-300 bg-slate-900/80 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
            {tab.badge && (
              <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>
    </header>
  );
}
