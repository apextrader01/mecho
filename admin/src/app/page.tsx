'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { useAdminAuth } from '../context/AdminAuthContext';
import AdminHeader from '../components/AdminHeader';
import AdminLoginScreen from '../components/AdminLoginScreen';
import KycVerificationTab from '../components/KycVerificationTab';
import AdminPermissionsModal from '../components/AdminPermissionsModal';

const TabSkeleton = () => <div className="h-48 rounded-3xl bg-slate-200/70 animate-pulse" />;

const LiveDispatchesTab = dynamic(() => import('../components/LiveDispatchesTab'), { loading: TabSkeleton });
const OperationsHubTab = dynamic(() => import('../components/OperationsHubTab'), { loading: TabSkeleton });
const CategoryManagerTab = dynamic(() => import('../components/CategoryManagerTab'), { loading: TabSkeleton });
const CustomerDirectoryTab = dynamic(() => import('../components/CustomerDirectoryTab'), { loading: TabSkeleton });
const VendorRosterTab = dynamic(() => import('../components/VendorRosterTab'), { loading: TabSkeleton });
const AdminCoreTab = dynamic(() => import('../components/AdminCoreTab'), { loading: TabSkeleton });
const FinancialCommandTab = dynamic(() => import('../components/FinancialCommandTab'), { loading: TabSkeleton });

export default function AdminHomePage() {
  const { adminUser, loading } = useAdminAuth();
  const [activeTab, setActiveTab] = useState<string>('kyc');

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300 text-xs font-bold">
        Verifying Admin Session...
      </div>
    );
  }

  if (!adminUser) {
    return <AdminLoginScreen />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50">
      <AdminHeader activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-28 md:pb-8">
        {activeTab === 'kyc' && <KycVerificationTab />}
        {activeTab === 'dispatches' && <LiveDispatchesTab />}
        {activeTab === 'operations' && <OperationsHubTab />}
        {activeTab === 'customers' && <CustomerDirectoryTab />}
        {activeTab === 'vendors' && <VendorRosterTab />}
        {activeTab === 'categories' && <CategoryManagerTab />}
        {activeTab === 'financials' && <FinancialCommandTab />}
        {activeTab === 'core' && <AdminCoreTab />}
      </main>

      <AdminPermissionsModal />

      {/* Real Mobile App Admin Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-lg border-t border-slate-800 px-2 py-1 shadow-2xl flex items-center justify-around safe-bottom">
        <button
          onClick={() => setActiveTab('kyc')}
          className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all ${
            activeTab === 'kyc' ? 'text-violet-400 font-black scale-105' : 'text-slate-400 font-medium'
          }`}
        >
          <span className="text-lg">🛡️</span>
          <span className="text-[10px]">KYC</span>
        </button>

        <button
          onClick={() => setActiveTab('dispatches')}
          className={`flex-1 flex flex-col items-center justify-center py-1.5 px-2 rounded-2xl transition-all ${
            activeTab === 'dispatches' ? 'text-violet-400 font-black scale-105' : 'text-slate-400 font-medium'
          }`}
        >
          <span className="text-lg">🗺️</span>
          <span className="text-[10px]">Radar</span>
        </button>

        <button
          onClick={() => setActiveTab('operations')}
          className={`flex-1 flex flex-col items-center justify-center py-1.5 px-2 rounded-2xl transition-all ${
            activeTab === 'operations' ? 'text-violet-400 font-black scale-105' : 'text-slate-400 font-medium'
          }`}
        >
          <span className="text-lg">📦</span>
          <span className="text-[10px]">Ops</span>
        </button>

        <button
          onClick={() => setActiveTab('customers')}
          className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all ${
            activeTab === 'customers' ? 'text-violet-400 font-black scale-105' : 'text-slate-400 font-medium'
          }`}
        >
          <span className="text-lg">👥</span>
          <span className="text-[10px]">Users</span>
        </button>

        <button
          onClick={() => setActiveTab('vendors')}
          className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all ${
            activeTab === 'vendors' ? 'text-violet-400 font-black scale-105' : 'text-slate-400 font-medium'
          }`}
        >
          <span className="text-lg">🏪</span>
          <span className="text-[10px]">Fleet</span>
        </button>

        <button
          onClick={() => setActiveTab('categories')}
          className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all ${
            activeTab === 'categories' ? 'text-violet-400 font-black scale-105' : 'text-slate-400 font-medium'
          }`}
        >
          <span className="text-lg">⚙️</span>
          <span className="text-[10px]">Fees</span>
        </button>

        <button
          onClick={() => setActiveTab('financials')}
          className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all ${
            activeTab === 'financials' ? 'text-violet-400 font-black scale-105' : 'text-slate-400 font-medium'
          }`}
        >
          <span className="text-lg">💳</span>
          <span className="text-[10px]">Money</span>
        </button>

        <button
          onClick={() => setActiveTab('core')}
          className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all ${
            activeTab === 'core' ? 'text-violet-400 font-black scale-105' : 'text-slate-400 font-medium'
          }`}
        >
          <span className="text-lg">🖥️</span>
          <span className="text-[10px]">Core</span>
        </button>
      </nav>
    </div>
  );
}
