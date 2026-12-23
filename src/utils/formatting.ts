import {
  AYANAMSA_OPTIONS,
  AyanamsaId,
  BirthInput,
  NAKSHATRAS,
  RASHIS,
  TIMEZONE_OPTIONS,
} from '../types/jyotish';

export function normalizeDegrees(deg: number): number {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

export function formatDMS(decimalDegrees: number): string {
  const normalized = normalizeDegrees(decimalDegrees);
  const d = Math.floor(normalized);
  const minFloat = (normalized - d) * 60;
  const m = Math.floor(minFloat);
  const s = Math.round((minFloat - m) * 60);

  let finalD = d;
  let finalM = m;
  let finalS = s;

  if (finalS === 60) {
    finalS = 0;
    finalM += 1;
  }
  if (finalM === 60) {
    finalM = 0;
    finalD = (finalD + 1) % 360;
  }

  return `${String(finalD).padStart(3, '0')}° ${String(finalM).padStart(2, '0')}' ${String(finalS).padStart(2, '0')}"`;
}

export function formatSignDMS(degreeInSign: number): string {
  const clamped = ((degreeInSign % 30) + 30) % 30;
  const d = Math.floor(clamped);
  const minFloat = (clamped - d) * 60;
  const m = Math.floor(minFloat);
  const s = Math.round((minFloat - m) * 60);

  let finalD = d;
  let finalM = m;
  let finalS = s;
  if (finalS === 60) {
    finalS = 0;
    finalM += 1;
  }
  if (finalM === 60) {
    finalM = 0;
    finalD += 1;
  }
  return `${String(finalD).padStart(2, '0')}° ${String(finalM).padStart(2, '0')}' ${String(finalS).padStart(2, '0')}"`;
}

export function longitudeToPlacement(longitude: number): {
  rashiIndex: number;
  rashi: string;
  degreeInSign: number;
  nakshatraIndex: number;
  nakshatra: string;
  pada: number;
} {
  const norm = normalizeDegrees(longitude);
  const rashiIndex = Math.floor(norm / 30) % 12;
  const degreeInSign = norm - rashiIndex * 30;
  const nakshatraSpan = 360 / 27; // 13.333333...
  const nakshatraIndex = Math.floor(norm / nakshatraSpan) % 27;
  const degIntoNakshatra = norm - nakshatraIndex * nakshatraSpan;
  const pada = Math.min(4, Math.floor(degIntoNakshatra / (nakshatraSpan / 4)) + 1);

  return {
    rashiIndex,
    rashi: RASHIS[rashiIndex].en,
    degreeInSign,
    nakshatraIndex,
    nakshatra: NAKSHATRAS[nakshatraIndex].en,
    pada,
  };
}

export function buildChartKey(input: Omit<BirthInput, 'name' | 'place'> & { name?: string }): string {
  const cleanTime = input.time.replace(/:/g, '').slice(0, 6);
  const lat = Number(input.latitude).toFixed(4);
  const lon = Number(input.longitude).toFixed(4);
  const alt = Math.round(Number(input.altitude));
  const tz = input.timezone.replace(/\//g, '-');
  return `kundli_${input.date}_${cleanTime}_${lat}_${lon}_${alt}_${tz}_${input.ayanamsa}`;
}

export function getWholeSignHouse(planetRashiIndex: number, lagnaRashiIndex: number): number {
  return ((planetRashiIndex - lagnaRashiIndex + 12) % 12) + 1;
}

export function getHouseRashiIndex(houseNumber: number, lagnaRashiIndex: number): number {
  return (lagnaRashiIndex + (houseNumber - 1)) % 12;
}

/**
 * Standard South Indian fixed-sign grid mapping:
 * Row 0: Pisces(11), Aries(0), Taurus(1), Gemini(2)
 * Row 1: Aquarius(10), [center], [center], Cancer(3)
 * Row 2: Capricorn(9), [center], [center], Leo(4)
 * Row 3: Sagittarius(8), Scorpio(7), Libra(6), Virgo(5)
 */
export const SOUTH_INDIAN_GRID_CELLS: Array<{ rashiIndex: number; row: number; col: number }> = [
  { rashiIndex: 11, row: 0, col: 0 },
  { rashiIndex: 0, row: 0, col: 1 },
  { rashiIndex: 1, row: 0, col: 2 },
  { rashiIndex: 2, row: 0, col: 3 },
  { rashiIndex: 3, row: 1, col: 3 },
  { rashiIndex: 4, row: 2, col: 3 },
  { rashiIndex: 5, row: 3, col: 3 },
  { rashiIndex: 6, row: 3, col: 2 },
  { rashiIndex: 7, row: 3, col: 1 },
  { rashiIndex: 8, row: 3, col: 0 },
  { rashiIndex: 9, row: 2, col: 0 },
  { rashiIndex: 10, row: 1, col: 0 },
];

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/;
const VALID_AYANAMSAS = new Set<string>(AYANAMSA_OPTIONS.map((a) => a.id));

export function isValidTimezone(tz: string): boolean {
  if (!tz || typeof tz !== 'string') return false;
  if (TIMEZONE_OPTIONS.includes(tz)) return true;
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function validateBirthInput(raw: Partial<BirthInput>): ValidationResult {
  const errors: Record<string, string> = {};

  if (!raw.name || !raw.name.trim()) {
    errors.name = 'Name is required.';
  } else if (raw.name.trim().length > 100) {
    errors.name = 'Name must be 100 characters or fewer.';
  }

  if (!raw.date || !DATE_RE.test(raw.date)) {
    errors.date = 'Enter a valid date (YYYY-MM-DD).';
  } else {
    const parsed = new Date(`${raw.date}T00:00:00Z`);
    const [y, m, d] = raw.date.split('-').map(Number);
    if (
      Number.isNaN(parsed.getTime()) ||
      parsed.getUTCFullYear() !== y ||
      parsed.getUTCMonth() + 1 !== m ||
      parsed.getUTCDate() !== d ||
      y < 1800 ||
      y > 2200
    ) {
      errors.date = 'Date must be a valid calendar date between 1800 and 2200.';
    }
  }

  if (!raw.time || !TIME_RE.test(raw.time)) {
    errors.time = 'Enter a valid 24-hour time (HH:MM or HH:MM:SS).';
  }

  if (!raw.place || !raw.place.trim()) {
    errors.place = 'Place name is required.';
  } else if (raw.place.trim().length > 120) {
    errors.place = 'Place must be 120 characters or fewer.';
  }

  const lat = Number(raw.latitude);
  if (raw.latitude === undefined || raw.latitude === null || Number.isNaN(lat) || lat < -90 || lat > 90) {
    errors.latitude = 'Latitude must be between -90 and 90.';
  }

  const lon = Number(raw.longitude);
  if (raw.longitude === undefined || raw.longitude === null || Number.isNaN(lon) || lon < -180 || lon > 180) {
    errors.longitude = 'Longitude must be between -180 and 180.';
  }

  const alt = Number(raw.altitude ?? 0);
  if (Number.isNaN(alt) || alt < -500 || alt > 10000) {
    errors.altitude = 'Altitude must be between -500m and 10,000m.';
  }

  if (!raw.timezone || !isValidTimezone(raw.timezone)) {
    errors.timezone = 'Select a valid IANA timezone.';
  }

  if (!raw.ayanamsa || !VALID_AYANAMSAS.has(raw.ayanamsa as AyanamsaId)) {
    errors.ayanamsa = 'Select a supported ayanamsa.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function getPlanetDisplay(planetId: string, defaultName: string, defaultAbbr: string, lang: 'en' | 'hi', hiMap: Record<string, { name: string; abbr: string }>): { name: string; abbr: string } {
  if (lang === 'hi' && hiMap[planetId]) {
    return hiMap[planetId];
  }
  return { name: defaultName, abbr: defaultAbbr };
}

export interface PlaceSearchParamsResult {
  valid: boolean;
  query: string;
  count: number;
  error?: string;
}

export function validatePlaceSearchParams(
  rawQ: unknown,
  rawCount: unknown
): PlaceSearchParamsResult {
  const query = typeof rawQ === 'string' ? rawQ.trim() : '';
  if (query.length < 2 || query.length > 120) {
    return {
      valid: false,
      query,
      count: 6,
      error: 'Query parameter "q" must be between 2 and 120 characters.',
    };
  }

  let count = 6;
  if (rawCount !== undefined && rawCount !== null && rawCount !== '') {
    const str = String(rawCount).trim();
    if (!/^\d+$/.test(str)) {
      return {
        valid: false,
        query,
        count: 6,
        error: 'Query parameter "count" must be an integer between 1 and 10.',
      };
    }
    const parsed = Number(str);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 10) {
      return {
        valid: false,
        query,
        count: 6,
        error: 'Query parameter "count" must be an integer between 1 and 10.',
      };
    }
    count = parsed;
  }

  return { valid: true, query, count };
}

