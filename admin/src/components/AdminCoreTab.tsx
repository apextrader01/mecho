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
  MousePointerClick
} from 'lucide-react';

export default function AdminCoreTab() {
  const [core, setCore] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const loadCore = async () => {
    try {
      const res = await adminApiRequest('/admin/system-core');
      if (res.success && res.core) {
        setCore(res.core);
      }
    } catch (err) {
      console.error('Failed to load system core telemetry:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCore();
    const timer = setInterval(loadCore, 5000);
    return () => clearInterval(timer);
  }, []);

  if (loading && !core) {
    return (
      <div className="space-y-4">
        <div className="h-24 bg-slate-200/70 rounded-3xl animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-40 bg-slate-200/70 rounded-3xl animate-pulse" />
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

  return (
    <div className="space-y-5">
      {/* Top Status Banner */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-black text-sm sm:text-base text-emerald-950 flex items-center gap-2">
              <span>ShortEdge System Core: OPERATIONAL</span>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900">
                Live 5s Sync
              </span>
            </h2>
            <p className="text-xs text-emerald-800 mt-0.5">
              {core.database.engine} + Redis ({core.redis.cacheMode}) + Socket.io ({core.redis.socketMode}) • PID #{core.traffic.pid} ({core.traffic.nodeVersion})
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadCore}
          className="px-4 py-2 rounded-xl bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-extrabold flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Telemetry</span>
        </button>
      </div>

      {/* 4 Core Infrastructure Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CPU & Event Loop */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-sky-600" />
              CPU &amp; Event Loop
            </span>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              HEALTHY
            </span>
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900">{core.cpu.loadPct}%</span>
            <span className="text-xs text-slate-500 ml-1.5 font-semibold">Load ({core.cpu.cores} vCPUs)</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full bg-sky-600 rounded-full" style={{ width: `${Math.max(4, core.cpu.loadPct)}%` }} />
          </div>
          <div className="text-[11px] text-slate-500 flex justify-between pt-1">
            <span>Event Loop Lag:</span>
            <strong className="text-slate-900">{core.cpu.eventLoopLagMs} ms</strong>
          </div>
        </div>

        {/* RAM & V8 Memory */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Server className="w-4 h-4 text-violet-600" />
              RAM &amp; V8 Memory
            </span>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              HEALTHY
            </span>
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900">{core.memory.usedGb} GB</span>
            <span className="text-xs text-slate-500 ml-1.5 font-semibold">/ {core.memory.totalGb} GB</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full bg-violet-600 rounded-full" style={{ width: `${core.memory.usedPct}%` }} />
          </div>
          <div className="text-[11px] text-slate-500 flex justify-between pt-1">
            <span>V8 Heap / RSS:</span>
            <strong className="text-slate-900">{core.memory.v8HeapMb} / {core.memory.rssMb} MB</strong>
          </div>
        </div>

        {/* PostgreSQL Database */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-indigo-600" />
              {core.database.engine} DB
            </span>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              ONLINE
            </span>
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900">{core.database.latencyMs} ms</span>
            <span className="text-xs text-slate-500 ml-1.5 font-semibold">Query Ping</span>
          </div>
          <div className="text-[11px] text-slate-500 flex justify-between pt-2 border-t border-slate-100">
            <span>Database Size:</span>
            <strong className="text-slate-900">{core.database.sizeMb} MB</strong>
          </div>
          <div className="text-[11px] text-slate-500 flex justify-between">
            <span>Geo-Bounding Index:</span>
            <strong className="text-emerald-700">✓ Active</strong>
          </div>
        </div>

        {/* Redis & WebSockets */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Radio className="w-4 h-4 text-rose-600" />
              Redis &amp; WebSockets
            </span>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              {core.redis.connected ? 'REDIS LIVE' : 'MEMORY'}
            </span>
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900">{core.redis.latencyMs} ms</span>
            <span className="text-xs text-slate-500 ml-1.5 font-semibold">Redis Ping</span>
          </div>
          <div className="text-[11px] text-slate-500 flex justify-between pt-2 border-t border-slate-100">
            <span>Cached Keys (db1):</span>
            <strong className="text-slate-900">{core.redis.keysCount} keys</strong>
          </div>
          <div className="text-[11px] text-slate-500 flex justify-between">
            <span>Live Socket Clients:</span>
            <strong className="text-slate-900">{core.redis.socketClients} connected</strong>
          </div>
        </div>
      </div>

      {/* Bottom Row: Storage, Clicks/Traffic, and Table Counts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* NVMe Storage */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-900 flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-slate-600" />
              Oracle NVMe Disk Storage
            </span>
            <span className="text-xs font-bold text-emerald-700">{core.disk.freeGb} GB Free</span>
          </div>
          <p className="text-xs text-slate-500">
            <strong>{core.disk.usedGb} GB</strong> used of <strong>{core.disk.totalGb} GB</strong> ({core.disk.usedPct}%)
          </p>
          <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${Math.max(4, core.disk.usedPct)}%` }} />
          </div>
          <p className="text-[11px] text-slate-400">
            Arch: {core.traffic.arch} ({core.traffic.platform}) • Uptime: {formatUptime(core.traffic.uptimeSeconds)}
          </p>
        </div>

        {/* Click & API Traffic Telemetry */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-900 flex items-center gap-2">
              <MousePointerClick className="w-4 h-4 text-orange-600" />
              API Clicks &amp; Load Telemetry
            </span>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-orange-100 text-orange-800">
              RATE-LIMITED
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-500 block">Total Requests</span>
              <span className="text-xl font-black text-slate-900">{core.traffic.totalRequests}</span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-500 block">Last 60 Seconds</span>
              <span className="text-xl font-black text-orange-600">{core.traffic.requestsLastMinute} req/m</span>
            </div>
          </div>
        </div>

        {/* Stored Database Records */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-600" />
              Stored PostgreSQL Data
            </span>
            <span className="text-[10px] font-bold text-slate-400">Live Counts</span>
          </div>
          <div className="grid grid-cols-4 gap-2 text-center text-xs">
            {Object.entries(core.database.tables).map(([tbl, cnt]: [string, any]) => (
              <div key={tbl} className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                <span className="font-black text-slate-900 block text-sm">{cnt}</span>
                <span className="text-[9px] font-bold uppercase text-slate-500">{tbl}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
