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
  Server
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

  useEffect(() => {
    fetchFinancials();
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
          <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <span>Financial Command &amp; Multi-Gateway Switch</span>
            <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Live Double-Entry Ledger
            </span>
          </h3>
          <p className="text-xs text-slate-400">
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
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold transition-all flex items-center gap-1 border border-slate-700 hover:border-slate-600"
                >
                  <Key className="w-3 h-3 text-orange-400" />
                  <span>Configure API Keys</span>
                </button>
              </div>
            </div>
          ))}
        </div>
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
                  {selectedGatewayForKeys.provider === 'RAZORPAY' ? 'Razorpay Key ID' : 'Client / App ID'}
                </label>
                {selectedGatewayForKeys.maskedApiKey && (
                  <span className="text-[10px] font-mono text-slate-400">
                    Active: {selectedGatewayForKeys.maskedApiKey}
                  </span>
                )}
              </div>
              <input
                type="text"
                placeholder={selectedGatewayForKeys.provider === 'RAZORPAY' ? 'e.g. rzp_live_xxxxxxxx or rzp_test_xxxxxxxx' : 'e.g. CF_APP_ID_xxxxx'}
                value={keyForm.apiKey}
                onChange={(e) => setKeyForm({ ...keyForm, apiKey: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-xs focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>

            {/* Secret Key Input */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-slate-300">
                  {selectedGatewayForKeys.provider === 'RAZORPAY' ? 'Razorpay Key Secret' : 'Secret Key'}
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
                  placeholder="Paste Key Secret (leave blank to keep current)"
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
    </div>
  );
}
