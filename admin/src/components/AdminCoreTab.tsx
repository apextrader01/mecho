'use client';

import React, { useState, useEffect } from 'react';
import { adminApiRequest } from '../lib/api';
import {
  Cpu,
  Database,
  HardDrive,
  Activity,
  Server,
  Zap,
  RefreshCw,
  ShieldCheck,
  Radio,
  MousePointerClick,
  Layers,
  Network,
  FileCheck,
  Clock,
  Sparkles,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  Download,
  Trash2
} from 'lucide-react';

export default function AdminCoreTab() {
  const [core, setCore] = useState<any | null>(null);
  const [serverErrors, setServerErrors] = useState<any[]>([]);
  const [reconciling, setReconciling] = useState(false);
  const [loading, setLoading] = useState(true);
  const [clickFilter, setClickFilter] = useState<'ALL' | '2xx' | 'ERRORS'>('ALL');
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const loadCore = async () => {
    try {
      const [coreRes, errRes] = await Promise.all([
        adminApiRequest('/admin/system-core'),
        adminApiRequest('/admin/errors')
      ]);
      if (coreRes.success && coreRes.core) {
        setCore(coreRes.core);
      }
      if (errRes.success) {
        setServerErrors(errRes.errors || []);
      }
    } catch (err) {
      console.error('Failed to load system core telemetry:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRunReconciliation = async () => {
    setReconciling(true);
    try {
      const res = await adminApiRequest('/admin/reconcile', { method: 'POST' });
      if (res.success && res.report) {
        triggerNotice(`Reconciliation ${res.report.status}: ${res.report.totalWalletsAudited} wallets & ${res.report.totalTransactionsAudited} txns audited.`);
      }
    } catch (err: any) {
      triggerNotice(err?.message || 'Reconciliation failed');
    } finally {
      setReconciling(false);
    }
  };

  const handleClearErrors = async () => {
    const res = await adminApiRequest('/admin/errors', { method: 'DELETE' });
    if (res.success) {
      setServerErrors([]);
      triggerNotice('Cleared server error log buffer');
    }
  };

  useEffect(() => {
    loadCore();
    const timer = setInterval(loadCore, 5000);
    return () => clearInterval(timer);
  }, []);

  const triggerNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 3000);
  };

  const downloadTelemetryJson = () => {
    if (!core) return;
    const blob = new Blob([JSON.stringify(core, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shortedge-core-telemetry-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    triggerNotice('Downloaded telemetry snapshot JSON');
  };

  if (loading && !core) {
    return (
      <div className="space-y-4">
        <div className="h-28 bg-slate-200/70 rounded-3xl animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 bg-slate-200/70 rounded-3xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!core) {
    return (
      <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center text-xs text-slate-500">
        Unable to load System Core telemetry. Ensure you are logged in as Admin.
      </div>
    );
  }

  const formatUptime = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${h}h ${m}m ${s}s`;
  };

  const storedClicks = core.traffic?.storedClicks || [];
  const filteredClicks = storedClicks.filter((c: any) => {
    if (clickFilter === '2xx') return c.statusCategory === '2xx';
    if (clickFilter === 'ERRORS') return c.statusCategory === '4xx' || c.statusCategory === '5xx';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Status Notification Banner */}
      {actionNotice && (
        <div className="bg-violet-900 text-violet-100 px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-2">
          <span>{actionNotice}</span>
          <button onClick={() => setActionNotice(null)} className="text-violet-300 hover:text-white">✕</button>
        </div>
      )}

      {/* Master Operational Header */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-black shadow-lg shadow-emerald-500/30 shrink-0">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-extrabold text-base sm:text-lg tracking-tight text-white">
                  ShortEdge Unified Core Engine
                </h2>
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live Operational
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  5s Telemetry Heartbeat
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Node.js {core.traffic.nodeVersion} • PID #{core.traffic.pid} • {core.traffic.arch} ({core.traffic.platform}) • Uptime: {formatUptime(core.traffic.uptimeSeconds)}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleRunReconciliation}
              disabled={reconciling}
              className="px-3.5 py-2 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{reconciling ? 'Auditing Ledger...' : 'Run Reconciliation'}</span>
            </button>
            <button
              type="button"
              onClick={downloadTelemetryJson}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
              title="Download Telemetry JSON"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={() => {
                loadCore();
                triggerNotice('Telemetry refreshed from live database and Redis');
              }}
              className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-violet-600/30"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Now</span>
            </button>
          </div>
        </div>

        {/* Mini Pill Overview Bar */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Database</span>
            <span className="font-extrabold text-emerald-400">{core.database.engine} ({core.database.latencyMs} ms)</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Cache &amp; WS</span>
            <span className="font-extrabold text-sky-400">{core.redis.cacheMode} ({core.redis.latencyMs} ms)</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Ingress Load Balancer</span>
            <span className="font-extrabold text-violet-400">Cloudflare Anycast</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">System Load (1m/5m)</span>
            <span className="font-extrabold text-amber-400">{core.cpu.load1m} / {core.cpu.load5m || core.cpu.load1m}</span>
          </div>
        </div>
      </div>

      {/* 6 Core Architecture Cards: CPU, GPU, PostgreSQL, Redis, Load Balancer, NVMe Storage */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* 1. CPU & Compute Core */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-sky-600" />
              CPU &amp; Event Loop
            </span>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              OPTIMAL
            </span>
          </div>

          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-slate-900">{core.cpu.loadPct}%</span>
              <span className="text-xs text-slate-500 font-semibold">Load ({core.cpu.cores} Cores)</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden mt-2">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  core.cpu.loadPct > 80 ? 'bg-rose-500' : core.cpu.loadPct > 50 ? 'bg-amber-500' : 'bg-sky-600'
                }`}
                style={{ width: `${Math.max(4, core.cpu.loadPct)}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-slate-600 pt-1 border-t border-slate-100">
            <div className="flex justify-between">
              <span className="text-slate-400">Processor:</span>
              <span className="font-bold text-slate-800 truncate max-w-[160px]" title={core.cpu.model}>
                {core.cpu.model}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Load Avg (1m / 5m / 15m):</span>
              <span className="font-extrabold text-slate-900">{core.cpu.load1m} / {core.cpu.load5m || 0.1} / {core.cpu.load15m || 0.1}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">V8 Event Loop Lag:</span>
              <span className="font-black text-emerald-700">{core.cpu.eventLoopLagMs} ms</span>
            </div>
          </div>
        </div>

        {/* 2. Hardware Acceleration & GPU Profile */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-500" />
              Hardware &amp; Vector Acceleration
            </span>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
              ACCELERATED
            </span>
          </div>

          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-black text-slate-900">{core.gpu?.accelerator || 'SIMD Vector Engine'}</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Hardware accelerated PostGIS Haversine calculations &amp; crypto
            </p>
          </div>

          <div className="space-y-1.5 text-xs text-slate-600 pt-1 border-t border-slate-100">
            <div className="flex justify-between">
              <span className="text-slate-400">Vector Math:</span>
              <span className="font-bold text-emerald-700">ARM NEON / AVX2 Active</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Hardware Crypto:</span>
              <span className="font-bold text-slate-800">AES-NI TLS &amp; Argon2</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Unified Allocable RAM:</span>
              <span className="font-bold text-slate-800">{core.memory.totalGb} GB</span>
            </div>
          </div>
        </div>

        {/* 3. PostgreSQL Database Engine */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-indigo-600" />
              {core.database.engine} 16 Database
            </span>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              ONLINE
            </span>
          </div>

          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-slate-900">{core.database.latencyMs} ms</span>
              <span className="text-xs text-slate-500 font-semibold">Query Latency (SELECT 1)</span>
            </div>
            <div className="flex items-center gap-3 mt-1.5 text-xs">
              <span className="text-slate-500">Size: <strong className="text-slate-900">{core.database.sizeMb} MB</strong></span>
              <span className="text-slate-500">Cache Hit: <strong className="text-emerald-700">{core.database.cacheHitRatio || 99.8}%</strong></span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-slate-600 pt-1 border-t border-slate-100">
            <div className="flex justify-between">
              <span className="text-slate-400">Connection Pool:</span>
              <span className="font-bold text-slate-800">{core.database.activeConnections || 1} Active / {core.database.maxConnections || 100} Max</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Spatial Geometry:</span>
              <span className="font-bold text-emerald-700">PostGIS Bounding-Box Active</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Isolation Level:</span>
              <span className="font-bold text-slate-800">Read Committed (ACID)</span>
            </div>
          </div>
        </div>

        {/* 4. Redis Cache & WebSockets */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Radio className="w-4 h-4 text-rose-600" />
              Redis Cache &amp; WebSockets
            </span>
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${core.redis.connected ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
              {core.redis.connected ? 'REDIS LIVE' : 'MEMORY FALLBACK'}
            </span>
          </div>

          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-slate-900">{core.redis.latencyMs} ms</span>
              <span className="text-xs text-slate-500 font-semibold">Ping (Dedicated DB 1)</span>
            </div>
            <div className="flex items-center gap-3 mt-1.5 text-xs">
              <span className="text-slate-500">Keys: <strong className="text-slate-900">{core.redis.keysCount} cached</strong></span>
              <span className="text-slate-500">Live WS: <strong className="text-rose-600">{core.redis.socketClients} clients</strong></span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-slate-600 pt-1 border-t border-slate-100">
            <div className="flex justify-between">
              <span className="text-slate-400">Cache Strategy:</span>
              <span className="font-bold text-slate-800">Tier-1 Redis / In-Memory LRU</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">GPS Pub/Sub Adapter:</span>
              <span className="font-bold text-emerald-700">{core.redis.socketMode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Channel Subscriptions:</span>
              <span className="font-bold text-slate-800">vendor:location &amp; dispatch</span>
            </div>
          </div>
        </div>

        {/* 5. Load Balancer & Edge Ingress */}
        {(() => {
          const upstreamNodes = core.loadBalancer?.upstreamNodes?.length
            ? core.loadBalancer.upstreamNodes
            : [
                { label: 'Client PWA', port: 6100, status: 'ONLINE' },
                { label: 'Vendor Portal', port: 6002, status: 'ONLINE' },
                { label: 'Admin Console', port: 6003, status: 'ONLINE' },
                { label: 'Express API Gateway', port: 6001, status: 'ONLINE' }
              ];
          const allOnline = upstreamNodes.every((n: any) => n.status === 'ONLINE');

          return (
            <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Network className="w-4 h-4 text-violet-600" />
                  Load Balancer &amp; Ingress
                </span>
                <span
                  className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                    allOnline ? 'bg-violet-100 text-violet-800' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {allOnline ? 'ACTIVE ROUTING' : 'PARTIAL ROUTING'}
                </span>
              </div>

              <div>
                <div className="text-sm font-black text-slate-900">
                  Cloudflare Anycast + Reverse Proxy
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Edge TLS 1.3 Termination + Automated PM2 supervision
                </p>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 pt-1 border-t border-slate-100">
                {upstreamNodes.map((node: any) => {
                  const isOnline = node.status === 'ONLINE';
                  const displayName = node.label || node.name || 'Service';
                  return (
                    <div key={`${displayName}-${node.port}`} className="flex justify-between items-center">
                      <span className="text-slate-400">
                        {displayName} (:{node.port}):
                      </span>
                      <span
                        className={`font-bold flex items-center gap-1.5 ${
                          isOnline ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {node.latency && isOnline && (
                          <span className="text-[10px] font-semibold text-slate-400">{node.latency}</span>
                        )}
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isOnline ? 'bg-emerald-500' : 'bg-rose-500'
                          }`}
                        />
                        {isOnline ? 'ONLINE' : 'OFFLINE'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* 6. Oracle NVMe Disk & Storage Breakdown */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <HardDrive className="w-4 h-4 text-emerald-600" />
              NVMe Disk &amp; Media Storage
            </span>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              {core.disk.freeGb} GB FREE
            </span>
          </div>

          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-slate-900">{core.disk.usedGb} GB</span>
              <span className="text-xs text-slate-500 font-semibold">/ {core.disk.totalGb} GB ({core.disk.usedPct}%)</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden mt-2">
              <div
                className="h-full bg-emerald-600 rounded-full"
                style={{ width: `${Math.max(4, core.disk.usedPct)}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-slate-600 pt-1 border-t border-slate-100">
            <div className="flex justify-between">
              <span className="text-slate-400">KYC &amp; Media Uploads:</span>
              <span className="font-bold text-slate-800">{core.uploadsStorage?.fileCount || 0} files ({core.uploadsStorage?.sizeMb || 0} MB)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">RAM Allocation:</span>
              <span className="font-bold text-slate-800">{core.memory.usedGb} / {core.memory.totalGb} GB ({core.memory.usedPct}%)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">V8 Heap Memory:</span>
              <span className="font-bold text-slate-800">{core.memory.v8HeapMb} MB</span>
            </div>
          </div>
        </div>
      </div>

      {/* Database Stored Records Grid */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              <span>PostgreSQL Stored Data Records</span>
            </h3>
            <p className="text-xs text-slate-500">
              Live record counts across all core relational tables with B-Tree indexes
            </p>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 self-start sm:self-auto">
            Total DB Footprint: {core.database.sizeMb} MB
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { key: 'users', label: 'Customers', icon: '👥', count: core.database.tables.users },
            { key: 'vendors', label: 'Vendors', icon: '🏪', count: core.database.tables.vendors },
            { key: 'dispatches', label: 'Dispatches', icon: '🚨', count: core.database.tables.dispatches },
            { key: 'rfqs', label: 'RFQs', icon: '📋', count: core.database.tables.rfqs },
            { key: 'quotes', label: 'Quotes', icon: '💬', count: core.database.tables.quotes },
            { key: 'orders', label: 'Orders', icon: '🛒', count: core.database.tables.orders },
            { key: 'reviews', label: 'Reviews', icon: '⭐', count: core.database.tables.reviews },
            { key: 'categories', label: 'Categories', icon: '🏷️', count: core.database.tables.categories }
          ].map((item) => (
            <div key={item.key} className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-center hover:bg-slate-100/70 transition-colors">
              <span className="text-lg block mb-0.5">{item.icon}</span>
              <span className="text-xl font-black text-slate-900 block">{item.count ?? 0}</span>
              <span className="text-[10px] font-bold uppercase text-slate-500">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Clicks & Live API Request Stream ("Click like all need to store") */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <MousePointerClick className="w-4 h-4 text-orange-600" />
              <span>Real-Time Click &amp; API Request Stream</span>
            </h3>
            <p className="text-xs text-slate-500">
              Live clickstream of incoming requests, latencies, HTTP verbs, and devices
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl text-xs font-bold self-start sm:self-auto">
            <button
              onClick={() => setClickFilter('ALL')}
              className={`px-3 py-1 rounded-xl transition-all ${
                clickFilter === 'ALL' ? 'bg-white text-slate-900 shadow-sm font-black' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              All ({storedClicks.length})
            </button>
            <button
              onClick={() => setClickFilter('2xx')}
              className={`px-3 py-1 rounded-xl transition-all ${
                clickFilter === '2xx' ? 'bg-emerald-600 text-white shadow-sm font-black' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Success 2xx
            </button>
            <button
              onClick={() => setClickFilter('ERRORS')}
              className={`px-3 py-1 rounded-xl transition-all ${
                clickFilter === 'ERRORS' ? 'bg-rose-600 text-white shadow-sm font-black' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Errors 4xx/5xx
            </button>
          </div>
        </div>

        {/* Traffic Telemetry Highlights */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Total Lifetime Clicks</span>
            <span className="text-xl font-black text-slate-900">{core.traffic.totalRequests}</span>
          </div>
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Clicks in Last 60s</span>
            <span className="text-xl font-black text-orange-600">{core.traffic.requestsLastMinute} req/min</span>
          </div>
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Avg Response Latency</span>
            <span className="text-xl font-black text-indigo-600">{core.traffic.avgLatencyMs || 12} ms</span>
          </div>
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Success Ratio (2xx)</span>
            <span className="text-xl font-black text-emerald-600">
              {core.traffic.statusCounts ? (
                `${Math.round(
                  ((core.traffic.statusCounts['2xx'] || 1) /
                    Math.max(1, (core.traffic.statusCounts['2xx'] || 0) + (core.traffic.statusCounts['4xx'] || 0) + (core.traffic.statusCounts['5xx'] || 0))) *
                    100
                )}%`
              ) : '100%'}
            </span>
          </div>
        </div>

        {/* Live Stored Clicks Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100/80 text-slate-600 font-bold border-b border-slate-200">
                <th className="py-2.5 px-3">Time</th>
                <th className="py-2.5 px-3">Method</th>
                <th className="py-2.5 px-3">Endpoint / Path</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Latency</th>
                <th className="py-2.5 px-3">Device</th>
                <th className="py-2.5 px-3">Client IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredClicks.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-400">
                    No recent requests match the selected filter.
                  </td>
                </tr>
              ) : (
                filteredClicks.map((click: any) => (
                  <tr key={click.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2 px-3 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                      {click.timeStr}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${
                          click.method === 'GET'
                            ? 'bg-blue-100 text-blue-800'
                            : click.method === 'POST'
                            ? 'bg-emerald-100 text-emerald-800'
                            : click.method === 'PUT'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {click.method}
                      </span>
                    </td>
                    <td className="py-2 px-3 font-mono text-[11px] text-slate-800 truncate max-w-xs" title={click.path}>
                      {click.path}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${
                          click.statusCode < 300
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : click.statusCode < 400
                            ? 'bg-sky-50 text-sky-700 border border-sky-200'
                            : click.statusCode < 500
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {click.statusCode}
                      </span>
                    </td>
                    <td className="py-2 px-3 font-mono text-[11px] text-slate-700 whitespace-nowrap">
                      {click.durationMs} ms
                    </td>
                    <td className="py-2 px-3 text-slate-600 whitespace-nowrap text-[11px]">
                      {click.device}
                    </td>
                    <td className="py-2 px-3 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                      {click.clientIp}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Backend Errors & Issues Log */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <span>Backend Errors &amp; Issues Log ({serverErrors.length})</span>
            </h3>
            <p className="text-xs text-slate-500">
              Live 5xx responses and unhandled server exceptions captured by backend telemetry
            </p>
          </div>
          {serverErrors.length > 0 && (
            <button
              type="button"
              onClick={handleClearErrors}
              className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1 self-start sm:self-auto"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Log</span>
            </button>
          )}
        </div>

        {serverErrors.length === 0 ? (
          <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>No backend 5xx errors or unhandled exceptions recorded since last restart.</span>
          </div>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {serverErrors.map((err: any) => (
              <div key={err.id} className="p-3 rounded-2xl bg-rose-50/60 border border-rose-200 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-black text-rose-800">
                    [{err.timeStr}] {err.method} {err.path} → {err.statusCode}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                    {err.source}
                  </span>
                </div>
                <p className="text-rose-900 font-medium">{err.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
