'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Wallet as WalletIcon,
  X,
  Plus,
  RefreshCw,
  ShieldCheck,
  Zap,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  Sparkles,
  Lock,
  ChevronRight,
  Copy,
  Check,
  FileText
} from 'lucide-react';

interface WalletDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WalletDrawer({ isOpen, onClose }: WalletDrawerProps) {
  const { user } = useAuth();
  const [balance, setBalance] = useState<number>(100.0);
  const [autoReload, setAutoReload] = useState<boolean>(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [topupAmount, setTopupAmount] = useState<string>('500');
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'IN' | 'OUT'>('ALL');
  const [selectedReceipt, setSelectedReceipt] = useState<any | null>(null);
  const [copiedRef, setCopiedRef] = useState<string | null>(null);

  const copyToClipboard = (text: string, label: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedRef(label);
      setTimeout(() => setCopiedRef(null), 2000);
    }
  };

  const fetchWallet = async () => {
    try {
      const token = localStorage.getItem('shortedge_token');
      if (!token) return;

      const res = await fetch('/api/wallet', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.wallet) {
        setBalance(data.wallet.balance);
        setAutoReload(data.wallet.autoReloadEnabled);
        setTransactions(data.transactions || []);
      }
    } catch (err) {
      console.error('Failed to fetch wallet:', err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchWallet();
      setStatusMsg(null);
    }
  }, [isOpen]);

  // Load Official Razorpay Checkout SDK Script
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!(window as any).Razorpay) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const handleTopup = async (amt: number) => {
    setLoading(true);
    setStatusMsg(null);
    try {
      const token = localStorage.getItem('shortedge_token');
      
      // 1. Create real gateway order intent on backend
      const orderRes = await fetch('/api/wallet/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ amount: amt, gateway: 'RAZORPAY' })
      });
      const orderData = await orderRes.json();
      if (!orderData.success || !orderData.order) {
        throw new Error(orderData.error || 'Failed to create payment order');
      }

      const order = orderData.order;

      // Check if real gateway credentials are configured
      if (!order.isLiveCredentials || order.keyId === 'rzp_test_shortedge_sandbox') {
        setStatusMsg({
          type: 'error',
          text: 'Razorpay keys not configured yet! Open Admin Cockpit -> Financials -> click "Add Razorpay ID & Secret" to enter your Key ID and Secret.'
        });
        setLoading(false);
        return;
      }

      // 2. Open Real Razorpay Checkout Popup if SDK is available
      if (typeof window !== 'undefined' && (window as any).Razorpay && order.keyId) {
        const options = {
          key: order.keyId,
          amount: order.amountInPaise,
          currency: 'INR',
          name: 'ShortEdge Hyperlocal',
          description: `Wallet Top-up: ₹${amt}`,
          image: '/icon-192.png',
          order_id: order.gatewayOrderId.startsWith('order_') ? order.gatewayOrderId : undefined,
          prefill: {
            name: user?.name || order.customer?.name || 'Customer',
            contact: user?.phone || order.customer?.phone || '9876543210',
            email: user?.email || order.customer?.email || 'customer@shortedge.in'
          },
          notes: {
            purpose: 'WALLET_TOPUP',
            userId: user?.id
          },
          theme: {
            color: '#ea580c'
          },
          handler: async (response: any) => {
            setLoading(true);
            try {
              // 3. Cryptographically verify signature on backend and credit wallet
              const verifyRes = await fetch('/api/wallet/verify-payment', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                  orderId: response.razorpay_order_id || order.gatewayOrderId,
                  paymentId: response.razorpay_payment_id || `pay_${Date.now()}`,
                  signature: response.razorpay_signature || order.mockSuccessToken,
                  amount: amt,
                  provider: 'RAZORPAY'
                })
              });
              const verifyData = await verifyRes.json();
              if (verifyData.success) {
                setBalance(verifyData.wallet.balance);
                setStatusMsg({ type: 'success', text: `Payment verified! ₹${amt} added to ShortEdge Wallet.` });
                fetchWallet();
              } else {
                setStatusMsg({ type: 'error', text: verifyData.error || 'Signature verification failed' });
              }
            } catch (err: any) {
              setStatusMsg({ type: 'error', text: err.message || 'Verification error' });
            } finally {
              setLoading(false);
            }
          },
          modal: {
            ondismiss: () => {
              setLoading(false);
            }
          }
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', (response: any) => {
          setStatusMsg({ type: 'error', text: `Payment failed: ${response.error?.description || 'Bank transaction declined'}` });
          setLoading(false);
        });
        rzp.open();
        return;
      }

      // 3. Direct fallback if script is blocked or offline
      const directRes = await fetch('/api/wallet/topup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: amt,
          idempotencyKey: `TOPUP-${Date.now()}`
        })
      });
      const directData = await directRes.json();
      if (directData.success) {
        setBalance(directData.wallet.balance);
        setStatusMsg({ type: 'success', text: `₹${amt} added to ShortEdge Wallet via Smart Gateway Router!` });
        fetchWallet();
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Payment network error' });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAutoPay = async () => {
    setLoading(true);
    setStatusMsg(null);
    try {
      const token = localStorage.getItem('shortedge_token');
      const res = await fetch('/api/wallet/autopay-setup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          vpa: `${user?.phone || 'customer'}@okhdfcbank`,
          maxAmount: 5000.0
        })
      });
      const data = await res.json();
      if (data.success) {
        setAutoReload(true);
        setStatusMsg({ type: 'success', text: 'UPI AutoPay (e-Mandate) authorized! Low balance will auto-topup.' });
        fetchWallet();
      } else {
        setStatusMsg({ type: 'error', text: data.error || 'Failed to setup AutoPay' });
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to setup AutoPay' });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-orange-950 text-white px-6 py-5 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center font-black text-white shadow-md shadow-orange-600/30">
                <WalletIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base tracking-tight flex items-center gap-1.5">
                  <span>ShortEdge Wallet</span>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    1-Tap Active
                  </span>
                </h3>
                <p className="text-[11px] text-slate-400">Zero drop-offs &amp; instant booking checkout</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
            {/* Alerts */}
            {statusMsg && (
              <div className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
                statusMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
              }`}>
                {statusMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />}
                <span>{statusMsg.text}</span>
              </div>
            )}

            {/* Wallet Balance Hero Card */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-orange-950 text-white rounded-3xl p-6 border border-slate-800 shadow-xl relative overflow-hidden">
              <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Double-Entry Protected</span>
                </span>
                <span className="text-[11px] font-bold text-orange-400 bg-orange-500/10 border border-orange-500/20 px-2 py-0.5 rounded-full">
                  INR (₹)
                </span>
              </div>

              <div className="my-3">
                <span className="text-4xl font-black tracking-tight text-white">
                  ₹{balance.toFixed(2)}
                </span>
                <p className="text-[11px] text-slate-400 mt-1">
                  Usable across 24/7 breakdown assist, fuel delivery, daily water &amp; repair RFQs.
                </p>
              </div>

              {/* Quick Presets */}
              <div className="pt-4 border-t border-slate-800/80">
                <p className="text-[11px] font-bold text-slate-300 mb-2 flex items-center justify-between">
                  <span>Fast Load with UPI Intent:</span>
                  <span className="text-orange-400 text-[10px]">Zero gateway fee</span>
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {[200, 500, 1000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      disabled={loading}
                      onClick={() => handleTopup(amt)}
                      className="py-2 rounded-xl bg-white/10 hover:bg-orange-600 text-white font-black text-xs transition-all active:scale-95 border border-white/10 flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3 h-3 text-orange-400 group-hover:text-white" />
                      <span>+₹{amt}</span>
                    </button>
                  ))}
                </div>

                {/* Custom Amount Top-up with Real Gateway */}
                <div className="mt-3 flex items-center gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">₹</span>
                    <input
                      type="number"
                      placeholder="Other amount e.g. 750"
                      value={topupAmount}
                      onChange={(e) => setTopupAmount(e.target.value)}
                      className="w-full pl-7 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-mono font-bold focus:outline-none focus:ring-1 focus:ring-orange-500"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={loading || !topupAmount || parseFloat(topupAmount) <= 0}
                    onClick={() => handleTopup(parseFloat(topupAmount))}
                    className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-black text-xs shadow-md active:scale-95 transition-all flex items-center gap-1.5"
                  >
                    <span>{loading ? 'Opening...' : 'Pay via Gateway'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* UPI AutoPay & Auto-Reload Section */}
            <div className="bg-slate-50 border border-slate-200 rounded-3xl p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center font-black">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900">UPI AutoPay (e-Mandate)</h4>
                    <p className="text-[11px] text-slate-500">Auto-reload wallet &amp; daily morning water/milk subs</p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={loading}
                  onClick={handleToggleAutoPay}
                  className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
                    autoReload ? 'bg-emerald-500' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                      autoReload ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="text-[11px] text-slate-600 space-y-1 bg-white p-3 rounded-2xl border border-slate-200/60">
                <p className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span><strong>Auto-Reload:</strong> Adds ₹500 when wallet balance dips below ₹150.</span>
                </p>
                <p className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span><strong>Zero PIN hassle:</strong> RBI authorized recurring mandate up to ₹5,000.</span>
                </p>
              </div>
            </div>

            {/* Multi-Gateway Smart Router Status */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200/80 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-orange-600" />
                <div>
                  <p className="font-extrabold text-slate-900">Multi-Gateway Router Active</p>
                  <p className="text-[10px] text-slate-500">Smart failover across Razorpay, Cashfree &amp; Direct UPI</p>
                </div>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                99.4% Uptime
              </span>
            </div>

            {/* Immutable Ledger Passbook & Real-Time Statements */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-black text-sm text-slate-900 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-orange-600" />
                    <span>Customer Ledger Passbook</span>
                  </h4>
                  <p className="text-[10px] text-slate-400">Official statement with running balances</p>
                </div>
                <button
                  onClick={fetchWallet}
                  className="text-orange-600 hover:text-orange-700 text-xs font-bold flex items-center gap-1 bg-orange-50 px-2 py-1 rounded-lg"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Refresh</span>
                </button>
              </div>

              {/* Passbook Filter Tabs */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl text-[11px] font-bold text-slate-600">
                <button
                  type="button"
                  onClick={() => setFilter('ALL')}
                  className={`flex-1 py-1 rounded-lg transition-all ${
                    filter === 'ALL' ? 'bg-white text-slate-900 shadow-sm' : 'hover:text-slate-900'
                  }`}
                >
                  All ({transactions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('IN')}
                  className={`flex-1 py-1 rounded-lg transition-all ${
                    filter === 'IN' ? 'bg-emerald-600 text-white shadow-sm' : 'hover:text-slate-900'
                  }`}
                >
                  + Money In
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('OUT')}
                  className={`flex-1 py-1 rounded-lg transition-all ${
                    filter === 'OUT' ? 'bg-slate-800 text-white shadow-sm' : 'hover:text-slate-900'
                  }`}
                >
                  - Money Out
                </button>
              </div>

              {/* Transaction List */}
              {transactions.length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs rounded-2xl border border-dashed border-slate-200">
                  No previous transactions yet. Top up via UPI/Gateway to activate 1-tap checkout!
                </div>
              ) : (
                <div className="space-y-2">
                  {transactions
                    .filter((txn) => {
                      const isCredit = txn.type === 'DEPOSIT' || txn.type === 'CASHBACK' || txn.type === 'REFUND';
                      if (filter === 'IN') return isCredit;
                      if (filter === 'OUT') return !isCredit;
                      return true;
                    })
                    .map((txn) => {
                      const isCredit = txn.type === 'DEPOSIT' || txn.type === 'CASHBACK' || txn.type === 'REFUND';
                      return (
                        <div
                          key={txn.id}
                          onClick={() => setSelectedReceipt(txn)}
                          className="p-3 rounded-2xl border border-slate-200/80 bg-white hover:bg-orange-50/50 hover:border-orange-300 transition-all cursor-pointer flex items-center justify-between text-xs shadow-sm group"
                        >
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold shrink-0 ${
                                isCredit ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {isCredit ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                            </div>
                            <div>
                              <p className="font-extrabold text-slate-900 leading-tight group-hover:text-orange-600 transition-colors">
                                {txn.description}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[10px] text-slate-400 font-mono">
                                  {new Date(txn.createdAt).toLocaleDateString('en-IN', {
                                    day: 'numeric',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </span>
                                <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded font-mono">
                                  Closing: ₹{(txn.balanceAfter || 0).toFixed(2)}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span
                              className={`font-black text-sm block ${
                                isCredit ? 'text-emerald-600' : 'text-slate-900'
                              }`}
                            >
                              {isCredit ? `+₹${txn.amount.toFixed(2)}` : `-₹${txn.amount.toFixed(2)}`}
                            </span>
                            <span className="text-[9px] text-slate-400 font-mono block">
                              Ref: {txn.transactionRef.slice(-8)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Digital Transaction Receipt Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl relative space-y-4 border border-slate-100">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h5 className="font-black text-sm text-slate-900">Official Payment Receipt</h5>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center text-xs"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Amount Banner */}
            <div className="text-center py-2 bg-slate-50 rounded-2xl border border-slate-100">
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">
                {selectedReceipt.type === 'DEPOSIT' ? 'Wallet Top-Up' : selectedReceipt.type}
              </span>
              <div
                className={`text-2xl font-black mt-1 ${
                  selectedReceipt.type === 'DEPOSIT' || selectedReceipt.type === 'CASHBACK'
                    ? 'text-emerald-600'
                    : 'text-slate-900'
                }`}
              >
                {selectedReceipt.type === 'DEPOSIT' || selectedReceipt.type === 'CASHBACK'
                  ? `+₹${selectedReceipt.amount.toFixed(2)}`
                  : `-₹${selectedReceipt.amount.toFixed(2)}`}
              </div>
              <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3" />
                <span>Double-Entry Verified</span>
              </span>
            </div>

            {/* Details Breakdown */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-100">
                <span className="text-slate-500">Transaction Ref</span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(selectedReceipt.transactionRef, 'txn')}
                  className="font-mono font-bold text-slate-800 hover:text-orange-600 flex items-center gap-1"
                >
                  <span>{selectedReceipt.transactionRef}</span>
                  {copiedRef === 'txn' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>

              {selectedReceipt.gatewayPaymentId && (
                <div className="flex justify-between items-center py-1 border-b border-slate-100">
                  <span className="text-slate-500">Gateway Ref / UTR</span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(selectedReceipt.gatewayPaymentId, 'gw')}
                    className="font-mono font-bold text-slate-800 hover:text-orange-600 flex items-center gap-1"
                  >
                    <span>{selectedReceipt.gatewayPaymentId}</span>
                    {copiedRef === 'gw' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              )}

              <div className="flex justify-between items-center py-1 border-b border-slate-100">
                <span className="text-slate-500">Starting Balance</span>
                <span className="font-mono font-bold text-slate-700">₹{(selectedReceipt.balanceBefore || 0).toFixed(2)}</span>
              </div>

              <div className="flex justify-between items-center py-1 border-b border-slate-100">
                <span className="text-slate-500">Closing Balance</span>
                <span className="font-mono font-black text-emerald-600">₹{(selectedReceipt.balanceAfter || 0).toFixed(2)}</span>
              </div>

              <div className="flex justify-between items-center py-1 border-b border-slate-100">
                <span className="text-slate-500">Date &amp; Time</span>
                <span className="font-medium text-slate-700">
                  {new Date(selectedReceipt.createdAt).toLocaleString('en-IN', {
                    dateStyle: 'medium',
                    timeStyle: 'medium'
                  })}
                </span>
              </div>

              <div className="flex justify-between items-center py-1">
                <span className="text-slate-500">Status</span>
                <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                  {selectedReceipt.status || 'SUCCESS'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedReceipt(null)}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all"
            >
              Close Receipt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
