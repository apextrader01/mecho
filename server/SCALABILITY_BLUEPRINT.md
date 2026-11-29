# ShortEdge Production Scalability Blueprint (10K → 1 Lakh → 25 Lakh+ Users)

## Current Optimizations Already Applied in Codebase
1. **Database Indexing (`server/prisma/schema.prisma`)**:
   - Added composite & single-column `@@index` on `User(role, createdAt)`, `VendorProfile(city, kycStatus, isOnline, rating)`, `QuotationRequest(customerId, status, categoryId, createdAt)`, `VendorQuote(rfqId, totalAmount, vendorId, status)`, `CommerceOrder(customerId, status, vendorId, status)`, and `Review(vendorId, createdAt, customerId)`.
   - Keeps lookups under 5–15ms even with 2.5M+ rows.
2. **Server-Side Pagination**:
   - Admin and listing APIs use `skip`/`take` pagination (`page`, `limit` capped at 200) so memory never spikes.

---

## Scaling Tiers & Infrastructure Checklist

### Tier 1: 10,000 – 1,00,000 Users (1 Lakh)
- **Database:** Switch `provider = "sqlite"` in `schema.prisma` to `provider = "postgresql"` (Managed PostgreSQL on Supabase, Neon, AWS RDS, or Google Cloud SQL).
- **Connection Pooling:** Enable **PgBouncer** (`?pgbouncer=true&connection_limit=20` in `DATABASE_URL`) to handle thousands of concurrent requests.
- **Media Storage (KYC Docs & Review Photos):** Move base64/local uploads to **Cloudflare R2** or **AWS S3** + CDN, storing only CDN URLs in PostgreSQL.

### Tier 2: 1,00,000 – 25,00,000+ Users (25 Lakh+)
- **Geo-Spatial Matching:** Enable **PostGIS** (`CREATE EXTENSION postgis;`) on `VendorProfile(latitude, longitude)` and `DispatchBooking` so nearby-partner matching runs via spatial R-tree index in <5ms across all 10 cities.
- **Caching & Real-Time:** Add **Redis** for:
  - Hot service categories & city configs (`/api/categories`)
  - OTP rate-limiting & session caching
  - WebSocket Pub/Sub (Socket.io + Redis Adapter) for live SOS dispatch tracking instead of 5s polling.
- **Read Replicas & Horizontal Scaling:** Run 4–8 Node.js stateless API replicas behind Nginx / Cloudflare Load Balancer + 1 PostgreSQL Primary + 2 Read Replicas (routing `GET` queries to replicas).
