import { getApplicableFuelPrice } from '@/utils/routeCalculator';

export interface AndroidAnalyticsResult {
  totalTrips: number;
  totalDistanceKm: number;
  totalCo2SavedKg: number;
  totalFuelSavedL: number;
  totalMoneySaved: number;
  avgEcoScore: number;
  activeDaysThisWeek: number;
  weeklyCarbonSaved: number[]; // Mon(0)..Sun(6)
  weeklyTripsMonth: number[]; // Week 1..4 of current month
  monthlyDistances: number[]; // Last 4 months oldest..newest
  monthlyLabels: string[]; // Last 4 month short names e.g. ['Sep','Oct','Nov','Dec']
  petrolSavedL: number;
  dieselSavedL: number;
  electricPowerKwh: number;
  carTrips: number;
  bikeTrips: number;
  busTrips: number;
  cycleTrips: number;
}

export function parseNumber(val: unknown): number {
  if (typeof val === 'number') {
    return Number.isFinite(val) ? val : 0;
  }
  if (typeof val === 'string') {
    const cleaned = val.replace(/[^0-9.-]/g, '');
    const parsed = parseFloat(cleaned);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function parseDistanceNumeric(val: unknown): number {
  const d = parseNumber(val);
  return d > 500 ? d / 1000.0 : d;
}

export function parseEcoScoreNumeric(val: unknown): number {
  if (typeof val === 'string' && val.includes('★')) {
    let stars = 0;
    for (let i = 0; i < val.length; i++) {
      if (val[i] === '★') stars++;
    }
    return stars;
  }
  return parseNumber(val);
}

export function parseTimestampMs(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'number') return Number.isFinite(ts) ? ts : 0;
  if (ts instanceof Date) return ts.getTime();
  if (typeof ts === 'object') {
    const obj = ts as { toMillis?: () => number; seconds?: number; nanoseconds?: number };
    if (typeof obj.toMillis === 'function') {
      return obj.toMillis();
    }
    if (typeof obj.seconds === 'number') {
      return obj.seconds * 1000 + Math.floor((obj.nanoseconds || 0) / 1e6);
    }
  }
  return 0;
}

export function parseTripDate(dateStr: unknown, timestampMs: number): Date | null {
  if (typeof dateStr === 'string' && dateStr.trim().length > 0) {
    const s = dateStr.trim();
    // yyyy-MM-dd or yyyy/MM/dd
    let m = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(s);
    if (m) {
      const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
      if (!Number.isNaN(d.getTime())) return d;
    }
    // dd-MM-yyyy or dd/MM/yyyy
    m = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/.exec(s);
    if (m) {
      const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
      if (!Number.isNaN(d.getTime())) return d;
    }
  }
  if (timestampMs > 0) {
    const d = new Date(timestampMs);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return null;
}

export function calculateActualFuel(distanceKm: number, vehicle: string): number {
  const v = (vehicle || '').toLowerCase();
  if (v.includes('car')) return distanceKm / 15.0;
  if (v.includes('bike') || v.includes('motorcycle')) return distanceKm / 45.0;
  if (v.includes('bus')) return distanceKm / 4.0;
  if (v.includes('cycle') || v.includes('bicycle') || v.includes('walk')) return 0;
  return distanceKm / 15.0;
}

export function formatAndroidNumber(val: number): string {
  if (!Number.isFinite(val)) return '0';
  if (Math.abs(val - Math.round(val)) < 0.0001) {
    return String(Math.round(val));
  }
  return val.toFixed(1);
}

const MONTH_SHORT_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function computeAndroidAnalytics(docs: Array<Record<string, unknown>>): AndroidAnalyticsResult {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  // Start of current week (Monday 00:00:00)
  const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon..6=Sat
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const startOfWeek = new Date(currentYear, currentMonth, now.getDate() + diffToMonday, 0, 0, 0, 0);
  const startOfWeekMs = startOfWeek.getTime();

  const monthlyLabels: string[] = [];
  for (let i = 3; i >= 0; i--) {
    const d = new Date(currentYear, currentMonth - i, 1);
    monthlyLabels.push(MONTH_SHORT_NAMES[d.getMonth()]);
  }

  let totalTrips = 0;
  let totalDistanceKm = 0;
  let totalCo2SavedKg = 0;
  let totalFuelSavedL = 0;
  let totalMoneySaved = 0;
  let totalScoreSum = 0;

  const weeklyCarbonSaved = [0, 0, 0, 0, 0, 0, 0];
  const weeklyTripsMonth = [0, 0, 0, 0];
  const monthlyDistances = [0, 0, 0, 0];
  const activeDayIndices = new Set<number>();

  let petrolSavedL = 0;
  let dieselSavedL = 0;
  let electricPowerKwh = 0;

  let carTrips = 0;
  let bikeTrips = 0;
  let busTrips = 0;
  let cycleTrips = 0;

  for (const data of docs) {
    totalTrips++;

    const distanceKm = parseDistanceNumeric(data.distance);
    totalDistanceKm += distanceKm;

    const vehicle = typeof data.vehicle === 'string' ? data.vehicle : '';
    const vLower = vehicle.toLowerCase();

    const actualEmission = parseNumber(data.emission);
    const baselineEmission = distanceKm * 0.12;
    const carbonSaved =
      data.co2Saved !== undefined && data.co2Saved !== null
        ? parseNumber(data.co2Saved)
        : Math.max(0, baselineEmission - actualEmission);
    totalCo2SavedKg += carbonSaved;

    const baselineFuel = distanceKm / 15.0;
    const actualFuel = calculateActualFuel(distanceKm, vehicle);
    const fuelSaved =
      data.fuel !== undefined && data.fuel !== null
        ? parseNumber(data.fuel)
        : Math.max(0, baselineFuel - actualFuel);
    totalFuelSavedL += fuelSaved;

    const moneySaved =
      data.cost !== undefined && data.cost !== null
        ? parseNumber(data.cost)
        : fuelSaved * getApplicableFuelPrice(vehicle);
    totalMoneySaved += moneySaved;

    totalScoreSum += parseEcoScoreNumeric(data.ecoScore);

    if (vLower.includes('bus')) {
      busTrips++;
      dieselSavedL += fuelSaved;
    } else if (vLower.includes('bike') || vLower.includes('motorcycle')) {
      bikeTrips++;
      petrolSavedL += fuelSaved;
    } else if (vLower.includes('cycle') || vLower.includes('bicycle') || vLower.includes('walk')) {
      cycleTrips++;
      electricPowerKwh += distanceKm * 0.15;
    } else if (vLower.includes('ev') || vLower.includes('electric')) {
      carTrips++;
      electricPowerKwh += distanceKm * 0.15;
    } else {
      carTrips++;
      petrolSavedL += fuelSaved;
    }

    const timestampMs = parseTimestampMs(data.timestamp);
    const tripDate = parseTripDate(data.date, timestampMs);
    if (tripDate) {
      const tripMs = tripDate.getTime();
      const diffDays = Math.floor((tripMs - startOfWeekMs) / (1000 * 60 * 60 * 24));
      if (diffDays >= 0 && diffDays < 7) {
        weeklyCarbonSaved[diffDays] += carbonSaved;
        activeDayIndices.add(diffDays);
      }

      if (tripDate.getFullYear() === currentYear && tripDate.getMonth() === currentMonth) {
        const weekIdx = Math.min(3, Math.floor((tripDate.getDate() - 1) / 7));
        if (weekIdx >= 0 && weekIdx < 4) {
          weeklyTripsMonth[weekIdx]++;
        }
      }

      const monthsDiff =
        (currentYear - tripDate.getFullYear()) * 12 + (currentMonth - tripDate.getMonth());
      if (monthsDiff >= 0 && monthsDiff < 4) {
        monthlyDistances[3 - monthsDiff] += distanceKm;
      }
    }
  }

  const avgEcoScore = totalTrips > 0 ? totalScoreSum / totalTrips : 0;

  return {
    totalTrips,
    totalDistanceKm,
    totalCo2SavedKg,
    totalFuelSavedL,
    totalMoneySaved,
    avgEcoScore,
    activeDaysThisWeek: activeDayIndices.size,
    weeklyCarbonSaved,
    weeklyTripsMonth,
    monthlyDistances,
    monthlyLabels,
    petrolSavedL,
    dieselSavedL,
    electricPowerKwh,
    carTrips,
    bikeTrips,
    busTrips,
    cycleTrips,
  };
}

export function normalizeTripRecord(id: string, data: Record<string, unknown>) {
  const distanceKm = parseDistanceNumeric(data.distance);
  const vehicle = typeof data.vehicle === 'string' ? data.vehicle : 'Car';
  const actualEmission = parseNumber(data.emission);
  const co2Saved =
    data.co2Saved !== undefined && data.co2Saved !== null
      ? parseNumber(data.co2Saved)
      : Math.max(0, distanceKm * 0.12 - actualEmission);
  const baselineFuel = distanceKm / 15.0;
  const actualFuel = calculateActualFuel(distanceKm, vehicle);
  const fuel =
    data.fuel !== undefined && data.fuel !== null
      ? parseNumber(data.fuel)
      : Math.max(0, baselineFuel - actualFuel);
  const cost =
    data.cost !== undefined && data.cost !== null
      ? parseNumber(data.cost)
      : fuel * getApplicableFuelPrice(vehicle);

  return {
    id,
    userId: typeof data.userId === 'string' ? data.userId : '',
    source: typeof data.source === 'string' ? data.source : 'Unknown',
    destination: typeof data.destination === 'string' ? data.destination : 'Unknown',
    distance: distanceKm,
    duration: typeof data.duration === 'string' ? data.duration : String(data.duration || ''),
    vehicle,
    fuel,
    cost,
    emission: actualEmission,
    co2Saved,
    ecoScore: parseEcoScoreNumeric(data.ecoScore),
    date: typeof data.date === 'string' ? data.date : '',
    timestamp: parseTimestampMs(data.timestamp),
  };
}
