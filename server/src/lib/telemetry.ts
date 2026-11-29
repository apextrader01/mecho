import { Request, Response, NextFunction } from 'express';

const startedAt = Date.now();
let totalRequests = 0;
let recentTimestamps: number[] = [];
let eventLoopLagMs = 0.5;

// Sample event loop lag every 2 seconds
setInterval(() => {
  const start = performance.now();
  setImmediate(() => {
    eventLoopLagMs = Number((performance.now() - start).toFixed(2));
  });
}, 2000).unref();

export function telemetryMiddleware(req: Request, _res: Response, next: NextFunction) {
  totalRequests += 1;
  const now = Date.now();
  recentTimestamps.push(now);
  if (recentTimestamps.length > 2000) {
    recentTimestamps = recentTimestamps.filter((t) => now - t < 60_000);
  }
  next();
}

export function getTelemetrySnapshot() {
  const now = Date.now();
  recentTimestamps = recentTimestamps.filter((t) => now - t < 60_000);
  return {
    totalRequests,
    requestsLastMinute: recentTimestamps.length,
    eventLoopLagMs,
    uptimeSeconds: Math.floor((now - startedAt) / 1000)
  };
}
