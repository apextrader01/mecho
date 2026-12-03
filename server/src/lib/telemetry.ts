import { Request, Response, NextFunction } from 'express';

export interface ClickRecord {
  id: string;
  timestamp: number;
  timeStr: string;
  method: string;
  path: string;
  statusCode: number;
  durationMs: number;
  clientIp: string;
  device: string;
  statusCategory: '2xx' | '3xx' | '4xx' | '5xx';
}

const startedAt = Date.now();
let totalRequests = 0;
let recentTimestamps: number[] = [];
let eventLoopLagMs = 0.5;

// Ring buffer of the last 100 requests / clicks
const MAX_STORED_CLICKS = 100;
const storedClicks: ClickRecord[] = [];

export interface ServerErrorRecord {
  id: string;
  timestamp: number;
  timeStr: string;
  source: string;
  method: string;
  path: string;
  statusCode: number;
  message: string;
}

const MAX_STORED_ERRORS = 50;
const storedErrors: ServerErrorRecord[] = [];

export function recordServerError(entry: {
  source: string;
  method: string;
  path: string;
  statusCode: number;
  message: string;
}) {
  const now = Date.now();
  storedErrors.unshift({
    id: `ERR-${now.toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
    timestamp: now,
    timeStr: new Date(now).toLocaleTimeString('en-IN', { hour12: false }),
    ...entry
  });
  if (storedErrors.length > MAX_STORED_ERRORS) {
    storedErrors.pop();
  }
}

export function getRecentErrors() {
  return storedErrors;
}

export function clearRecentErrors() {
  storedErrors.length = 0;
}

// Status and method distributions
const statusCounts: Record<string, number> = { '2xx': 0, '3xx': 0, '4xx': 0, '5xx': 0 };
const methodCounts: Record<string, number> = { GET: 0, POST: 0, PUT: 0, DELETE: 0, PATCH: 0 };
const endpointHits: Record<string, number> = {};

let totalDurationMs = 0;

// Sample event loop lag every 2 seconds
setInterval(() => {
  const start = performance.now();
  setImmediate(() => {
    eventLoopLagMs = Number((performance.now() - start).toFixed(2));
  });
}, 2000).unref();

function detectDevice(ua: string | undefined): string {
  if (!ua) return 'Desktop';
  const lower = ua.toLowerCase();
  if (lower.includes('mobile') || lower.includes('android') || lower.includes('iphone')) return 'Mobile';
  if (lower.includes('ipad') || lower.includes('tablet')) return 'Tablet';
  if (lower.includes('curl') || lower.includes('postman') || lower.includes('insomnia')) return 'API Client';
  return 'Desktop';
}

export function telemetryMiddleware(req: Request, res: Response, next: NextFunction) {
  const start = performance.now();
  totalRequests += 1;
  const now = Date.now();
  recentTimestamps.push(now);

  const method = req.method.toUpperCase();
  methodCounts[method] = (methodCounts[method] || 0) + 1;

  // Clean recent timestamps beyond 60s
  if (recentTimestamps.length > 3000) {
    recentTimestamps = recentTimestamps.filter((t) => now - t < 60_000);
  }

  // Intercept finish to capture status code & latency
  res.on('finish', () => {
    const duration = Number((performance.now() - start).toFixed(1));
    totalDurationMs += duration;

    const statusCode = res.statusCode;
    let statusCategory: '2xx' | '3xx' | '4xx' | '5xx' = '2xx';
    if (statusCode >= 500) {
      statusCategory = '5xx';
      recordServerError({
        source: 'HTTP_RESPONSE',
        method,
        path: req.originalUrl || req.url,
        statusCode,
        message: `HTTP ${statusCode} returned for ${method} ${req.originalUrl || req.url}`
      });
    } else if (statusCode >= 400) statusCategory = '4xx';
    else if (statusCode >= 300) statusCategory = '3xx';

    statusCounts[statusCategory] = (statusCounts[statusCategory] || 0) + 1;

    // Track simplified endpoint
    const cleanPath = req.baseUrl || req.path.split('?')[0];
    endpointHits[cleanPath] = (endpointHits[cleanPath] || 0) + 1;

    // Don't clutter click ring buffer with high-frequency health probes or system-core calls
    const isInternalProbe = cleanPath.includes('/system-core') || cleanPath === '/api/health';
    if (!isInternalProbe || storedClicks.length < 5) {
      const click: ClickRecord = {
        id: `REQ-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
        timestamp: now,
        timeStr: new Date(now).toLocaleTimeString('en-IN', { hour12: false }),
        method,
        path: req.originalUrl || req.url,
        statusCode,
        durationMs: duration,
        clientIp: (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip || '127.0.0.1',
        device: detectDevice(req.headers['user-agent']),
        statusCategory
      };

      storedClicks.unshift(click);
      if (storedClicks.length > MAX_STORED_CLICKS) {
        storedClicks.pop();
      }
    }
  });

  next();
}

export function getTelemetrySnapshot() {
  const now = Date.now();
  recentTimestamps = recentTimestamps.filter((t) => now - t < 60_000);

  // Top 5 endpoints
  const topEndpoints = Object.entries(endpointHits)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([path, hits]) => ({ path, hits }));

  const avgLatencyMs = totalRequests > 0 ? Number((totalDurationMs / totalRequests).toFixed(1)) : 12;

  return {
    totalRequests,
    requestsLastMinute: recentTimestamps.length,
    eventLoopLagMs,
    uptimeSeconds: Math.floor((now - startedAt) / 1000),
    avgLatencyMs,
    statusCounts,
    methodCounts,
    topEndpoints,
    storedClicks: storedClicks.slice(0, 30) // Return last 30 for live UI clickstream
  };
}
