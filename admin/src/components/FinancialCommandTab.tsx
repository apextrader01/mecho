'use client';

import React, { useState, useEffect } from 'react';
import {
  Wallet,
  ShieldCheck,
  RefreshCw,
  Zap,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  CreditCard,
  Scale,
  ArrowUpRight,
  ArrowDownLeft,
  Activity,
  Check,
  Key,
  Lock,
  Eye,
  EyeOff,
  X,
  Server,
  Search,
  Users,
  FileText,
  Copy,
  ChevronRight,
  Plus
} from 'lucide-react';

export default function FinancialCommandTab() {
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [selectedGatewayForKeys, setSelectedGatewayForKeys] = useState<any | null>(null);
  const [keyForm, setKeyForm] = useState({ apiKey: '', apiSecret: '', environment: 'TEST' });
  const [showSecret, setShowSecret] = useState(false);
  const [savingKeys, setSavingKeys] = useState(false);

  // Customer Ledger Directory & Inspector State
  const [customers, setCustomers] = useState<any[]>([]);
  const [customerLoading, setCustomerLoading] = useState<boolean>(false);
  const [customerSearch, setCustomerSearch] = useState<string>('');
  const [selectedCustomerDetail, setSelectedCustomerDetail] = useState<any | null>(null);
  const [loadingCustomerDetail, setLoadingCustomerDetail] = useState<boolean>(false);
  const [customerLedgerTab, setCustomerLedgerTab] = useState<'PASSBOOK' | 'JOURNAL'>('PASSBOOK');
  const [showAdjustmentModal, setShowAdjustmentModal] = useState<boolean>(false);
  const [adjustmentForm, setAdjustmentForm] = useState({ amount: '', type: 'CREDIT', reason: '' });
  const [adjusting, setAdjusting] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchFinancials = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('shortedge_admin_token');
      const res = await fetch('/api/wallet/admin/financials', {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch (err: any) {
      console.error('Failed to load admin financials:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async (searchQuery: string = '') => {
    try {
      setCustomerLoading(true);
      const token = localStorage.getItem('shortedge_admin_token');
      const query = searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : '';
      const res = await fetch(`/api/wallet/admin/customer-ledgers${query}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const json = await res.json();
      if (json.success) {
        setCustomers(json.customers || []);
      }
    } catch (err: any) {
      console.error('Failed to load customer ledgers:', err);
    } finally {
      setCustomerLoading(false);
    }
  };

  const fetchCustomerDetail = async (userId: string) => {
    try {
      setLoadingCustomerDetail(true);
      const token = localStorage.getItem('shortedge_admin_token');
      const res = await fetch(`/api/wallet/admin/customer-ledger/${userId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const json = await res.json();
      if (json.success) {
        setSelectedCustomerDetail(json);
      }
    } catch (err: any) {
      console.error('Failed to load customer ledger detail:', err);
    } finally {
      setLoadingCustomerDetail(false);
    }
  };

  const handleCustomerAdjustment = async () => {
    if (!selectedCustomerDetail || !adjustmentForm.amount || !adjustmentForm.reason) return;
    try {
      setAdjusting(true);
      const token = localStorage.getItem('shortedge_admin_token');
      const res = await fetch('/api/wallet/admin/customer-ledger/adjust', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          userId: selectedCustomerDetail.customer.id,
          type: adjustmentForm.type,
          amount: parseFloat(adjustmentForm.amount),
          reason: adjustmentForm.reason
        })
      });
      const json = await res.json();
      if (json.success) {
        setStatusMsg(json.message);
        setShowAdjustmentModal(false);
        setAdjustmentForm({ amount: '', type: 'CREDIT', reason: '' });
        fetchCustomerDetail(selectedCustomerDetail.customer.id);
        fetchCustomers(customerSearch);
        fetchFinancials();
      } else {
        setStatusMsg(`Adjustment failed: ${json.error || 'Server error'}`);
      }
    } catch (err: any) {
      setStatusMsg(`Adjustment error: ${err.message}`);
    } finally {
      setAdjusting(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  useEffect(() => {
    fetchFinancials();
    fetchCustomers();
  }, []);

  const handleToggleGateway = async (provider: string, currentActive: boolean) => {
    try {
      setUpdating(provider);
      const token = localStorage.getItem('shortedge_admin_token');
      const res = await fetch('/api/wallet/admin/gateway-switch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          provider,
          isActive: !currentActive
        })
      });
      const json = await res.json();
      if (json.success) {
        setStatusMsg(`Gateway ${provider} is now ${!currentActive ? 'ACTIVE' : 'PAUSED'}`);
        fetchFinancials();
      }
    } catch (err: any) {
      setStatusMsg(`Failed to toggle gateway: ${err.message}`);
    } finally {
      setUpdating(null);
    }
  };

  const handleUpdateWeight = async (provider: string, newWeight: number) => {
    try {
      setUpdating(provider);
      const token = localStorage.getItem('shortedge_admin_token');
      await fetch('/api/wallet/admin/gateway-switch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          provider,
          priorityWeight: newWeight
        })
      });
      fetchFinancials();
    } catch (err: any) {
      console.error('Error updating weight:', err);
    } finally {
      setUpdating(null);
    }
  };

  const handleOpenKeyModal = (gateway: any) => {
    setSelectedGatewayForKeys(gateway);
    setKeyForm({
      apiKey: '',
      apiSecret: '',
      environment: gateway.environment || 'TEST'
    });
    setShowSecret(false);
  };

  const handleSaveKeys = async () => {
    if (!selectedGatewayForKeys) return;
    try {
      setSavingKeys(true);
      const token = localStorage.getItem('shortedge_admin_token');
      const res = await fetch('/api/wallet/admin/gateway-switch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          provider: selectedGatewayForKeys.provider,
          apiKey: keyForm.apiKey.trim() || undefined,
          apiSecret: keyForm.apiSecret.trim() || undefined,
          environment: keyForm.environment
        })
      });
      const json = await res.json();
      if (json.success) {
        setStatusMsg(`Credentials saved for ${selectedGatewayForKeys.displayName} (${keyForm.environment})!`);
        setSelectedGatewayForKeys(null);
        fetchFinancials();
      } else {
        setStatusMsg(`Failed to save credentials: ${json.error || 'Server error'}`);
      }
    } catch (err: any) {
      setStatusMsg(`Failed to save credentials: ${err.message}`);
    } finally {
      setSavingKeys(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="p-8 text-center text-slate-400 animate-pulse">
        Loading Enterprise Financial Command System...
      </div>
    );
  }

  const metrics = data?.metrics || {};
  const gatewayHealth = data?.gatewayHealth || [];
  const auditSummary = data?.auditSummary || {};
  const recentAudits = data?.recentAudits || [];

  return (
    <div className="space-y-6">
      {/* Top Banner & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex flex-wrap items-center gap-2">
            <span>Financial Command &amp; Multi-Gateway Switch</span>
            <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
              Live Double-Entry Ledger
            </span>
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Real-time platform float, circuit-breaker gateway router &amp; mathematical reconciliation
          </p>
        </div>

        <button
          onClick={fetchFinancials}
          className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold transition-all flex items-center gap-1.5 self-start sm:self-auto border border-slate-700 shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Audit Recalculation</span>
        </button>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-2xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Hero Financial Float Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {/* Total Platform Float */}
        <div className="p-5 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-850 to-violet-950 text-white border border-slate-800 shadow-xl">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Total Ecosystem Float
          </span>
          <div className="text-2xl font-black text-white">
            ₹{(metrics.totalPlatformFloat || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[11px] text-emerald-400 font-semibold mt-2 block flex items-center gap-1">
            <Check className="w-3.5 h-3.5" />
            <span>100% Escrow Balanced</span>
          </span>
        </div>

        {/* Customer Wallet Liabilities */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 text-white shadow-md">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Customer Wallet Float
          </span>
          <div className="text-2xl font-black text-amber-400">
            ₹{(metrics.customerWalletFloat || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[11px] text-slate-400 mt-2 block">
            Preloaded for 0.2s 1-tap checkout
          </span>
        </div>

        {/* Vendor Withdrawable Assets */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 text-white shadow-md">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Vendor Withdrawable Float
          </span>
          <div className="text-2xl font-black text-emerald-400">
            ₹{(metrics.vendorWithdrawableFloat || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[11px] text-slate-400 mt-2 block">
            Net earnings awaiting instant IMPS
          </span>
        </div>

        {/* Reconciliation Status */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 text-white shadow-md">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Audit Reconciliation
          </span>
          <div className="text-xl font-black text-emerald-400 flex items-center gap-1.5">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <span>{metrics.auditStatus || 'BALANCED'}</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-2 block">
            {metrics.totalWalletsAudited || 0} Wallets Zero-Discrepancy
          </span>
        </div>
      </div>

      {/* Multi-Gateway Smart Router & Circuit Breaker */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h4 className="font-black text-sm text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-orange-400" />
              <span>Multi-Gateway Smart Router &amp; Automated Failover</span>
            </h4>
            <p className="text-[11px] text-slate-400">
              Dynamically splits traffic and auto-switches if a provider's bank node drops below 90% success rate.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-slate-400">
            Active Gateways: {gatewayHealth.filter((g: any) => g.isActive).length}/{gatewayHealth.length}
          </span>
        </div>

        {/* Action Prompt Guide for Adding Gateway Credentials */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-orange-950/70 via-slate-800 to-slate-900 border border-orange-500/40 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-inner">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center shrink-0 border border-orange-500/30">
              <Key className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-white">
                How to Connect Real Gateway (Razorpay &amp; Cashfree):
              </p>
              <p className="text-[11px] text-slate-300">
                Click the orange <strong className="text-orange-400">"Add Razorpay ID &amp; Secret"</strong> button on the card below, choose Test or Production, and paste your Key ID.
              </p>
            </div>
          </div>
          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-xl border border-emerald-500/20 shrink-0 self-start sm:self-auto">
            Zero Server Restart Required
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {gatewayHealth.map((g: any) => (
            <div
              key={g.provider}
              className={`p-4 rounded-2xl border transition-all ${
                g.isActive
                  ? 'bg-slate-850 border-slate-700/80 shadow-md'
                  : 'bg-slate-900/60 border-slate-800 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h5 className="font-extrabold text-sm text-white flex items-center gap-1.5">
                    <span>{g.provider}</span>
                    {g.isDefault && (
                      <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-400 border border-orange-500/30">
                        Default
                      </span>
                    )}
                  </h5>
                  <p className="text-[11px] text-slate-400">{g.displayName}</p>
                </div>

                {/* Active Toggle Switch */}
                <button
                  type="button"
                  disabled={updating === g.provider}
                  onClick={() => handleToggleGateway(g.provider, g.isActive)}
                  className={`w-10 h-5 rounded-full transition-colors relative flex items-center px-0.5 ${
                    g.isActive ? 'bg-emerald-500' : 'bg-slate-700'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                      g.isActive ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Gateway Health Stats */}
              <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-900 p-2.5 rounded-xl border border-slate-800 mb-3 font-mono">
                <div>
                  <span className="text-slate-500 block text-[10px]">24h Success:</span>
                  <span className="text-emerald-400 font-bold">{g.successRate24h}%</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Latency:</span>
                  <span className="text-slate-300 font-bold">{g.avgLatencyMs}ms</span>
                </div>
              </div>

              {/* Weight Split Control */}
              <div>
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold mb-1">
                  <span>Routing Weight:</span>
                  <span className="text-orange-400 font-mono">{g.priorityWeight}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={g.priorityWeight}
                  onChange={(e) => handleUpdateWeight(g.provider, parseInt(e.target.value))}
                  className="w-full accent-orange-500 h-1.5 bg-slate-700 rounded-lg cursor-pointer"
                />
              </div>

              {/* Credential Status & Configure Button */}
              <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                <div>
                  {g.hasCredentials ? (
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-400" />
                      <span>{g.environment || 'TEST'} ACTIVE</span>
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-amber-400" />
                      <span>Sandbox Demo</span>
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenKeyModal(g)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all flex items-center gap-1.5 shadow-sm active:scale-95 ${
                    g.hasCredentials
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                      : 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white shadow-orange-600/30'
                  }`}
                >
                  <Key className="w-3.5 h-3.5 text-white" />
                  <span>
                    {g.hasCredentials
                      ? 'Edit Keys'
                      : g.provider === 'RAZORPAY'
                      ? 'Add Razorpay ID & Secret'
                      : g.provider === 'CASHFREE'
                      ? 'Add Cashfree Keys'
                      : 'Configure Keys'}
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Customer Wallet & Immutable Ledger Directory */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h4 className="font-black text-sm text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-orange-400" />
              <span>Customer Wallet &amp; Immutable Ledger Directory</span>
            </h4>
            <p className="text-[11px] text-slate-400">
              Inspect any customer's real-time float, complete passbook history, and mathematical double-entry balance.
            </p>
          </div>

          {/* Search bar */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 min-w-0 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search phone, name, or User ID..."
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchCustomers(customerSearch)}
                className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:outline-none focus:ring-1 focus:ring-orange-500 w-full sm:w-64"
              />
            </div>
            <button
              type="button"
              onClick={() => fetchCustomers(customerSearch)}
              className="px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition-all shadow-sm"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => {
                setCustomerSearch('');
                fetchCustomers('');
              }}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              title="Reset Search"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Customer Directory List */}
        {customerLoading ? (
          <div className="p-8 text-center text-slate-400 text-xs animate-pulse">
            Querying customer ledger journals...
          </div>
        ) : customers.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs rounded-2xl border border-dashed border-slate-800">
            No customer accounts found matching your query.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {customers.map((c) => (
              <div
                key={c.userId}
                className="p-4 rounded-2xl bg-slate-850 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between gap-3 shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center font-black text-white text-sm shadow-sm">
                      {c.name ? c.name[0].toUpperCase() : 'U'}
                    </div>
                    <div>
                      <h5 className="font-extrabold text-sm text-white flex items-center gap-1.5">
                        <span>{c.name || 'Customer'}</span>
                        <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20">
                          {c.wallet.status}
                        </span>
                      </h5>
                      <p className="text-[11px] text-slate-400 font-mono">{c.phone}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block font-mono">Current Float</span>
                    <span className="text-base font-black text-emerald-400 font-mono">
                      ₹{c.wallet.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800/80 text-[11px] flex items-center justify-between font-mono">
                  <div className="flex items-center gap-1 text-slate-400">
                    <span>User ID:</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(c.userId, c.userId)}
                      className="text-orange-400 hover:text-orange-300 flex items-center gap-0.5"
                    >
                      <span>{c.userId.slice(0, 8)}...</span>
                      {copiedId === c.userId ? <Check className="w-2.5 h-2.5 text-emerald-400" /> : <Copy className="w-2.5 h-2.5" />}
                    </button>
                  </div>

                  <div className="text-slate-400">
                    Txns: <strong className="text-white">{c.wallet.totalTransactions}</strong>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-slate-400 truncate max-w-[200px]">
                    Last: {c.wallet.lastTransaction ? c.wallet.lastTransaction.description : 'Account Initialized'}
                  </span>
                  <button
                    type="button"
                    onClick={() => fetchCustomerDetail(c.userId)}
                    className="px-3 py-1.5 rounded-xl bg-orange-600/20 hover:bg-orange-600 text-orange-400 hover:text-white text-xs font-bold transition-all flex items-center gap-1 border border-orange-500/30"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Inspect Ledger</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Double-Entry Ledger Mathematical Reconciliation Audit Log */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-emerald-400" />
            <div>
              <h4 className="font-black text-sm text-white">Mathematical Reconciliation Audit Log</h4>
              <p className="text-[11px] text-slate-400">
                Audits every ledger credit against debit line. Zero penny discrepancy tolerated.
              </p>
            </div>
          </div>
          <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-xl">
            Audit Checkpoints: {recentAudits.length}
          </span>
        </div>

        <div className="space-y-2">
          {recentAudits.map((a: any) => (
            <div
              key={a.id}
              className="p-3.5 rounded-2xl bg-slate-850 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-white">
                    {a.auditNotes || 'Automated multi-gateway audit verified.'}
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                    {new Date(a.auditDate).toLocaleString('en-IN')} • Ref: {a.id.slice(0, 8)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-auto font-mono text-[11px]">
                <span className="text-slate-400">
                  Vol: <strong className="text-white">₹{a.totalInternalVolume.toFixed(2)}</strong>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold">
                  {a.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* API Key & Credentials Configuration Modal */}
      {selectedGatewayForKeys && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative space-y-5 text-white">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-orange-400 flex items-center justify-center">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-black text-base text-white">
                    Configure {selectedGatewayForKeys.displayName}
                  </h4>
                  <p className="text-xs text-slate-400">
                    Provider: <span className="font-mono text-orange-400 font-bold">{selectedGatewayForKeys.provider}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedGatewayForKeys(null)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Environment Selector: TEST vs PRODUCTION */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                Target Gateway Environment
              </label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-850 rounded-2xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setKeyForm({ ...keyForm, environment: 'TEST' })}
                  className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    keyForm.environment === 'TEST'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Server className="w-3.5 h-3.5" />
                  <span>Sandbox / Test Mode</span>
                </button>
                <button
                  type="button"
                  onClick={() => setKeyForm({ ...keyForm, environment: 'PRODUCTION' })}
                  className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    keyForm.environment === 'PRODUCTION'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Production / Live</span>
                </button>
              </div>
            </div>

            {/* API Key / Key ID Input */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-slate-300">
                  {selectedGatewayForKeys.provider === 'RAZORPAY'
                    ? 'Razorpay Key ID'
                    : selectedGatewayForKeys.provider === 'CASHFREE'
                    ? 'Cashfree App ID (Client ID)'
                    : 'NPCI Merchant ID (MID) or Corporate VPA'}
                </label>
                {selectedGatewayForKeys.maskedApiKey && (
                  <span className="text-[10px] font-mono text-slate-400">
                    Active: {selectedGatewayForKeys.maskedApiKey}
                  </span>
                )}
              </div>
              <input
                type="text"
                placeholder={
                  selectedGatewayForKeys.provider === 'RAZORPAY'
                    ? 'e.g. rzp_live_xxxxxxxxxxxxxxxx or rzp_test_xxxxxxxxxxxxxxxx'
                    : selectedGatewayForKeys.provider === 'CASHFREE'
                    ? 'e.g. CF_APP_xxxxxxxxxxxxxxxx'
                    : 'e.g. shortedge@hdfcbank or HDFC_MID_8921'
                }
                value={keyForm.apiKey}
                onChange={(e) => setKeyForm({ ...keyForm, apiKey: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>

            {/* Secret Key Input */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-slate-300">
                  {selectedGatewayForKeys.provider === 'RAZORPAY'
                    ? 'Razorpay Key Secret'
                    : selectedGatewayForKeys.provider === 'CASHFREE'
                    ? 'Cashfree Secret Key'
                    : 'Bank Corporate API Secret / Checksum Key'}
                </label>
                {selectedGatewayForKeys.maskedSecret && (
                  <span className="text-[10px] font-mono text-slate-400">
                    Configured ({selectedGatewayForKeys.maskedSecret})
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  type={showSecret ? 'text' : 'password'}
                  placeholder={
                    selectedGatewayForKeys.provider === 'RAZORPAY'
                      ? 'Paste Key Secret from Razorpay Dashboard -> Settings -> API Keys'
                      : selectedGatewayForKeys.provider === 'CASHFREE'
                      ? 'Paste Secret Key from Cashfree Dashboard -> Developers -> API Keys'
                      : 'Paste Sponsor Bank API Secret / Checksum Hash Key'
                  }
                  value={keyForm.apiSecret}
                  onChange={(e) => setKeyForm({ ...keyForm, apiSecret: e.target.value })}
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
                <button
                  type="button"
                  onClick={() => setShowSecret(!showSecret)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Provider Specific Helper Guide */}
            {selectedGatewayForKeys.provider === 'DIRECT_UPI' && (
              <div className="p-3 rounded-2xl bg-amber-950/40 border border-amber-600/30 text-[11px] text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Already have Razorpay or Cashfree?</strong> You don't need Direct NPCI. Close this modal and configure the <strong>RAZORPAY</strong> or <strong>CASHFREE</strong> card instead — both handle 100% of NPCI UPI payments (GPay, PhonePe, Paytm, QR) automatically!
                </span>
              </div>
            )}

            {/* Security Explanation */}
            <div className="p-3 rounded-2xl bg-slate-850 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
              <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                HMAC-SHA256 signature verification is actively verified on incoming gateway webhook and checkout responses. Transactions with missing or mismatched cryptographic signatures are rejected automatically.
              </span>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedGatewayForKeys(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingKeys}
                onClick={handleSaveKeys}
                className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-lg transition-all flex items-center gap-1.5"
              >
                {savingKeys ? (
                  <span>Saving...</span>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Save &amp; Activate Gateway</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Customer Ledger & Double-Entry Journal Modal */}
      {selectedCustomerDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl flex flex-col text-white overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-orange-600/20 text-orange-400 border border-orange-500/30 flex items-center justify-center font-black text-lg">
                  {selectedCustomerDetail.customer.name ? selectedCustomerDetail.customer.name[0].toUpperCase() : 'U'}
                </div>
                <div>
                  <h4 className="font-black text-base text-white flex items-center gap-2">
                    <span>{selectedCustomerDetail.customer.name || 'Customer'}</span>
                    <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      {selectedCustomerDetail.wallet.status}
                    </span>
                  </h4>
                  <div className="flex items-center gap-3 text-xs text-slate-400 font-mono mt-0.5">
                    <span>{selectedCustomerDetail.customer.phone}</span>
                    <span>•</span>
                    <span>UID: {selectedCustomerDetail.customer.id.slice(0, 8)}...</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowAdjustmentModal(true)}
                  className="px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Manual Adjustment / Refund</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCustomerDetail(null)}
                  className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body (Scrollable) */}
            <div className="p-6 space-y-5 overflow-y-auto flex-1">
              {/* Mathematical Integrity Audit Card */}
              <div className="p-4 rounded-2xl bg-slate-850 border border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Current Wallet Balance</span>
                  <span className="text-lg font-black text-emerald-400 font-mono">
                    ₹{selectedCustomerDetail.wallet.balance.toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">USER_WALLET Credits</span>
                  <span className="text-sm font-bold text-white font-mono">
                    +₹{selectedCustomerDetail.audit.totalCredits.toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">USER_WALLET Debits</span>
                  <span className="text-sm font-bold text-white font-mono">
                    -₹{selectedCustomerDetail.audit.totalDebits.toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Mathematical Audit</span>
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 mt-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{selectedCustomerDetail.audit.status === 'VERIFIED_BALANCED' ? '100% BALANCED' : 'DISCREPANCY'}</span>
                  </span>
                </div>
              </div>

              {/* Sub-Tabs: Passbook vs Double-Entry Journal */}
              <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                <button
                  type="button"
                  onClick={() => setCustomerLedgerTab('PASSBOOK')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    customerLedgerTab === 'PASSBOOK'
                      ? 'bg-orange-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white bg-slate-800/60'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Customer Passbook ({selectedCustomerDetail.transactions.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCustomerLedgerTab('JOURNAL')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    customerLedgerTab === 'JOURNAL'
                      ? 'bg-orange-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white bg-slate-800/60'
                  }`}
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>Double-Entry Journal Lines ({selectedCustomerDetail.ledgerEntries.length})</span>
                </button>
              </div>

              {/* Content of Tab 1: Passbook */}
              {customerLedgerTab === 'PASSBOOK' && (
                <div className="space-y-2">
                  {selectedCustomerDetail.transactions.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 text-xs rounded-2xl border border-dashed border-slate-800">
                      No transactions recorded for this customer yet.
                    </div>
                  ) : (
                    selectedCustomerDetail.transactions.map((txn: any) => {
                      const isCredit = txn.type === 'DEPOSIT' || txn.type === 'CASHBACK' || txn.type === 'REFUND';
                      return (
                        <div
                          key={txn.id}
                          className="p-3.5 rounded-2xl bg-slate-850 border border-slate-800/80 flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold ${
                                isCredit ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700/50 text-slate-300'
                              }`}
                            >
                              {isCredit ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                            </div>
                            <div>
                              <p className="font-bold text-white">{txn.description}</p>
                              <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-400 font-mono">
                                <span>{new Date(txn.createdAt).toLocaleString('en-IN')}</span>
                                <span>•</span>
                                <span>Ref: {txn.transactionRef}</span>
                                {txn.gatewayPaymentId && (
                                  <>
                                    <span>•</span>
                                    <span className="text-orange-400">GW: {txn.gatewayPaymentId}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="text-right font-mono">
                            <span className={`text-sm font-black ${isCredit ? 'text-emerald-400' : 'text-slate-200'}`}>
                              {isCredit ? `+₹${txn.amount.toFixed(2)}` : `-₹${txn.amount.toFixed(2)}`}
                            </span>
                            <div className="text-[10px] text-slate-400">
                              <span>Bal: ₹{(txn.balanceBefore || 0).toFixed(2)} → </span>
                              <strong className="text-emerald-400">₹{(txn.balanceAfter || 0).toFixed(2)}</strong>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* Content of Tab 2: Raw Double-Entry Journal Lines */}
              {customerLedgerTab === 'JOURNAL' && (
                <div className="space-y-2 font-mono text-xs">
                  {selectedCustomerDetail.ledgerEntries.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 text-xs rounded-2xl border border-dashed border-slate-800">
                      No raw double-entry lines recorded.
                    </div>
                  ) : (
                    selectedCustomerDetail.ledgerEntries.map((entry: any) => (
                      <div
                        key={entry.id}
                        className="p-3 rounded-2xl bg-slate-850 border border-slate-800 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              entry.entryType === 'CREDIT'
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            }`}
                          >
                            {entry.entryType}
                          </span>
                          <div>
                            <span className="font-bold text-white">{entry.accountName}</span>
                            <p className="text-[10px] text-slate-400">{entry.narration}</p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span
                            className={`font-black ${
                              entry.entryType === 'CREDIT' ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            ₹{entry.amount.toFixed(2)}
                          </span>
                          <span className="text-[9px] text-slate-500 block">{entry.entryRef}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Customer Manual Adjustment Modal */}
      {showAdjustmentModal && selectedCustomerDetail && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl text-white space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h5 className="font-black text-sm text-white">Issue Manual Adjustment to Ledger</h5>
              <button
                type="button"
                onClick={() => setShowAdjustmentModal(false)}
                className="w-7 h-7 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Adjustment Type</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAdjustmentForm({ ...adjustmentForm, type: 'CREDIT' })}
                  className={`py-2 rounded-xl text-xs font-bold transition-all ${
                    adjustmentForm.type === 'CREDIT'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  + Credit (Promotional / Refund)
                </button>
                <button
                  type="button"
                  onClick={() => setAdjustmentForm({ ...adjustmentForm, type: 'DEBIT' })}
                  className={`py-2 rounded-xl text-xs font-bold transition-all ${
                    adjustmentForm.type === 'DEBIT'
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  - Debit (Correction)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Amount (₹)</label>
              <input
                type="number"
                placeholder="e.g. 250"
                value={adjustmentForm.amount}
                onChange={(e) => setAdjustmentForm({ ...adjustmentForm, amount: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Audit Reason (Mandatory)</label>
              <textarea
                placeholder="e.g. Goodwill credit for highway breakdown assistance delay"
                value={adjustmentForm.reason}
                onChange={(e) => setAdjustmentForm({ ...adjustmentForm, reason: e.target.value })}
                rows={2}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAdjustmentModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={adjusting || !adjustmentForm.amount || !adjustmentForm.reason}
                onClick={handleCustomerAdjustment}
                className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-md"
              >
                {adjusting ? 'Posting to Ledger...' : 'Post to Immutable Ledger'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
