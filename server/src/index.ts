import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import compression from 'compression';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { initSocketServer, getSocketMode } from './lib/socket';
import { getCacheMode, getRedisStats } from './lib/cache';
import { telemetryMiddleware, recordServerError } from './lib/telemetry';
import { rateLimitMiddleware } from './middleware/rateLimit';
import prisma from './config/prisma';

// Request ID & Logging Middleware
import crypto from 'crypto';

export function requestIdMiddleware(req: express.Request, res: express.Response, next: express.NextFunction) {
  const requestId = req.headers['x-request-id'] as string || crypto.randomBytes(16).toString('hex');
  req.headers['x-request-id'] = requestId;
  res.setHeader('X-Request-ID', requestId);
  res.setHeader('X-Request-Time', new Date().toISOString());
  next();
}

export function requestLoggingMiddleware(req: express.Request, res: express.Response, next: express.NextFunction) {
  const start = Date.now();
  const originalSend = res.send;
  res.send = function (body: any) {
    const duration = Date.now() - start;
    const logData = {
      requestId: res.getHeader('X-Request-ID'),
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: duration,
      ip: req.ip,
      userAgent: req.get('user-agent')
    };
    if (res.statusCode >= 400) {
      console.error('🔴 API Error:', logData);
    } else {
      console.log('📥 API Request:', logData);
    }
    return originalSend.call(this, body);
  };
  next();
}

import authRoutes from './routes/auth.routes';
import categoryRoutes from './routes/category.routes';
import dispatchRoutes from './routes/dispatch.routes';
import quoteRoutes from './routes/quote.routes';
import commerceRoutes from './routes/commerce.routes';
import chatRoutes from './routes/chat.routes';
import vendorRoutes from './routes/vendor.routes';
import adminRoutes from './routes/admin.routes';
import reviewRoutes from './routes/review.routes';
import walletRoutes from './routes/wallet.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const DEFAULT_ALLOWED_ORIGINS = [
  'https://shortedge.130.210.54.26.sslip.io',
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
  'http://localhost:6100',
  'http://localhost:6002',
  'http://localhost:6003',
  'http://localhost',
  'https://localhost',
  'capacitor://localhost'
];

const configuredOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const allowedOriginSet = new Set(configuredOrigins.length > 0 ? configuredOrigins : DEFAULT_ALLOWED_ORIGINS);

// Global Security Headers & Middleware
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(self), camera=(self), microphone=(self)');
  next();
});
app.use(compression());
app.use(telemetryMiddleware);
app.use(requestIdMiddleware);
app.use(requestLoggingMiddleware);
app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser / same-origin server-to-server requests without Origin header
    if (!origin || allowedOriginSet.has(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS policy blocked origin: ${origin}`));
  },
  credentials: true
}));
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));
app.use('/uploads', express.static(uploadsDir));

// Health Check - Detailed per dependency
app.get('/api/health', async (req, res) => {
  const checks: any = {
    database: false,
    cache: false,
    socket: false
  };

  try {
    await prisma.$queryRaw\`SELECT 1\`;
    checks.database = true;
  } catch {}

  try {
    const cacheStats = await getRedisStats();
    checks.cache = cacheStats.connected;
  } catch {}

  try {
    checks.socket = getSocketMode() !== 'disabled';
  } catch {}

  const allHealthy = checks.database && checks.cache && checks.socket;

  res.json({
    status: allHealthy ? 'online' : 'degraded',
    app: 'ShortEdge Hyperlocal Super-App Unified Backend',
    version: '1.0.0',
    checks,
    scaleInfrastructure: {
      cacheMode: getCacheMode(),
      socketMode: getSocketMode(),
      geoBoundingIndex: true,
      compressionEnabled: true
    },
    engines: [
      'ENGINE_A_DISPATCH (Instant GPS, Fuel Assist, 24x7 Roadside, Pharmacy, Courier)',
      'ENGINE_B_QUOTE (Multi-Vendor RFQ, Side-by-Side Comparison Matrix)',
      'ENGINE_C_COMMERCE_SUBSCRIPTIONS (Catalog, Kirana Orders, Water/Dairy Subs, Drivers)'
    ],
    timestamp: new Date().toISOString()
  });
});

const globalApiLimiter = rateLimitMiddleware({ keyPrefix: 'api-global', maxRequests: 240, windowSeconds: 60 });
app.use('/api', (req, res, next) => {
  if (req.path === '/health') return next();
  return globalApiLimiter(req, res, next);
});

// Mount Engine & Module Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/dispatch', dispatchRoutes);
app.use('/api/quotes', quoteRoutes);
app.use('/api/commerce', commerceRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/vendor', vendorRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/wallet', walletRoutes);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled API Error:', err);
  recordServerError({
    source: 'UNHANDLED_EXCEPTION',
    method: req.method,
    path: req.originalUrl || req.url,
    statusCode: 500,
    message: err?.message || 'Internal server error'
  });
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: err.message
  });
});

const httpServer = http.createServer(app);
initSocketServer(httpServer);

httpServer.listen(PORT, () => {
  console.log(`🚀 ShortEdge Unified Server + Socket.io running on http://localhost:${PORT}`);
  console.log(`📡 Health Check: http://localhost:${PORT}/api/health`);
});

const shutdown = async (signal: string) => {
  console.log(`Received ${signal}. Closing HTTP server gracefully...`);
  httpServer.close(async () => {
    await prisma.$disconnect().catch(() => {});
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 8000).unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

export default app;
