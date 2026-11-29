import { Request, Response, NextFunction } from 'express';
import { incrementRateLimit } from '../lib/cache';

interface RateLimitOptions {
  keyPrefix: string;
  maxRequests: number;
  windowSeconds: number;
}

export function rateLimitMiddleware({ keyPrefix, maxRequests, windowSeconds }: RateLimitOptions) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip || 'unknown';
      const phoneKey = req.body?.phone ? `:${String(req.body.phone).slice(-10)}` : '';
      const key = `rl:${keyPrefix}:${ip}${phoneKey}`;

      const count = await incrementRateLimit(key, windowSeconds);
      res.setHeader('X-RateLimit-Limit', String(maxRequests));
      res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxRequests - count)));

      if (count > maxRequests) {
        return res.status(429).json({
          success: false,
          error: `Too many requests. Please wait ${Math.ceil(windowSeconds / 60)} minute(s) before trying again.`
        });
      }
      next();
    } catch {
      next();
    }
  };
}
