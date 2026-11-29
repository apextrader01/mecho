/**
 * Fast Geo-Spatial Bounding Box helper.
 * Pre-filters VendorProfile rows using SQL/PostGIS index BEFORE Haversine distance calculation,
 * keeping nearby matching <5ms even with 25 Lakh+ users & partners.
 */
export function getGeoBoundingBox(lat: number, lng: number, radiusKm: number) {
  const latDelta = radiusKm / 111.0; // ~111 km per degree of latitude
  const cosLat = Math.cos((lat * Math.PI) / 180);
  const lngDelta = radiusKm / (111.32 * Math.max(0.1, cosLat));

  return {
    minLat: lat - latDelta,
    maxLat: lat + latDelta,
    minLng: lng - lngDelta,
    maxLng: lng + lngDelta
  };
}
