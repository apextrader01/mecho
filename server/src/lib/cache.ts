import Redis from 'ioredis';

interface MemoryEntry {
  value: string;
  expiresAt: number;
}

const memoryStore = new Map<string, MemoryEntry>();
let redisClient: Redis | null = null;
let redisReady = false;

if (process.env.REDIS_URL) {
  try {
    redisClient = new Redis(process.env.REDIS_URL, {
      maxRetriesPerRequest: 2,
      enableReadyCheck: true,
      lazyConnect: true
    });
    redisClient.on('ready', () => {
      redisReady = true;
      console.log('⚡ Redis Cache connected');
    });
    redisClient.on('error', () => {
      redisReady = false;
    });
    redisClient.connect().catch(() => {
      redisReady = false;
    });
  } catch {
    redisReady = false;
  }
}

export function getCacheMode(): 'redis' | 'memory-lru' {
  return redisClient && redisReady ? 'redis' : 'memory-lru';
}

export async function getRedisStats(): Promise<{ connected: boolean; latencyMs: number; keysCount: number }> {
  if (redisClient && redisReady) {
    try {
      const start = performance.now();
      await redisClient.ping();
      const latencyMs = Number((performance.now() - start).toFixed(2));
      const keysCount = await redisClient.dbsize();
      return { connected: true, latencyMs, keysCount };
    } catch {}
  }
  return { connected: false, latencyMs: 0, keysCount: memoryStore.size };
}

export async function cacheGet<T = any>(key: string): Promise<T | null> {
  if (redisClient && redisReady) {
    try {
      const raw = await redisClient.get(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {}
  }
  const entry = memoryStore.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryStore.delete(key);
    return null;
  }
  return JSON.parse(entry.value) as T;
}

export async function cacheSet(key: string, value: any, ttlSeconds = 300): Promise<void> {
  const serialized = JSON.stringify(value);
  if (redisClient && redisReady) {
    try {
      await redisClient.set(key, serialized, 'EX', ttlSeconds);
      return;
    } catch {}
  }
  if (memoryStore.size > 5000) {
    const firstKey = memoryStore.keys().next().value;
    if (firstKey) memoryStore.delete(firstKey);
  }
  memoryStore.set(key, {
    value: serialized,
    expiresAt: Date.now() + ttlSeconds * 1000
  });
}

export async function cacheDel(key: string): Promise<void> {
  if (redisClient && redisReady) {
    try {
      await redisClient.del(key);
    } catch {}
  }
  memoryStore.delete(key);
}

export async function incrementRateLimit(key: string, windowSeconds: number): Promise<number> {
  if (redisClient && redisReady) {
    try {
      const count = await redisClient.incr(key);
      if (count === 1) {
        await redisClient.expire(key, windowSeconds);
      }
      return count;
    } catch {}
  }
  const now = Date.now();
  const entry = memoryStore.get(key);
  if (!entry || now > entry.expiresAt) {
    memoryStore.set(key, { value: '1', expiresAt: now + windowSeconds * 1000 });
    return 1;
  }
  const next = parseInt(entry.value, 10) + 1;
  entry.value = String(next);
  return next;
}
