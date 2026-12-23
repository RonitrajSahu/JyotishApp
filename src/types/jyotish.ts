export type AyanamsaId =
  | 'lahiri'
  | 'raman'
  | 'krishnamurti'
  | 'fagan_bradley'
  | 'yukteshwar';

export type ChartStyle = 'north' | 'south';
export type AppLanguage = 'en' | 'hi';
export type EphemerisMode = 'mock' | 'remote';
export type ReadingFocus = 'general' | 'career' | 'relationships' | 'timing';

export interface AyanamsaOption {
  id: AyanamsaId;
  label: string;
  labelHi: string;
  offsetDeltaDeg: number;
}

export const AYANAMSA_OPTIONS: AyanamsaOption[] = [
  { id: 'lahiri', label: 'Lahiri (Chitrapaksha)', labelHi: 'लाहिड़ी (चित्रपक्ष)', offsetDeltaDeg: 0 },
  { id: 'raman', label: 'Raman', labelHi: 'रमन', offsetDeltaDeg: -1.446 },
  { id: 'krishnamurti', label: 'Krishnamurti (KP)', labelHi: 'कृष्णमूर्ति (केपी)', offsetDeltaDeg: -0.098 },
  { id: 'fagan_bradley', label: 'Fagan-Bradley', labelHi: 'फेगन-ब्रैडली', offsetDeltaDeg: 0.885 },
  { id: 'yukteshwar', label: 'Yukteshwar', labelHi: 'युक्तेश्वर', offsetDeltaDeg: -1.39 },
];

export const RASHIS: Array<{ index: number; en: string; hi: string; abbrEn: string; abbrHi: string; lord: string }> = [
  { index: 0, en: 'Aries', hi: 'मेष', abbrEn: 'Ar', abbrHi: 'मेष', lord: 'Mars' },
  { index: 1, en: 'Taurus', hi: 'वृषभ', abbrEn: 'Ta', abbrHi: 'वृषभ', lord: 'Venus' },
  { index: 2, en: 'Gemini', hi: 'मिथुन', abbrEn: 'Ge', abbrHi: 'मिथुन', lord: 'Mercury' },
  { index: 3, en: 'Cancer', hi: 'कर्क', abbrEn: 'Cn', abbrHi: 'कर्क', lord: 'Moon' },
  { index: 4, en: 'Leo', hi: 'सिंह', abbrEn: 'Le', abbrHi: 'सिंह', lord: 'Sun' },
  { index: 5, en: 'Virgo', hi: 'कन्या', abbrEn: 'Vi', abbrHi: 'कन्या', lord: 'Mercury' },
  { index: 6, en: 'Libra', hi: 'तुला', abbrEn: 'Li', abbrHi: 'तुला', lord: 'Venus' },
  { index: 7, en: 'Scorpio', hi: 'वृश्चिक', abbrEn: 'Sc', abbrHi: 'वृश्चिक', lord: 'Mars' },
  { index: 8, en: 'Sagittarius', hi: 'धनु', abbrEn: 'Sg', abbrHi: 'धनु', lord: 'Jupiter' },
  { index: 9, en: 'Capricorn', hi: 'मकर', abbrEn: 'Cp', abbrHi: 'मकर', lord: 'Saturn' },
  { index: 10, en: 'Aquarius', hi: 'कुंभ', abbrEn: 'Aq', abbrHi: 'कुंभ', lord: 'Saturn' },
  { index: 11, en: 'Pisces', hi: 'मीन', abbrEn: 'Pi', abbrHi: 'मीन', lord: 'Jupiter' },
];

export const NAKSHATRAS: Array<{ en: string; hi: string; lord: string }> = [
  { en: 'Ashwini', hi: 'अश्विनी', lord: 'Ketu' },
  { en: 'Bharani', hi: 'भरणी', lord: 'Venus' },
  { en: 'Krittika', hi: 'कृत्तिका', lord: 'Sun' },
  { en: 'Rohini', hi: 'रोहिणी', lord: 'Moon' },
  { en: 'Mrigashira', hi: 'मृगशिरा', lord: 'Mars' },
  { en: 'Ardra', hi: 'आर्द्रा', lord: 'Rahu' },
  { en: 'Punarvasu', hi: 'पुनर्वसु', lord: 'Jupiter' },
  { en: 'Pushya', hi: 'पुष्य', lord: 'Saturn' },
  { en: 'Ashlesha', hi: 'आश्लेषा', lord: 'Mercury' },
  { en: 'Magha', hi: 'मघा', lord: 'Ketu' },
  { en: 'Purva Phalguni', hi: 'पूर्व फाल्गुनी', lord: 'Venus' },
  { en: 'Uttara Phalguni', hi: 'उत्तर फाल्गुनी', lord: 'Sun' },
  { en: 'Hasta', hi: 'हस्त', lord: 'Moon' },
  { en: 'Chitra', hi: 'चित्रा', lord: 'Mars' },
  { en: 'Swati', hi: 'स्वाति', lord: 'Rahu' },
  { en: 'Vishakha', hi: 'विशाखा', lord: 'Jupiter' },
  { en: 'Anuradha', hi: 'अनुराधा', lord: 'Saturn' },
  { en: 'Jyeshtha', hi: 'ज्येष्ठा', lord: 'Mercury' },
  { en: 'Mula', hi: 'मूल', lord: 'Ketu' },
  { en: 'Purva Ashadha', hi: 'पूर्वाषाढ़ा', lord: 'Venus' },
  { en: 'Uttara Ashadha', hi: 'उत्तराषाढ़ा', lord: 'Sun' },
  { en: 'Shravana', hi: 'श्रवण', lord: 'Moon' },
  { en: 'Dhanishta', hi: 'धनिष्ठा', lord: 'Mars' },
  { en: 'Shatabhisha', hi: 'शतभिषा', lord: 'Rahu' },
  { en: 'Purva Bhadrapada', hi: 'पूर्व भाद्रपद', lord: 'Jupiter' },
  { en: 'Uttara Bhadrapada', hi: 'उत्तर भाद्रपद', lord: 'Saturn' },
  { en: 'Revati', hi: 'रेवती', lord: 'Mercury' },
];

export const PLANET_LABELS_HI: Record<string, { name: string; abbr: string }> = {
  sun: { name: 'सूर्य', abbr: 'सू' },
  moon: { name: 'चंद्र', abbr: 'चं' },
  mars: { name: 'मंगल', abbr: 'मं' },
  mercury: { name: 'बुध', abbr: 'बु' },
  jupiter: { name: 'गुरु', abbr: 'गु' },
  venus: { name: 'शुक्र', abbr: 'शु' },
  saturn: { name: 'शनि', abbr: 'श' },
  rahu: { name: 'राहु', abbr: 'रा' },
  ketu: { name: 'केतु', abbr: 'के' },
};

export const TIMEZONE_OPTIONS = [
  'Asia/Kolkata',
  'Asia/Kathmandu',
  'Asia/Colombo',
  'Asia/Dubai',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Australia/Sydney',
  'UTC',
];

export interface BirthInput {
  name: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM or HH:MM:SS
  place: string;
  latitude: number;
  longitude: number;
  altitude: number;
  timezone: string;
  ayanamsa: AyanamsaId;
}

export interface PlanetPosition {
  id: string;
  name: string;
  abbr: string;
  longitude: number; // 0..360 sidereal
  rashi_index: number; // 0..11
  rashi: string;
  degree_in_sign: number; // 0..30
  nakshatra: string;
  pada: number; // 1..4
  house: number; // 1..12 whole-sign from Lagna
  retrograde: boolean;
  speed_deg_per_day: number;
}

export interface LagnaInfo {
  longitude: number;
  rashi_index: number;
  rashi: string;
  nakshatra: string;
  pada: number;
  degree_in_sign: number;
}

export interface HouseInfo {
  house: number;
  rashi_index: number;
  rashi: string;
  cusp_longitude: number;
}

export interface DashaPeriod {
  lord: string;
  start_date: string;
  end_date: string;
  duration_years: number;
  is_current: boolean;
}

export interface DashaInfo {
  system: string;
  moon_nakshatra_lord: string;
  current_mahadasha: {
    lord: string;
    start_date: string;
    end_date: string;
  };
  current_antardasha: {
    lord: string;
    start_date: string;
    end_date: string;
  };
  mahadasha_timeline: DashaPeriod[];
}

export interface TransitNote {
  planet: string;
  rashi: string;
  house_from_lagna: number;
  house_from_moon: number;
  retrograde: boolean;
  summary: string;
}

export interface TransitInfo {
  as_of_date: string;
  notes: TransitNote[];
}

export interface ChartPayload {
  ephe_mode: EphemerisMode;
  ephe_version: string;
  chart_key: string;
  calculated_at: string;
  utc_datetime: string;
  julian_day_ut: number;
  ayanamsa: {
    id: AyanamsaId;
    label: string;
    value_deg: number;
  };
  native: Omit<BirthInput, 'ayanamsa'>;
  lagna: LagnaInfo;
  planets: PlanetPosition[];
  houses: HouseInfo[];
  dasha: DashaInfo;
  transits: TransitInfo;
}

export interface ChartApiResponse {
  chart: ChartPayload;
  diagnostics: {
    ephe_mode: EphemerisMode;
    ayanamsa_value: number;
    chart_key: string;
    cache_status: 'HIT' | 'MISS';
    cache_stats: CacheStats;
    remote_endpoint_configured: boolean;
    prompt_version: string;
  };
}

export interface StructuredReading {
  overview: string;
  career: string;
  relationships: string;
  timing_caveats: string;
  disclaimer: string;
}

export interface ReadingApiResponse {
  reading: StructuredReading;
  meta: {
    cache_key: string;
    chart_key: string;
    focus: ReadingFocus;
    language: AppLanguage;
    prompt_version: string;
    cache_status: 'HIT' | 'MISS';
    generated_at: string;
    model: string;
  };
  cache_stats: CacheStats;
}

export interface CacheStats {
  chart_hits: number;
  chart_misses: number;
  chart_entries: number;
  reading_hits: number;
  reading_misses: number;
  reading_entries: number;
}

export interface PlaceSearchResult {
  name: string;
  admin1: string;
  country: string;
  country_code: string;
  label: string;
  latitude: number;
  longitude: number;
  altitude: number;
  timezone: string;
  source: string;
}

export interface PlaceSearchResponse {
  query: string;
  results: PlaceSearchResult[];
}

