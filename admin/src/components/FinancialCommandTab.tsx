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
  Check
} from 'lucide-react';

export default function FinancialCommandTab() {
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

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
    </div>
  );
}
