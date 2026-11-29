-- Enable PostGIS for <5ms spatial R-tree geo-matching across 10+ cities & 25L+ users
CREATE EXTENSION IF NOT EXISTS postgis;

-- Spatial GIST index on VendorProfile coordinates
CREATE INDEX IF NOT EXISTS idx_vendor_geo
ON "VendorProfile" USING GIST (
  ST_SetSRID(ST_MakePoint("longitude", "latitude"), 4326)
);

-- Spatial GIST index on DispatchBooking pickup coordinates
CREATE INDEX IF NOT EXISTS idx_dispatch_pickup_geo
ON "DispatchBooking" USING GIST (
  ST_SetSRID(ST_MakePoint("pickupLongitude", "pickupLatitude"), 4326)
);
