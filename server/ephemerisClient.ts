import crypto from 'node:crypto';
import {
  AYANAMSA_OPTIONS,
  BirthInput,
  ChartPayload,
  DashaPeriod,
  EphemerisMode,
  HouseInfo,
  NAKSHATRAS,
  PlaceSearchResponse,
  PlaceSearchResult,
  PlanetPosition,
  RASHIS,
  TransitNote,
} from '../src/types/jyotish';
import {
  buildChartKey,
  getHouseRashiIndex,
  getWholeSignHouse,
  isValidTimezone,
  longitudeToPlacement,
  normalizeDegrees,
} from '../src/utils/formatting';

const VIMSHOTTARI_ORDER = [
  { lord: 'Ketu', years: 7 },
  { lord: 'Venus', years: 20 },
  { lord: 'Sun', years: 6 },
  { lord: 'Moon', years: 10 },
  { lord: 'Mars', years: 7 },
  { lord: 'Rahu', years: 18 },
  { lord: 'Jupiter', years: 16 },
  { lord: 'Saturn', years: 19 },
  { lord: 'Mercury', years: 17 },
];

const PLANET_DEFS = [
  { id: 'sun', name: 'Sun', abbr: 'Su', baseLon: 118.2914, meanSpeed: 0.9602, retroChance: 0 },
  { id: 'moon', name: 'Moon', abbr: 'Mo', baseLon: 234.618, meanSpeed: 13.1764, retroChance: 0 },
  { id: 'mars', name: 'Mars', abbr: 'Ma', baseLon: 68.1422, meanSpeed: 0.6512, retroChance: 0.14 },
  { id: 'mercury', name: 'Mercury', abbr: 'Me', baseLon: 129.8831, meanSpeed: 1.3833, retroChance: 0.25 },
  { id: 'jupiter', name: 'Jupiter', abbr: 'Ju', baseLon: 194.5527, meanSpeed: 0.1841, retroChance: 0.3 },
  { id: 'venus', name: 'Venus', abbr: 'Ve', baseLon: 158.9104, meanSpeed: 1.1524, retroChance: 0.12 },
  { id: 'saturn', name: 'Saturn', abbr: 'Sa', baseLon: 317.4418, meanSpeed: -0.0684, retroChance: 0.45 },
  { id: 'rahu', name: 'Rahu', abbr: 'Ra', baseLon: 206.1205, meanSpeed: -0.0529, retroChance: 1 },
  { id: 'ketu', name: 'Ketu', abbr: 'Ke', baseLon: 26.1205, meanSpeed: -0.0529, retroChance: 1 },
];

function deterministicUnit(seed: string): number {
  const hash = crypto.createHash('sha256').update(seed).digest();
  return hash.readUInt32BE(0) / 0xffffffff;
}

function addYearsISO(dateStr: string, years: number): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return dateStr;
  const days = Math.round(years * 365.2425);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function buildMockChart(input: BirthInput): ChartPayload {
  const ayanamsaOpt =
    AYANAMSA_OPTIONS.find((opt) => opt.id === input.ayanamsa) ?? AYANAMSA_OPTIONS[0];

  const baseChartSeed = `${input.date}|${input.time}|${input.latitude.toFixed(4)}|${input.longitude.toFixed(4)}|${input.timezone}`;
  const isDefaultFixture =
    input.date === '1994-08-15' &&
    input.time.startsWith('09:42') &&
    Math.abs(input.latitude - 28.6139) < 0.01 &&
    Math.abs(input.longitude - 77.209) < 0.01;

  // Deterministic ayanamsa anchor value for the fixture (not Swiss Ephemeris computation).
  const [yearNum] = input.date.split('-').map(Number);
  const yearOffset = (yearNum - 1994) * 0.01396;
  const ayanamsaValue = Number((23.78412 + yearOffset + ayanamsaOpt.offsetDeltaDeg).toFixed(5));

  // Shift fixture longitudes by ayanamsa delta so switching ayanamsa visibly updates degrees.
  const ayanamsaShift = -ayanamsaOpt.offsetDeltaDeg;
  const chartShift = isDefaultFixture ? 0 : (deterministicUnit(baseChartSeed) - 0.5) * 320;
  const lagnaShift = isDefaultFixture ? 0 : (deterministicUnit(`lagna|${baseChartSeed}`) - 0.5) * 350;

  const lagnaLon = normalizeDegrees((isDefaultFixture ? 168.4215 : 168.4215 + lagnaShift) + ayanamsaShift);
  const lagnaPlacement = longitudeToPlacement(lagnaLon);

  let rahuLon = 0;
  const planets: PlanetPosition[] = PLANET_DEFS.map((def, idx) => {
    let lon: number;
    let retrograde = false;
    let speed = def.meanSpeed;

    if (def.id === 'rahu') {
      const jitter = isDefaultFixture ? 0 : (deterministicUnit(`rahu|${baseChartSeed}`) - 0.5) * 40;
      lon = normalizeDegrees(def.baseLon + chartShift + jitter + ayanamsaShift);
      rahuLon = lon;
      retrograde = true;
      speed = -0.0529;
    } else if (def.id === 'ketu') {
      lon = normalizeDegrees(rahuLon + 180);
      retrograde = true;
      speed = -0.0529;
    } else {
      const jitter = isDefaultFixture ? 0 : (deterministicUnit(`${def.id}|${baseChartSeed}`) - 0.5) * (idx * 29 + 18);
      lon = normalizeDegrees(def.baseLon + chartShift + jitter + ayanamsaShift);
      if (isDefaultFixture) {
        retrograde = def.id === 'saturn';
      } else {
        const retroRoll = deterministicUnit(`retro|${def.id}|${baseChartSeed}`);
        retrograde = retroRoll < def.retroChance;
      }
      speed = retrograde ? -Math.abs(def.meanSpeed * 0.45) : Math.abs(def.meanSpeed);
    }

    const placement = longitudeToPlacement(lon);
    return {
      id: def.id,
      name: def.name,
      abbr: def.abbr,
      longitude: Number(lon.toFixed(4)),
      rashi_index: placement.rashiIndex,
      rashi: placement.rashi,
      degree_in_sign: Number(placement.degreeInSign.toFixed(4)),
      nakshatra: placement.nakshatra,
      pada: placement.pada,
      house: getWholeSignHouse(placement.rashiIndex, lagnaPlacement.rashiIndex),
      retrograde,
      speed_deg_per_day: Number(speed.toFixed(4)),
    };
  });

  const houses: HouseInfo[] = Array.from({ length: 12 }, (_, idx) => {
    const house = idx + 1;
    const rashiIndex = getHouseRashiIndex(house, lagnaPlacement.rashiIndex);
    return {
      house,
      rashi_index: rashiIndex,
      rashi: RASHIS[rashiIndex].en,
      cusp_longitude: Number(normalizeDegrees(rashiIndex * 30 + lagnaPlacement.degreeInSign).toFixed(4)),
    };
  });

  // Fixture Vimshottari sequence anchored to the Moon nakshatra lord.
  const moon = planets.find((p) => p.id === 'moon')!;
  const moonNakIdx = Math.floor(moon.longitude / (360 / 27)) % 27;
  const moonNakLord = NAKSHATRAS[moonNakIdx].lord;
  const startOrderIdx = Math.max(0, VIMSHOTTARI_ORDER.findIndex((o) => o.lord === moonNakLord));

  let cursorDate = input.date;
  const nowIsoDate = new Date().toISOString().slice(0, 10);
  const mahadashaTimeline: DashaPeriod[] = [];

  for (let i = 0; i < 6; i++) {
    const item = VIMSHOTTARI_ORDER[(startOrderIdx + i) % VIMSHOTTARI_ORDER.length];
    const duration = i === 0 ? Number((item.years * 0.42).toFixed(2)) : item.years;
    const endDate = addYearsISO(cursorDate, duration);
    const isCurrent = cursorDate <= nowIsoDate && nowIsoDate < endDate;
    mahadashaTimeline.push({
      lord: item.lord,
      start_date: cursorDate,
      end_date: endDate,
      duration_years: duration,
      is_current: isCurrent,
    });
    cursorDate = endDate;
  }

  const currentMaha =
    mahadashaTimeline.find((m) => m.is_current) ?? mahadashaTimeline[Math.min(2, mahadashaTimeline.length - 1)];
  if (!mahadashaTimeline.some((m) => m.is_current)) {
    currentMaha.is_current = true;
  }

  const currentMahaIdx = VIMSHOTTARI_ORDER.findIndex((o) => o.lord === currentMaha.lord);
  const antarLord = VIMSHOTTARI_ORDER[(currentMahaIdx + 3) % VIMSHOTTARI_ORDER.length].lord;
  const candidateAntarStart = addYearsISO(nowIsoDate, -0.6);
  const antarStart =
    candidateAntarStart >= currentMaha.start_date && candidateAntarStart < currentMaha.end_date
      ? candidateAntarStart
      : currentMaha.start_date;
  const candidateAntarEnd = addYearsISO(antarStart, 1.8);
  const antarEnd =
    candidateAntarEnd <= currentMaha.end_date ? candidateAntarEnd : currentMaha.end_date;

  const transitNotes: TransitNote[] = [
    {
      planet: 'Saturn',
      rashi: 'Pisces',
      house_from_lagna: getWholeSignHouse(11, lagnaPlacement.rashiIndex),
      house_from_moon: getWholeSignHouse(11, moon.rashi_index),
      retrograde: false,
      summary: `Fixture note: Transit Saturn in Pisces aspects axis from ${RASHIS[lagnaPlacement.rashiIndex].en} Lagna.`,
    },
    {
      planet: 'Jupiter',
      rashi: 'Cancer',
      house_from_lagna: getWholeSignHouse(3, lagnaPlacement.rashiIndex),
      house_from_moon: getWholeSignHouse(3, moon.rashi_index),
      retrograde: false,
      summary: `Fixture note: Transit Jupiter traverses Cancer relative to ${moon.rashi} Moon.`,
    },
    {
      planet: 'Rahu',
      rashi: 'Aquarius',
      house_from_lagna: getWholeSignHouse(10, lagnaPlacement.rashiIndex),
      house_from_moon: getWholeSignHouse(10, moon.rashi_index),
      retrograde: true,
      summary: `Fixture note: Mean Rahu axis crosses Aquarius/Leo in this offline snapshot.`,
    },
  ];

  // Approximate UTC timestamp label for payload contract parity (not used for astronomy in mock mode).
  const chartKey = buildChartKey(input);
  const parsedBase = new Date(`${input.date}T${input.time.slice(0, 5)}:00Z`);
  const approxUtc = Number.isNaN(parsedBase.getTime()) ? new Date().toISOString() : parsedBase.toISOString();

  return {
    ephe_mode: 'mock',
    ephe_version: 'Deterministic Mock Fixture (offline)',
    chart_key: chartKey,
    calculated_at: new Date().toISOString(),
    utc_datetime: approxUtc,
    julian_day_ut: Number((2449579.675 + (yearNum - 1994) * 365.2425).toFixed(4)),
    ayanamsa: {
      id: ayanamsaOpt.id,
      label: ayanamsaOpt.label,
      value_deg: ayanamsaValue,
    },
    native: {
      name: input.name.trim(),
      date: input.date,
      time: input.time,
      place: input.place.trim(),
      latitude: Number(input.latitude),
      longitude: Number(input.longitude),
      altitude: Number(input.altitude),
      timezone: input.timezone,
    },
    lagna: {
      longitude: Number(lagnaLon.toFixed(4)),
      rashi_index: lagnaPlacement.rashiIndex,
      rashi: lagnaPlacement.rashi,
      nakshatra: lagnaPlacement.nakshatra,
      pada: lagnaPlacement.pada,
      degree_in_sign: Number(lagnaPlacement.degreeInSign.toFixed(4)),
    },
    planets,
    houses,
    dasha: {
      system: 'Vimshottari',
      moon_nakshatra_lord: moonNakLord,
      current_mahadasha: {
        lord: currentMaha.lord,
        start_date: currentMaha.start_date,
        end_date: currentMaha.end_date,
      },
      current_antardasha: {
        lord: antarLord,
        start_date: antarStart,
        end_date: antarEnd,
      },
      mahadasha_timeline: mahadashaTimeline,
    },
    transits: {
      as_of_date: nowIsoDate,
      notes: transitNotes,
    },
  };
}

function validateRemoteUrl(rawUrl: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`LOCAL_EPHEMERIS_URL is not a valid URL: "${rawUrl}"`);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`LOCAL_EPHEMERIS_URL must use http or https protocol.`);
  }
  return parsed;
}

function assertValidChartPayload(data: unknown): ChartPayload {
  if (!data || typeof data !== 'object') {
    throw new Error('Remote ephemeris returned a non-object JSON response.');
  }
  const obj = data as Record<string, unknown>;
  if (!obj.chart_key || typeof obj.chart_key !== 'string') {
    throw new Error('Remote ephemeris response is missing string field "chart_key".');
  }
  if (!obj.ayanamsa || typeof obj.ayanamsa !== 'object') {
    throw new Error('Remote ephemeris response is missing object field "ayanamsa".');
  }
  if (!obj.lagna || typeof obj.lagna !== 'object') {
    throw new Error('Remote ephemeris response is missing object field "lagna".');
  }
  if (!Array.isArray(obj.planets) || obj.planets.length === 0) {
    throw new Error('Remote ephemeris response is missing non-empty array "planets".');
  }
  if (!Array.isArray(obj.houses) || obj.houses.length !== 12) {
    throw new Error('Remote ephemeris response must include 12 entries in "houses".');
  }
  return data as ChartPayload;
}

const OPEN_METEO_GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

function sanitizePlaceResult(raw: unknown, fallbackSource: string): PlaceSearchResult | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const name = typeof r.name === 'string' ? r.name.trim() : '';
  const lat = Number(r.latitude);
  const lon = Number(r.longitude);
  if (!name || !Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lon) || lon < -180 || lon > 180) {
    return null;
  }

  const admin1 = typeof r.admin1 === 'string' ? r.admin1.trim() : '';
  const country = typeof r.country === 'string' ? r.country.trim() : '';
  const countryCode = typeof r.country_code === 'string' ? r.country_code.trim().toUpperCase() : '';
  const rawElevation = r.altitude !== undefined ? r.altitude : r.elevation;
  const parsedAlt = Number(rawElevation);
  const altitude =
    Number.isFinite(parsedAlt) && parsedAlt >= -500 && parsedAlt <= 10000
      ? Number(parsedAlt.toFixed(1))
      : 0;
  const rawTz = typeof r.timezone === 'string' ? r.timezone.trim() : '';
  const timezone = rawTz && isValidTimezone(rawTz) ? rawTz : 'UTC';
  const labelParts = [name, admin1, country].filter(Boolean);
  const label =
    typeof r.label === 'string' && r.label.trim() ? r.label.trim() : labelParts.join(', ');
  const source = typeof r.source === 'string' && r.source.trim() ? r.source.trim() : fallbackSource;

  return {
    name,
    admin1,
    country,
    country_code: countryCode,
    label,
    latitude: Number(lat.toFixed(5)),
    longitude: Number(lon.toFixed(5)),
    altitude,
    timezone,
    source,
  };
}

function assertValidPlaceSearchResponse(data: unknown, fallbackQuery: string): PlaceSearchResponse {
  if (!data || typeof data !== 'object') {
    throw new Error('Place search service returned a non-object JSON response.');
  }
  const obj = data as Record<string, unknown>;
  const rawResults = Array.isArray(obj.results) ? obj.results : [];
  const results = rawResults
    .map((item) => sanitizePlaceResult(item, 'open-meteo'))
    .filter((item): item is PlaceSearchResult => item !== null);
  return {
    query: typeof obj.query === 'string' ? obj.query : fallbackQuery,
    results,
  };
}

export interface EphemerisClientConfig {
  mode: EphemerisMode;
  remoteUrl: string;
  timeoutMs: number;
  fetchImpl?: typeof fetch;
}

export class EphemerisClient {
  private readonly mode: EphemerisMode;
  private readonly remoteUrl: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor(config?: Partial<EphemerisClientConfig>) {
    const rawMode = (config?.mode ?? process.env.EPHEMERIS_MODE ?? 'mock').toLowerCase();
    this.mode = rawMode === 'remote' ? 'remote' : 'mock';
    this.remoteUrl = (config?.remoteUrl ?? process.env.LOCAL_EPHEMERIS_URL ?? 'http://localhost:8000').replace(
      /\/+$/,
      ''
    );
    const envTimeout = Number(process.env.LOCAL_EPHEMERIS_TIMEOUT_MS);
    this.timeoutMs =
      config?.timeoutMs ?? (Number.isFinite(envTimeout) && envTimeout > 0 ? envTimeout : 8000);
    this.fetchImpl = config?.fetchImpl ?? fetch;
  }

  getMode(): EphemerisMode {
    return this.mode;
  }

  isRemoteConfigured(): boolean {
    return Boolean(this.mode === 'remote' && this.remoteUrl);
  }

  async getKundliChart(input: BirthInput): Promise<ChartPayload> {
    if (this.mode === 'mock') {
      return buildMockChart(input);
    }

    const baseUrl = validateRemoteUrl(this.remoteUrl);
    const endpoint = new URL('/v1/charts/kundli', baseUrl);

    const response = await this.fetchImpl(endpoint.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        name: input.name.trim(),
        date: input.date,
        time: input.time,
        place: input.place.trim(),
        latitude: Number(input.latitude),
        longitude: Number(input.longitude),
        altitude: Number(input.altitude),
        timezone: input.timezone,
        ayanamsa: input.ayanamsa,
      }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!response.ok) {
      let detail = '';
      try {
        const errBody = (await response.json()) as { detail?: string; error?: string };
        detail = errBody.detail || errBody.error || '';
      } catch {
        // Ignore body parse errors
      }
      throw new Error(
        `Local Swiss Ephemeris service returned HTTP ${response.status}${detail ? `: ${detail}` : ''}.`
      );
    }

    const json = await response.json();
    const validated = assertValidChartPayload(json);
    return {
      ...validated,
      ephe_mode: 'remote',
    };
  }

  async searchPlaces(query: string, count = 6): Promise<PlaceSearchResponse> {
    if (this.mode === 'remote') {
      const baseUrl = validateRemoteUrl(this.remoteUrl);
      const endpoint = new URL('/v1/places/search', baseUrl);
      endpoint.searchParams.set('q', query);
      endpoint.searchParams.set('count', String(count));

      const response = await this.fetchImpl(endpoint.toString(), {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(this.timeoutMs),
      });

      if (!response.ok) {
        let detail = '';
        try {
          const errBody = (await response.json()) as { detail?: string; error?: string };
          detail = errBody.detail || errBody.error || '';
        } catch {
          // Ignore body parse errors
        }
        throw new Error(
          `Local place search service returned HTTP ${response.status}${detail ? `: ${detail}` : ''}.`
        );
      }

      const json = await response.json();
      return assertValidPlaceSearchResponse(json, query);
    }

    // In mock/standalone mode, query Open-Meteo Geocoding API directly and normalize to the contract shape
    const openMeteoUrl = new URL(OPEN_METEO_GEOCODING_URL);
    openMeteoUrl.searchParams.set('name', query);
    openMeteoUrl.searchParams.set('count', String(count));
    openMeteoUrl.searchParams.set('language', 'en');
    openMeteoUrl.searchParams.set('format', 'json');

    const response = await this.fetchImpl(openMeteoUrl.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!response.ok) {
      throw new Error(`Open-Meteo Geocoding API returned HTTP ${response.status}.`);
    }

    const json = await response.json();
    return assertValidPlaceSearchResponse(json, query);
  }
}

export const sharedEphemerisClient = new EphemerisClient();
