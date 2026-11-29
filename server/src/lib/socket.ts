import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import Redis from 'ioredis';
import { createAdapter } from '@socket.io/redis-adapter';

let io: SocketIOServer | null = null;
let adapterMode: 'redis-pubsub' | 'single-node' = 'single-node';

export function initSocketServer(httpServer: HttpServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PATCH']
    },
    transports: ['websocket', 'polling']
  });

  if (process.env.REDIS_URL) {
    try {
      const pubClient = new Redis(process.env.REDIS_URL, { lazyConnect: true });
      const subClient = pubClient.duplicate();
      Promise.all([pubClient.connect(), subClient.connect()])
        .then(() => {
          io?.adapter(createAdapter(pubClient, subClient));
          adapterMode = 'redis-pubsub';
          console.log('📡 Socket.io Redis Pub/Sub Adapter attached');
        })
        .catch(() => {
          adapterMode = 'single-node';
        });
    } catch {
      adapterMode = 'single-node';
    }
  }

  io.on('connection', (socket) => {
    socket.on('join:user', (userId: string) => {
      if (userId) socket.join(`user:${userId}`);
    });
    socket.on('join:vendor', (vendorId: string) => {
      if (vendorId) socket.join(`vendor:${vendorId}`);
    });
    socket.on('join:city', (city: string) => {
      if (city) socket.join(`city:${city.toLowerCase()}`);
    });
    socket.on('join:vendors_broadcast', () => {
      socket.join('vendors:online');
    });
    socket.on('vendor:location', (data: { dispatchId: string; customerId: string; lat: number; lng: number }) => {
      if (data?.customerId && typeof data.lat === 'number' && typeof data.lng === 'number') {
        io?.to(`user:${data.customerId}`).emit('dispatch:location', {
          dispatchId: data.dispatchId,
          lat: data.lat,
          lng: data.lng,
          ts: Date.now()
        });
      }
    });
  });

  return io;
}

export function getSocketMode() {
  return adapterMode;
}

export function getConnectedSocketCount(): number {
  return io?.engine?.clientsCount || 0;
}

export function emitRealtimeEvent(room: string, event: string, payload: any) {
  if (!io) return;
  io.to(room).emit(event, payload);
}
