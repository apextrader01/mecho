export interface LocationData {
  lat: number;
  lng: number;
  address: string;
  city: string;
  area: string;
}

/**
 * Reverse geocode latitude and longitude into street area and city
 */
export async function reverseGeocode(lat: number, lng: number): Promise<LocationData> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'ShortEdge-App/1.0'
        }
      }
    );

    if (response.ok) {
      const data = await response.json();
      const addr = data.address || {};
      
      const area = 
        addr.suburb ||
        addr.neighbourhood ||
        addr.residential ||
        addr.village ||
        addr.subdistrict ||
        addr.city_district ||
        addr.road ||
        'Local Area';

      const city =
        addr.city ||
        addr.town ||
        addr.municipality ||
        addr.district ||
        addr.state_district ||
        addr.state ||
        'My City';

      const fullAddress = `${area}, ${city}`;

      return {
        lat,
        lng,
        address: fullAddress,
        city,
        area
      };
    }
  } catch (err) {
    console.warn('Reverse geocoding error:', err);
  }

  // Graceful fallback with formatted coordinates
  return {
    lat,
    lng,
    address: `GPS Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
    city: 'Current Location',
    area: 'Current Location'
  };
}

/**
 * Attempt IP-based geolocation when GPS is not granted
 */
export async function getApproximateIpLocation(): Promise<LocationData | null> {
  try {
    const res = await fetch('https://ipwho.is/');
    if (res.ok) {
      const data = await res.json();
      if (data && data.success && data.latitude && data.longitude) {
        const city = data.city || data.region || 'Nearby';
        return {
          lat: data.latitude,
          lng: data.longitude,
          address: `${city}, ${data.region || data.country}`,
          city,
          area: city
        };
      }
    }
  } catch (err) {
    console.warn('IP location fetch failed:', err);
  }
  return null;
}

/**
 * Request real device GPS location with maximum accuracy
 */
export async function detectDeviceLocation(): Promise<LocationData> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation not supported on this device'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const loc = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
          resolve(loc);
        } catch (err) {
          resolve({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            address: `GPS: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`,
            city: 'Current Location',
            area: 'Current Location'
          });
        }
      },
      async (err) => {
        console.warn('GPS location request was denied or timed out:', err);
        // Try IP fallback
        const ipLoc = await getApproximateIpLocation();
        if (ipLoc) {
          resolve(ipLoc);
        } else {
          reject(err);
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000
      }
    );
  });
}
