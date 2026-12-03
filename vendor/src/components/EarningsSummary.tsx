'use client';

import React, { useState, useEffect } from 'react';
import { useVendorAuth } from '../context/VendorAuthContext';
import { vendorApiRequest } from '../lib/api';
import {
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  IndianRupee,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Zap,
  RefreshCw,
  Send,
  Building,
  Check
} from 'lucide-react';

export default function EarningsSummary() {
  const { vendor, t } = useVendorAuth();
  const [wallet, setWallet] = useState<{ id: string; balance: number; currency: string; todayEarnings: number } | null>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [withdrawing, setWithdrawing] = useState(false);
  const [withdrawAmt, setWithdrawAmt] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadVendorWallet = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('shortedge_vendor_token') : null;
    if (!token || !vendor) {
      setWallet(null);
      setTransactions([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const res = await vendorApiRequest('/wallet/vendor');
      if (res.success && res.wallet) {
        setWallet(res.wallet);
        setTransactions(res.transactions || []);
      }
    } catch (err: any) {
      console.error('Error fetching vendor wallet:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVendorWallet();
  }, [vendor]);

  const handleWithdraw = async (amt: number) => {
    if (!amt || amt <= 0) return;
    setWithdrawing(true);
    setStatusMsg(null);
    try {
      const res = await vendorApiRequest('/wallet/vendor-withdraw', {
        method: 'POST',
        body: JSON.stringify({
          amount: amt,
          destinationVpa: `${vendor?.user?.phone || 'partner'}@okhdfcbank`
        })
      });
      if (res.success) {
        setStatusMsg({
          type: 'success',
          text: `Instant Payout of ₹${amt} transferred to your bank/UPI account! (UTR: ${res.payout?.utrNumber || 'CONFIRMED'})`
        });
        setWithdrawAmt('');
        loadVendorWallet();
      } else {
        setStatusMsg({ type: 'error', text: res.error || 'Withdrawal failed' });
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Withdrawal request failed' });
    } finally {
      setWithdrawing(false);
    }
  };

  if (loading && !wallet) {
    return <div className="h-48 bg-slate-800/50 rounded-3xl animate-pulse"></div>;
  }

  return (
    <div className="space-y-5">
      {/* Status Alerts */}
      {statusMsg && (
        <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
          statusMsg.type === 'success' ? 'bg-emerald-950/80 text-emerald-200 border border-emerald-800' : 'bg-red-950/80 text-red-200 border border-red-800'
        }`}>
          {statusMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> : <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Hero Vendor Wallet Balance & Instant Payout Card */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-orange-950 text-white rounded-3xl p-6 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-7 h-7 rounded-lg bg-orange-600/30 border border-orange-500/40 text-orange-400 flex items-center justify-center font-bold">
                <Wallet className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Partner Withdrawable Wallet
              </span>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                T+0 Instant IMPS
              </span>
            </div>

            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-4xl font-black text-white tracking-tight">
                ₹{(wallet?.balance || 0).toFixed(2)}
              </span>
              <span className="text-xs text-slate-400">Net Withdrawable</span>
            </div>

            <p className="text-[11px] text-slate-400 mt-1">
              Today's Net Completed Earnings: <strong className="text-emerald-400 font-mono">+₹{(wallet?.todayEarnings || 0).toFixed(2)}</strong> (90% split after 10% platform fee)
            </p>
          </div>

          {/* Quick Instant Payout Action */}
          <div className="sm:text-right space-y-2">
            <button
              type="button"
              disabled={withdrawing || (wallet?.balance || 0) <= 0}
              onClick={() => handleWithdraw(wallet?.balance || 0)}
              className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs shadow-lg shadow-emerald-900/30 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Zap className="w-4 h-4 text-emerald-200" />
              <span>{withdrawing ? 'Transferring...' : `Instant Payout All (₹${(wallet?.balance || 0).toFixed(0)})`}</span>
            </button>
            <p className="text-[10px] text-slate-400 block">
              Auto-credited to: <span className="font-mono text-slate-300">{vendor?.user?.phone || 'Linked'}@okhdfcbank</span>
            </p>
          </div>
        </div>

        {/* Custom Payout Amount Input */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-300">Custom Transfer:</span>
          <div className="flex items-center gap-2 flex-1 max-w-xs">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">₹</span>
              <input
                type="number"
                placeholder="Amount e.g. 500"
                value={withdrawAmt}
                onChange={(e) => setWithdrawAmt(e.target.value)}
                className="w-full pl-7 pr-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>
            <button
              type="button"
              disabled={withdrawing || !withdrawAmt}
              onClick={() => handleWithdraw(parseFloat(withdrawAmt))}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-all active:scale-95"
            >
              Send
            </button>
          </div>
        </div>
      </div>

      {/* KYC & Regulatory Compliance Badge */}
      <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-800/60 text-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <h5 className="font-black text-white text-xs">KYC &amp; Nodal Split Architecture</h5>
            <p className="text-[11px] text-emerald-300/80">Every job verification triggers automated 90/10 split settlement with zero manual delay.</p>
          </div>
        </div>
        <span className="font-mono text-[10px] font-bold bg-slate-900 px-3 py-1 rounded-xl border border-emerald-700/60 text-emerald-400 self-start sm:self-auto">
          RBI Escrow Compliant
        </span>
      </div>

      {/* Immutable Financial Ledger Feed */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h4 className="font-black text-sm text-slate-900 dark:text-white">Partner Financial Ledger</h4>
          <button
            onClick={loadVendorWallet}
            className="text-orange-600 dark:text-orange-400 hover:text-orange-500 dark:hover:text-orange-300 text-xs font-bold flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Refresh</span>
          </button>
        </div>

        {transactions.length === 0 ? (
          <div className="p-6 text-center text-slate-500 dark:text-slate-400 text-xs rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
            No completed dispatches or payouts logged yet. Accept emergency dispatches to start earning!
          </div>
        ) : (
          <div className="space-y-2">
            {transactions.map((txn) => {
              const isCredit = txn.type === 'PAYOUT' || txn.type === 'DEPOSIT';
              return (
                <div
                  key={txn.id}
                  className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center justify-between text-xs shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold ${
                        isCredit ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400' : 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {isCredit ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className="font-extrabold text-slate-900 dark:text-white leading-tight">
                        {txn.description}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        {new Date(txn.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })} • {txn.transactionRef}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`font-mono font-black text-sm ${
                      isCredit ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {isCredit ? `+₹${txn.amount.toFixed(2)}` : `-₹${txn.amount.toFixed(2)}`}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
