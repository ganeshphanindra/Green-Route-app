export interface RouteCalculationResult {
  source: string;
  destination: string;
  vehicle: string;
  distanceKm: number;
  distanceText: string;
  durationMinutes: number;
  durationText: string;
  fuelUsedLiters: number;
  fuelText: string;
  fuelCostRupees: number;
  costText: string;
  emissionKg: number;
  emissionText: string;
  ecoScore: string;
  recommendation: string;
  startLat: number;
  startLon: number;
  endLat: number;
  endLon: number;
}

// OpenRouteService API Key
const ORS_API_KEY =
  process.env.NEXT_PUBLIC_ORS_API_KEY ||
  '5b3ce3597851110001cf6248dae477433a334b22a99554ddafb57be5';

// High-precision Landmark Dictionary matching Android RouteRepository.java
const LANDMARK_DICT: Record<string, { lat: number; lon: number }> = {
  'saveetha school of engineering': { lat: 13.0278, lon: 80.0173 },
  'saveetha engineering college': { lat: 13.0278, lon: 80.0173 },
  'saveetha college of engineering': { lat: 13.0278, lon: 80.0173 },
  'saveetha university': { lat: 13.0278, lon: 80.0173 },
  'saveetha campus': { lat: 13.0278, lon: 80.0173 },
  'saveetha tandalam': { lat: 13.0278, lon: 80.0173 },
  'saveetha thandalam': { lat: 13.0278, lon: 80.0173 },
  'sse': { lat: 13.0278, lon: 80.0173 },
  'saveetha dental college': { lat: 13.047, lon: 80.1417 },
  'saveetha hospital': { lat: 13.047, lon: 80.1417 },
  'poonamallee': { lat: 13.0487, lon: 80.1209 },
  'poonamalle': { lat: 13.0487, lon: 80.1209 },
  'poonamallee bus terminus': { lat: 13.0487, lon: 80.1209 },
  'chennai': { lat: 13.0827, lon: 80.2707 },
  'chennai central': { lat: 13.0818, lon: 80.2777 },
  'chennai airport': { lat: 12.9941, lon: 80.1709 },
  'egmore': { lat: 13.0732, lon: 80.2609 },
  'vellore': { lat: 12.9165, lon: 79.1325 },
  'vit vellore': { lat: 12.9692, lon: 79.1559 },
  'bangalore': { lat: 12.9716, lon: 77.5946 },
  'bengaluru': { lat: 12.9716, lon: 77.5946 },
  'kanchipuram': { lat: 12.8342, lon: 79.7036 },
  'porur': { lat: 13.0382, lon: 80.1565 },
  'sriperumbudur': { lat: 12.9691, lon: 79.9431 },
  'tambaram': { lat: 12.9249, lon: 80.1 },
  'koyambedu': { lat: 13.0694, lon: 80.1948 },
  'koyambedu metro': { lat: 13.0694, lon: 80.1948 },
  'koyambedu bus terminus': { lat: 13.0694, lon: 80.1948 },
  'cmbt': { lat: 13.0694, lon: 80.1948 },
  'guindy': { lat: 13.0067, lon: 80.2206 },
  'hyderabad': { lat: 17.385, lon: 78.4867 },
  'mumbai': { lat: 19.076, lon: 72.8777 },
  'delhi': { lat: 28.6139, lon: 77.209 },
  'coimbatore': { lat: 11.0168, lon: 76.9558 },
  'madurai': { lat: 9.9252, lon: 78.1198 },
  'tirupati': { lat: 13.6288, lon: 79.4192 },
  'puducherry': { lat: 11.9416, lon: 79.8083 },
  'pondicherry': { lat: 11.9416, lon: 79.8083 },
  'chirala': { lat: 15.8246, lon: 80.3522 },
  'parchur': { lat: 15.9614, lon: 80.2646 },
  'bapatla': { lat: 15.9042, lon: 80.4674 },
  'guntur': { lat: 16.3067, lon: 80.4365 },
  'vijayawada': { lat: 16.5062, lon: 80.648 },
  'ongole': { lat: 15.5057, lon: 80.0499 },
  'nellore': { lat: 14.4426, lon: 79.9865 },
};

function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Helper to normalize geocoding query strings.
 * Handles leading/trailing spaces, repeated spaces, accidental punctuation, etc.
 */
export function normalizeGeocodingQuery(query: string): string {
  if (!query) return '';
  let cleaned = query.trim();
  // Collapse repeated spaces
  cleaned = cleaned.replace(/\s+/g, ' ');
  // Remove accidental leading/trailing punctuation (commas, periods, hyphens, etc.)
  cleaned = cleaned.replace(/^[,\.\-\_\:\;\?\!]+|[,\.\-\_\:\;\?\!]+$/g, '').trim();
  return cleaned;
}

/**
 * Helper to execute a fetch with timeout using AbortController
 */
async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs: number = 6000
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return res;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Async Location Geocoding using Landmark Dict -> Nominatim API -> Nominatim (India Context) -> Photon API (Fuzzy/Autocomplete) -> ORS Geocode API
 */
export async function geocodeLocationAsync(
  query: string
): Promise<{ lat: number; lon: number } | null> {
  const normalized = normalizeGeocodingQuery(query);
  if (!normalized) return null;

  console.log(`[GREENROUTE DEBUG] Geocoding query:\n'${normalized}'`);

  const cleanLower = normalized.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ');

  // 1. Check Landmark Dictionary
  for (const [landmark, coords] of Object.entries(LANDMARK_DICT)) {
    if (cleanLower === landmark || (landmark.length >= 4 && (cleanLower.startsWith(landmark) || cleanLower.includes(landmark)))) {
      console.log(`[GREENROUTE DEBUG] Provider:\nLandmark Dictionary`);
      console.log(`[GREENROUTE DEBUG] Result count:\n1`);
      console.log(`[GREENROUTE DEBUG] Parsed coordinates:\n(${coords.lat}, ${coords.lon})`);
      return coords;
    }
  }

  const encoded = encodeURIComponent(normalized);
  const headers = { 'User-Agent': 'GreenRouteWeb/1.0' };

  // 2. Try Nominatim Geocoding API with normalized query
  try {
    console.log(`[GREENROUTE DEBUG] Provider:\nNominatim`);
    const res = await fetchWithTimeout(
      `https://nominatim.openstreetmap.org/search?q=${encoded}&format=json&limit=5&addressdetails=1`,
      { headers },
      6000
    );
    console.log(`[GREENROUTE DEBUG] HTTP status:\n${res.status}`);
    if (res.ok) {
      const data = await res.json();
      const count = Array.isArray(data) ? data.length : 0;
      console.log(`[GREENROUTE DEBUG] Result count:\n${count}`);
      if (count > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        if (!isNaN(lat) && !isNaN(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
          console.log(`[GREENROUTE DEBUG] Parsed coordinates:\n(${lat}, ${lon})`);
          return { lat, lon };
        }
      }
    }
  } catch (e: any) {
    console.warn(`[GREENROUTE DEBUG] Nominatim fetch error for '${normalized}':`, e?.message || e);
  }

  // 3. Try Nominatim with India country context if not explicitly specified
  if (!cleanLower.includes('india')) {
    try {
      console.log(`[GREENROUTE DEBUG] Provider:\nNominatim (India Context)`);
      const res = await fetchWithTimeout(
        `https://nominatim.openstreetmap.org/search?q=${encoded}&countrycodes=in&format=json&limit=5&addressdetails=1`,
        { headers },
        6000
      );
      console.log(`[GREENROUTE DEBUG] HTTP status:\n${res.status}`);
      if (res.ok) {
        const data = await res.json();
        const count = Array.isArray(data) ? data.length : 0;
        console.log(`[GREENROUTE DEBUG] Result count:\n${count}`);
        if (count > 0) {
          const lat = parseFloat(data[0].lat);
          const lon = parseFloat(data[0].lon);
          if (!isNaN(lat) && !isNaN(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
            console.log(`[GREENROUTE DEBUG] Parsed coordinates:\n(${lat}, ${lon})`);
            return { lat, lon };
          }
        }
      }
    } catch (e: any) {
      console.warn(`[GREENROUTE DEBUG] Nominatim India fetch error for '${normalized}':`, e?.message || e);
    }
  }

  // 4. Try Photon (Komoot / OpenStreetMap) API for fuzzy matching, autocomplete, and partial locality names
  try {
    console.log(`[GREENROUTE DEBUG] Provider:\nPhoton (Fuzzy/Autocomplete)`);
    const res = await fetchWithTimeout(
      `https://photon.komoot.io/api/?q=${encoded}&limit=5`,
      {},
      6000
    );
    console.log(`[GREENROUTE DEBUG] HTTP status:\n${res.status}`);
    if (res.ok) {
      const data = await res.json();
      const features = data?.features || [];
      const count = features.length;
      console.log(`[GREENROUTE DEBUG] Result count:\n${count}`);
      if (count > 0) {
        const coords = features[0]?.geometry?.coordinates;
        if (Array.isArray(coords) && coords.length >= 2) {
          const lon = parseFloat(coords[0]);
          const lat = parseFloat(coords[1]);
          if (!isNaN(lat) && !isNaN(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
            console.log(`[GREENROUTE DEBUG] Parsed coordinates:\n(${lat}, ${lon})`);
            return { lat, lon };
          }
        }
      }
    }
  } catch (e: any) {
    console.warn(`[GREENROUTE DEBUG] Photon fetch error for '${normalized}':`, e?.message || e);
  }

  // 5. Try OpenRouteService Geocode API
  try {
    console.log(`[GREENROUTE DEBUG] Provider:\nOpenRouteService Geocode`);
    const orsUrl = `https://api.openrouteservice.org/geocode/search?api_key=${ORS_API_KEY}&text=${encoded}&size=5`;
    const res = await fetchWithTimeout(orsUrl, {}, 6000);
    console.log(`[GREENROUTE DEBUG] HTTP status:\n${res.status}`);
    if (res.ok) {
      const data = await res.json();
      const features = data?.features || [];
      const count = features.length;
      console.log(`[GREENROUTE DEBUG] Result count:\n${count}`);
      if (count > 0) {
        const coords = features[0]?.geometry?.coordinates;
        if (Array.isArray(coords) && coords.length >= 2) {
          const lon = parseFloat(coords[0]);
          const lat = parseFloat(coords[1]);
          if (!isNaN(lat) && !isNaN(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
            console.log(`[GREENROUTE DEBUG] Parsed coordinates:\n(${lat}, ${lon})`);
            return { lat, lon };
          }
        }
      }
    }
  } catch (e: any) {
    console.warn(`[GREENROUTE DEBUG] ORS geocode fetch error for '${normalized}':`, e?.message || e);
  }

  console.error(`[GREENROUTE DEBUG] All geocoding attempts failed for:\n'${normalized}'`);
  return null;
}

/**
 * Async Real Road Route Distance & Duration calculation via OSRM / OpenRouteService
 */
export async function calculateGreenRouteAsync(
  source: string,
  destination: string,
  vehicle: string = 'Car',
  customStartCoords?: { lat: number; lon: number }
): Promise<RouteCalculationResult> {
  const isCurrentLoc = source.trim().toLowerCase().startsWith('current location');
  const start = (isCurrentLoc && customStartCoords) ? customStartCoords : (await geocodeLocationAsync(source));
  const end = await geocodeLocationAsync(destination);

  if (!start) {
    console.error(`[GREENROUTE DEBUG] Failed to resolve start location: '${source}'`);
    throw new Error(`Unable to resolve starting location '${source}'`);
  }
  if (!end) {
    console.error(`[GREENROUTE DEBUG] Failed to resolve destination location: '${destination}'`);
    throw new Error(`Unable to resolve destination location '${destination}'`);
  }

  console.log(`[GREENROUTE ROUTE DEBUG]\nSource:\n${source}\nLatitude: ${start.lat}\nLongitude: ${start.lon}`);
  console.log(`[GREENROUTE ROUTE DEBUG]\nDestination:\n${destination}\nLatitude: ${end.lat}\nLongitude: ${end.lon}`);

  let distanceMeters = 0;
  let durationSeconds = 0;

  const vehicleLower = vehicle.trim().toLowerCase();

  // Determine profile for OSRM / ORS routing APIs
  // For motorized vehicles (Car, Motorbike/Bike, Bus), use 'driving' (OSRM) and 'driving-car' (ORS).
  // For non-motorized: Bicycle/Cycle -> 'bike' / 'cycling-regular', Walk -> 'foot' / 'foot-walking'.
  let osrmProfile = 'driving';
  let orsProfile = 'driving-car';
  if (vehicleLower === 'walk' || vehicleLower === 'walking') {
    osrmProfile = 'foot';
    orsProfile = 'foot-walking';
  } else if (vehicleLower === 'cycle' || vehicleLower === 'bicycle') {
    osrmProfile = 'bike';
    orsProfile = 'cycling-regular';
  } else {
    // Car, Bike (motorcycle), Bus
    osrmProfile = 'driving';
    orsProfile = 'driving-car';
  }

  // 1. Try OSRM Real Road Routing Engine API first
  try {
    const osrmUrl = `https://router.project-osrm.org/route/v1/${osrmProfile}/${start.lon},${start.lat};${end.lon},${end.lat}?overview=false`;
    console.log(`[GREENROUTE ROUTE DEBUG]\nRouting provider:\nOSRM (${osrmProfile})\nSource coordinates:\n(${start.lat}, ${start.lon})\nDestination coordinates:\n(${end.lat}, ${end.lon})`);
    const res = await fetchWithTimeout(osrmUrl, {}, 8000);
    console.log(`[GREENROUTE ROUTE DEBUG]\nRequest status:\n${res.status}`);
    if (res.ok) {
      const data = await res.json();
      if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
        distanceMeters = parseFloat(data.routes[0].distance);
        durationSeconds = parseFloat(data.routes[0].duration);
        console.log(`[GREENROUTE ROUTE DEBUG]\nRAW ROUTE DISTANCE:\n${distanceMeters} meters`);
        console.log(`[GREENROUTE ROUTE DEBUG]\nRAW ROUTE DURATION:\n${durationSeconds} seconds`);
      }
    }
  } catch (e: any) {
    console.warn('[GREENROUTE ROUTE DEBUG] OSRM routing fetch failed:', e?.message || e);
  }

  // 2. Try OpenRouteService Directions V2 API if OSRM failed
  if (distanceMeters <= 0 || durationSeconds <= 0) {
    try {
      const orsUrl = `https://api.openrouteservice.org/v2/directions/${orsProfile}?start=${start.lon},${start.lat}&end=${end.lon},${end.lat}`;
      console.log(`[GREENROUTE ROUTE DEBUG]\nRouting provider:\nOpenRouteService (${orsProfile})\nSource coordinates:\n(${start.lat}, ${start.lon})\nDestination coordinates:\n(${end.lat}, ${end.lon})`);
      const res = await fetchWithTimeout(
        orsUrl,
        {
          headers: {
            Authorization: ORS_API_KEY,
            'Content-Type': 'application/json',
          },
        },
        8000
      );
      console.log(`[GREENROUTE ROUTE DEBUG]\nRequest status:\n${res.status}`);
      if (res.ok) {
        const data = await res.json();
        if (data.features && data.features.length > 0) {
          const summary = data.features[0].properties.summary;
          distanceMeters = parseFloat(summary.distance);
          durationSeconds = parseFloat(summary.duration);
          console.log(`[GREENROUTE ROUTE DEBUG]\nRAW ROUTE DISTANCE:\n${distanceMeters} meters`);
          console.log(`[GREENROUTE ROUTE DEBUG]\nRAW ROUTE DURATION:\n${durationSeconds} seconds`);
        }
      }
    } catch (e: any) {
      console.warn('[GREENROUTE ROUTE DEBUG] ORS routing fetch failed:', e?.message || e);
    }
  }

  // Strictly enforce real routing API response — NO fake Haversine or estimated fallback
  if (distanceMeters <= 0 || durationSeconds <= 0) {
    console.error(`[GREENROUTE ROUTE DEBUG] Failed to retrieve real road route between '${source}' and '${destination}'`);
    throw new Error(`Unable to calculate route between '${source}' and '${destination}'. Please check the locations and try again.`);
  }

  const distanceKm = Number((distanceMeters / 1000.0).toFixed(2));
  const totalMinutes = Math.round(durationSeconds / 60.0);
  const durationMinutes = Math.max(1, totalMinutes);

  let durationText = `${durationMinutes} mins`;
  if (totalMinutes >= 60) {
    const hrs = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    durationText = mins > 0 ? `${hrs} hrs ${mins} mins` : `${hrs} hrs`;
  }

  console.log('[GREENROUTE DEBUG] Final Distance KM:', distanceKm);
  console.log('[GREENROUTE DEBUG] Final Travel Time:', durationText);

  // Dynamic fuel price resolution matching Android SettingsManager.java
  const applicablePrice = getApplicableFuelPrice(vehicle);

  let fuelUsed = 0.0;
  let fuelCost = 0.0;
  let emission = 0.0;
  let ecoScore = '★★★★★';
  let recommendation = '🌱 Best Eco-Friendly Choice';

  if (vehicleLower === 'cycle' || vehicleLower === 'bicycle' || vehicleLower === 'walk' || vehicleLower === 'walking') {
    fuelUsed = 0.0;
    fuelCost = 0.0;
    emission = 0.0;
    ecoScore = '★★★★★';
    recommendation = '🌱 Best Eco-Friendly Choice';
  } else if (vehicleLower === 'bus') {
    fuelUsed = distanceKm / 4.0;
    fuelCost = fuelUsed * applicablePrice;
    emission = distanceKm * 0.05;
    ecoScore = '★★★★☆';
    recommendation = '🍃 Recommended Eco Transit';
  } else if (vehicleLower === 'bike' || vehicleLower === 'motorbike') {
    fuelUsed = distanceKm / 45.0;
    fuelCost = fuelUsed * applicablePrice;
    emission = distanceKm * 0.07;
    ecoScore = emission < 5.0 ? '★★★★☆' : '★★★☆☆';
    recommendation = '⚡ Consider Bus or Cycle for lower emissions';
  } else {
    // Car / Default
    fuelUsed = distanceKm / 15.0;
    fuelCost = fuelUsed * applicablePrice;
    emission = distanceKm * 0.12;
    ecoScore = emission < 10.0 ? '★★★☆☆' : '★★☆☆☆';
    recommendation = '🚘 Consider Bus or Cycle for lower emissions';
  }

  const fuelText = fuelUsed === 0.0 ? '0.00 L' : `${fuelUsed.toFixed(2)} L`;
  const costText = fuelCost === 0.0 ? '₹0.00' : `₹${fuelCost.toFixed(2)}`;
  const emissionText = `${emission.toFixed(2)} kg`;

  const result: RouteCalculationResult = {
    source,
    destination,
    vehicle,
    distanceKm,
    distanceText: `${distanceKm.toFixed(2)} km`,
    durationMinutes,
    durationText,
    fuelUsedLiters: Number(fuelUsed.toFixed(2)),
    fuelText,
    fuelCostRupees: Number(fuelCost.toFixed(2)),
    costText,
    emissionKg: Number(emission.toFixed(2)),
    emissionText,
    ecoScore,
    recommendation,
    startLat: start.lat,
    startLon: start.lon,
    endLat: end.lat,
    endLon: end.lon,
  };

  console.log('[GREENROUTE DEBUG] Final route result:', result);
  return result;
}

/**
 * Get applicable fuel price from localStorage or default (105.0) matching Android SettingsManager.java
 */
export function getApplicableFuelPrice(vehicle: string): number {
  const DEFAULT_PRICE = 105.0;
  if (typeof window === 'undefined') return DEFAULT_PRICE;
  try {
    const isBus = vehicle && vehicle.trim().toLowerCase() === 'bus';
    if (isBus) {
      const savedDiesel = localStorage.getItem('greenroute_custom_diesel_price');
      if (savedDiesel) {
        const parsed = parseFloat(savedDiesel);
        if (!isNaN(parsed) && parsed > 0) return parsed;
      }
    } else {
      const savedPetrol = localStorage.getItem('greenroute_custom_petrol_price');
      if (savedPetrol) {
        const parsed = parseFloat(savedPetrol);
        if (!isNaN(parsed) && parsed > 0) return parsed;
      }
    }
  } catch {
    // Fallback if localStorage unavailable
  }
  return DEFAULT_PRICE;
}

/**
 * Synchronous fallback wrapper for existing components
 */
export function calculateGreenRoute(
  source: string,
  destination: string,
  vehicle: string = 'Car',
  customStartCoords?: { lat: number; lon: number }
): RouteCalculationResult {
  const start = customStartCoords || LANDMARK_DICT[source.trim().toLowerCase()] || { lat: 13.0487, lon: 80.1209 };
  const end = LANDMARK_DICT[destination.trim().toLowerCase()] || { lat: 13.0278, lon: 80.0173 };

  const directDist = haversineDistance(start.lat, start.lon, end.lat, end.lon);
  const distanceKm = Number((Math.max(1.0, directDist * 1.3)).toFixed(2));

  const vehicleLower = vehicle.trim().toLowerCase();
  let speedKmH = 40;
  if (vehicleLower === 'bike' || vehicleLower === 'motorbike') speedKmH = 35;
  else if (vehicleLower === 'bus') speedKmH = 25;
  else if (vehicleLower === 'cycle' || vehicleLower === 'bicycle') speedKmH = 15;
  else if (vehicleLower === 'walk' || vehicleLower === 'walking') speedKmH = 5;

  const durationMinutes = Math.max(1, Math.round((distanceKm / speedKmH) * 60));
  let durationText = `${durationMinutes} mins`;
  if (durationMinutes >= 60) {
    const hrs = Math.floor(durationMinutes / 60);
    const mins = durationMinutes % 60;
    durationText = mins > 0 ? `${hrs} hrs ${mins} mins` : `${hrs} hrs`;
  }

  let fuelUsed = 0.0;
  let fuelCost = 0.0;
  let emission = 0.0;
  let ecoScore = '★★★★★';
  let recommendation = '🌱 Best Eco-Friendly Choice';

  const applicablePrice = getApplicableFuelPrice(vehicle);

  if (vehicleLower === 'cycle' || vehicleLower === 'bicycle' || vehicleLower === 'walk' || vehicleLower === 'walking') {
    fuelUsed = 0.0;
    fuelCost = 0.0;
    emission = 0.0;
    ecoScore = '★★★★★';
    recommendation = '🌱 Best Eco-Friendly Choice';
  } else if (vehicleLower === 'bus') {
    fuelUsed = distanceKm / 4.0;
    fuelCost = fuelUsed * applicablePrice;
    emission = distanceKm * 0.05;
    ecoScore = '★★★★☆';
    recommendation = '🍃 Recommended Eco Transit';
  } else if (vehicleLower === 'bike' || vehicleLower === 'motorbike') {
    fuelUsed = distanceKm / 45.0;
    fuelCost = fuelUsed * applicablePrice;
    emission = distanceKm * 0.07;
    ecoScore = emission < 5.0 ? '★★★★☆' : '★★★☆☆';
    recommendation = '⚡ Consider Bus or Cycle for lower emissions';
  } else {
    fuelUsed = distanceKm / 15.0;
    fuelCost = fuelUsed * applicablePrice;
    emission = distanceKm * 0.12;
    ecoScore = emission < 10.0 ? '★★★☆☆' : '★★☆☆☆';
    recommendation = '🚘 Consider Bus or Cycle for lower emissions';
  }

  return {
    source,
    destination,
    vehicle,
    distanceKm,
    distanceText: `${distanceKm.toFixed(2)} km`,
    durationMinutes,
    durationText,
    fuelUsedLiters: Number(fuelUsed.toFixed(2)),
    fuelText: fuelUsed === 0 ? '0.00 L' : `${fuelUsed.toFixed(2)} L`,
    fuelCostRupees: Number(fuelCost.toFixed(2)),
    costText: fuelCost === 0 ? '₹0.00' : `₹${fuelCost.toFixed(2)}`,
    emissionKg: Number(emission.toFixed(2)),
    emissionText: `${emission.toFixed(2)} kg`,
    ecoScore,
    recommendation,
    startLat: start.lat,
    startLon: start.lon,
    endLat: end.lat,
    endLon: end.lon,
  };
}

/**
 * Reverse Geocoding using Nominatim API -> OpenRouteService API
 * Converts (lat, lon) coordinates into a human-readable location name
 */
export async function reverseGeocodeAsync(
  lat: number,
  lon: number
): Promise<string> {
  // 1. Try Nominatim Reverse Geocoding
  try {
    const headers = { 'User-Agent': 'GreenRouteWeb/1.0' };
    const res = await fetchWithTimeout(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`,
      { headers },
      5000
    );
    if (res.ok) {
      const data = await res.json();
      const addr = data?.address;
      if (addr) {
        const primary =
          addr.amenity ||
          addr.building ||
          addr.suburb ||
          addr.neighbourhood ||
          addr.residential ||
          addr.road ||
          addr.village ||
          addr.town ||
          addr.city_district ||
          addr.city;
        const secondary = addr.city || addr.town || addr.county || addr.state;

        if (primary && secondary && primary !== secondary) {
          return `${primary}, ${secondary}`;
        } else if (primary || secondary) {
          return primary || secondary;
        } else if (data.display_name) {
          const parts = data.display_name.split(',').map((p: string) => p.trim());
          return parts.slice(0, 2).join(', ');
        }
      }
    }
  } catch (e: any) {
    console.warn('[GREENROUTE DEBUG] Reverse geocode Nominatim error:', e?.message || e);
  }

  // 2. Try OpenRouteService Reverse Geocode API
  try {
    const orsUrl = `https://api.openrouteservice.org/geocode/reverse?api_key=${ORS_API_KEY}&point.lon=${lon}&point.lat=${lat}&size=1`;
    const res = await fetchWithTimeout(orsUrl, {}, 5000);
    if (res.ok) {
      const data = await res.json();
      const feature = data?.features?.[0];
      const props = feature?.properties;
      if (props) {
        if (props.name && props.locality && props.name !== props.locality) {
          return `${props.name}, ${props.locality}`;
        } else if (props.name || props.label) {
          const labelParts = (props.name || props.label).split(',').map((p: string) => p.trim());
          return labelParts.slice(0, 2).join(', ');
        }
      }
    }
  } catch (e: any) {
    console.warn('[GREENROUTE DEBUG] Reverse geocode ORS error:', e?.message || e);
  }

  return `Location (${lat.toFixed(4)}, ${lon.toFixed(4)})`;
}

