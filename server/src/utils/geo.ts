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

const LOCALITY_COORDS: Record<string, { lat: number; lng: number }> = {
  // Trivandrum / Thiruvananthapuram areas
  nemom: { lat: 8.4631, lng: 76.9794 },
  poojappura: { lat: 8.4945, lng: 76.9685 },
  karamana: { lat: 8.4819, lng: 76.9636 },
  technopark: { lat: 8.5581, lng: 76.8816 },
  kazhakootam: { lat: 8.5686, lng: 76.8731 },
  kowdiar: { lat: 8.5262, lng: 76.9603 },
  pattom: { lat: 8.5194, lng: 76.9412 },
  thampanoor: { lat: 8.4875, lng: 76.9525 },
  'east fort': { lat: 8.4831, lng: 76.9469 },
  kovalam: { lat: 8.4004, lng: 76.9787 },
  neyyattinkara: { lat: 8.4021, lng: 77.0872 },
  trivandrum: { lat: 8.5241, lng: 76.9366 },
  thiruvananthapuram: { lat: 8.5241, lng: 76.9366 },

  // Bangalore areas
  indiranagar: { lat: 12.9716, lng: 77.641 },
  koramangala: { lat: 12.9352, lng: 77.6245 },
  whitefield: { lat: 12.9698, lng: 77.75 },
  'hsr layout': { lat: 12.9121, lng: 77.6446 },
  'electronic city': { lat: 12.8452, lng: 77.6602 },
  jayanagar: { lat: 12.9308, lng: 77.5838 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  bengaluru: { lat: 12.9716, lng: 77.5946 },

  // Other Phase 1 Hubs
  kochi: { lat: 9.9312, lng: 76.2673 },
  kakkanad: { lat: 10.0159, lng: 76.3419 },
  edappally: { lat: 10.0261, lng: 76.3125 },
  chennai: { lat: 13.0827, lng: 80.2707 },
  hyderabad: { lat: 17.385, lng: 78.4867 },
  mumbai: { lat: 19.076, lng: 72.8777 },
  delhi: { lat: 28.6139, lng: 77.209 },
  gurgaon: { lat: 28.4595, lng: 77.0266 },
  noida: { lat: 28.5355, lng: 77.391 },
  pune: { lat: 18.5204, lng: 73.8567 },
  ahmedabad: { lat: 23.0225, lng: 72.5714 },
  jaipur: { lat: 26.9124, lng: 75.7873 },
  kolkata: { lat: 22.5726, lng: 88.3639 }
};

export function resolveLocationCoords(city?: string, address?: string): { lat: number; lng: number } | null {
  const haystack = `${address || ''} ${city || ''}`.toLowerCase();
  for (const [key, coords] of Object.entries(LOCALITY_COORDS)) {
    if (haystack.includes(key)) {
      return coords;
    }
  }
  return null;
}

const SLUG_ALIAS_GROUPS: string[][] = [
  ['local-genie', 'genie-pickup-drop'],
  ['emergency-fuel', 'fuel'],
  ['roadside-puncture', 'puncture'],
  ['emergency-pharmacy', 'pharmacy'],
  ['goods-auto-booking', 'mini-truck', 'truck'],
  ['food-delivery', 'restaurants'],
  ['homemade-food', 'home-tiffin-dabba', 'homemade-pickles-snacks'],
  ['bakery-pastry', 'home-bakes-cakes'],
  ['city-rides', 'passenger-auto', 'bike-ride', 'scooter-ride', 'auto-ride', 'car-ride', 'ola-ride']
];

export function getCategoryAliases(slug: string): string[] {
  const clean = slug.trim().toLowerCase();
  const aliases = new Set<string>([clean]);
  for (const group of SLUG_ALIAS_GROUPS) {
    if (group.includes(clean)) {
      for (const item of group) aliases.add(item);
    }
  }
  return Array.from(aliases);
}

export function vendorMatchesCategory(vendorCategoriesStr: string | null | undefined, requestedSlug: string): boolean {
  if (!vendorCategoriesStr) return false;
  const vendorCats = vendorCategoriesStr
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const aliases = getCategoryAliases(requestedSlug);
  return aliases.some((a) => vendorCats.includes(a));
}
