import { AppLanguage, ReadingFocus } from '../types/jyotish';

export interface UILabels {
  brand: string;
  navChart: string;
  navPlanets: string;
  navDasha: string;
  navReading: string;
  diagnosticsBtn: string;
  formTitle: string;
  formSubtitle: string;
  nameLabel: string;
  dateLabel: string;
  timeLabel: string;
  placeLabel: string;
  placeSearchHint: string;
  searchPlaceBtn: string;
  searchingPlaces: string;
  noPlacesFound: string;
  placeSearchError: string;
  clearSearchLabel: string;
  presetLabel: string;
  selectPreset: string;
  latitudeLabel: string;
  longitudeLabel: string;
  altitudeLabel: string;
  timezoneLabel: string;
  ayanamsaLabel: string;
  calculateBtn: string;
  calculatingBtn: string;
  chartTitle: string;
  chartStyleNorth: string;
  chartStyleSouth: string;
  langEnglish: string;
  langHindi: string;
  lagnaLabel: string;
  moonSignLabel: string;
  ayanamsaValLabel: string;
  retrogradeLabel: string;
  selectedHouseNote: string;
  clearSelection: string;
  planetsTitle: string;
  colPlanet: string;
  colLongitude: string;
  colRashi: string;
  colNakshatra: string;
  colPada: string;
  colHouse: string;
  colRetro: string;
  retroYes: string;
  retroNo: string;
  dashaTitle: string;
  currentMahadasha: string;
  currentAntardasha: string;
  timelineHeading: string;
  transitsTitle: string;
  transitAsOf: string;
  fromLagna: string;
  fromMoon: string;
  readingTitle: string;
  readingSubtitle: string;
  focusLabel: string;
  focusOptions: Record<ReadingFocus, string>;
  generateReadingBtn: string;
  generatingReadingBtn: string;
  sectionOverview: string;
  sectionCareer: string;
  sectionRelationships: string;
  sectionTiming: string;
  sectionDisclaimer: string;
  emptyReadingTitle: string;
  emptyReadingBody: string;
  cacheHit: string;
  cacheMiss: string;
  diagnosticsTitle: string;
  diagnosticsClose: string;
  epheModeLabel: string;
  epheVersionLabel: string;
  chartKeyLabel: string;
  chartCacheLabel: string;
  readingCacheLabel: string;
  rawPayloadLabel: string;
  copyJsonBtn: string;
  copiedBtn: string;
  mockModeNotice: string;
  housePrefix: string;
}

export const UI_LABELS: Record<AppLanguage, UILabels> = {
  en: {
    brand: 'JyotishStudio',
    navChart: 'Chart',
    navPlanets: 'Planets',
    navDasha: 'Dasha',
    navReading: 'Reading',
    diagnosticsBtn: 'Diagnostics',
    formTitle: 'Birth Details',
    formSubtitle: 'Coordinates and ayanamsa sent directly to the ephemeris service.',
    nameLabel: 'Full Name',
    dateLabel: 'Date of Birth',
    timeLabel: 'Time of Birth (24h)',
    placeLabel: 'Birth Place',
    placeSearchHint: 'Type 2+ chars to search coordinates & timezone.',
    searchPlaceBtn: 'Search',
    searchingPlaces: 'Searching locations...',
    noPlacesFound: 'No matching places found. Enter coordinates manually below.',
    placeSearchError: 'Location lookup unavailable. Enter coordinates manually or choose a preset.',
    clearSearchLabel: 'Close place results',
    presetLabel: 'Quick City Preset',
    selectPreset: 'Choose a city...',
    latitudeLabel: 'Latitude',
    longitudeLabel: 'Longitude',
    altitudeLabel: 'Altitude (m)',
    timezoneLabel: 'IANA Timezone',
    ayanamsaLabel: 'Ayanamsa',
    calculateBtn: 'Calculate Chart',
    calculatingBtn: 'Calculating...',
    chartTitle: 'Janma Kundli',
    chartStyleNorth: 'North Indian',
    chartStyleSouth: 'South Indian',
    langEnglish: 'English',
    langHindi: 'हिन्दी',
    lagnaLabel: 'Lagna',
    moonSignLabel: 'Moon Sign',
    ayanamsaValLabel: 'Ayanamsa',
    retrogradeLabel: 'Retrograde',
    selectedHouseNote: 'Highlighting',
    clearSelection: 'Clear',
    planetsTitle: 'Planetary Positions',
    colPlanet: 'Planet',
    colLongitude: 'Longitude (DMS)',
    colRashi: 'Rashi',
    colNakshatra: 'Nakshatra',
    colPada: 'Pada',
    colHouse: 'House',
    colRetro: 'Retro',
    retroYes: 'R*',
    retroNo: 'D',
    dashaTitle: 'Vimshottari Dasha',
    currentMahadasha: 'Current Mahadasha',
    currentAntardasha: 'Current Antardasha',
    timelineHeading: 'Mahadasha Sequence (Fixture Placeholder)',
    transitsTitle: 'Active Transits',
    transitAsOf: 'As of',
    fromLagna: 'from Lagna',
    fromMoon: 'from Moon',
    readingTitle: 'Interpretive Reading',
    readingSubtitle: 'Structured reading grounded strictly in the calculated chart JSON.',
    focusLabel: 'Reading Focus',
    focusOptions: {
      general: 'General Overview',
      career: 'Career & Vocation',
      relationships: 'Relationships',
      timing: 'Dasha & Timing',
    },
    generateReadingBtn: 'Generate Reading',
    generatingReadingBtn: 'Generating...',
    sectionOverview: 'Overview',
    sectionCareer: 'Career',
    sectionRelationships: 'Relationships',
    sectionTiming: 'Timing & Caveats',
    sectionDisclaimer: 'Disclaimer',
    emptyReadingTitle: 'No reading generated yet',
    emptyReadingBody:
      'Choose a focus and generate a structured reading grounded in the current planetary table and house placements.',
    cacheHit: 'Cache Hit',
    cacheMiss: 'Cache Miss',
    diagnosticsTitle: 'Service Diagnostics',
    diagnosticsClose: 'Close',
    epheModeLabel: 'Ephemeris Mode',
    epheVersionLabel: 'Engine / Fixture',
    chartKeyLabel: 'Chart Key',
    chartCacheLabel: 'Chart Cache',
    readingCacheLabel: 'Reading Cache',
    rawPayloadLabel: 'Active Chart Payload (JSON)',
    copyJsonBtn: 'Copy JSON',
    copiedBtn: 'Copied',
    mockModeNotice: 'Fixture mode active — connect your local Swiss Ephemeris FastAPI service by setting EPHEMERIS_MODE=remote.',
    housePrefix: 'House',
  },
  hi: {
    brand: 'JyotishStudio',
    navChart: 'कुंडली',
    navPlanets: 'ग्रह स्थिति',
    navDasha: 'दशा',
    navReading: 'फलादेश',
    diagnosticsBtn: 'डायग्नोस्टिक्स',
    formTitle: 'जन्म विवरण',
    formSubtitle: 'निर्देशांक और अयनांश सीधे पंचांग सेवा को भेजे जाते हैं।',
    nameLabel: 'पूरा नाम',
    dateLabel: 'जन्म तिथि',
    timeLabel: 'जन्म समय (24 घंटे)',
    placeLabel: 'जन्म स्थान',
    placeSearchHint: 'निर्देशांक, ऊँचाई और समय क्षेत्र खोजने हेतु कम से कम 2 अक्षर लिखें।',
    searchPlaceBtn: 'खोजें',
    searchingPlaces: 'स्थान खोजे जा रहे हैं...',
    noPlacesFound: 'कोई मिलता स्थान नहीं मिला। नीचे निर्देशांक स्वयं दर्ज करें।',
    placeSearchError: 'स्थान खोज सेवा अनुपलब्ध है। निर्देशांक स्वयं दर्ज करें या शहर चुनें।',
    clearSearchLabel: 'परिणाम बंद करें',
    presetLabel: 'प्रमुख शहर चुनें',
    selectPreset: 'शहर चुनें...',
    latitudeLabel: 'अक्षांश',
    longitudeLabel: 'देशांतर',
    altitudeLabel: 'ऊँचाई (मी.)',
    timezoneLabel: 'समय क्षेत्र (IANA)',
    ayanamsaLabel: 'अयनांश',
    calculateBtn: 'कुंडली बनाएं',
    calculatingBtn: 'गणना जारी...',
    chartTitle: 'जन्म कुंडली',
    chartStyleNorth: 'उत्तर भारतीय',
    chartStyleSouth: 'दक्षिण भारतीय',
    langEnglish: 'English',
    langHindi: 'हिन्दी',
    lagnaLabel: 'लग्न',
    moonSignLabel: 'चंद्र राशि',
    ayanamsaValLabel: 'अयनांश',
    retrogradeLabel: 'वक्री ग्रह',
    selectedHouseNote: 'चयनित',
    clearSelection: 'हटाएँ',
    planetsTitle: 'ग्रह स्पष्ट तालिका',
    colPlanet: 'ग्रह',
    colLongitude: 'अंश (डिग्री/मिनट/सेकंड)',
    colRashi: 'राशि',
    colNakshatra: 'नक्षत्र',
    colPada: 'पाद',
    colHouse: 'भाव',
    colRetro: 'गति',
    retroYes: 'वक्री*',
    retroNo: 'मार्गी',
    dashaTitle: 'विंशोत्तरी दशा',
    currentMahadasha: 'वर्तमान महादशा',
    currentAntardasha: 'वर्तमान अंतरदशा',
    timelineHeading: 'महादशा क्रम (फ़िक्स्चर विवरण)',
    transitsTitle: 'वर्तमान गोचर',
    transitAsOf: 'दिनांक',
    fromLagna: 'लग्न से',
    fromMoon: 'चंद्र से',
    readingTitle: 'संरचित फलादेश',
    readingSubtitle: 'केवल गणना किए गए कुंडली डेटा पर आधारित व्याख्या।',
    focusLabel: 'फलादेश विषय',
    focusOptions: {
      general: 'सामान्य अवलोकन',
      career: 'करियर एवं आजीविका',
      relationships: 'संबंध',
      timing: 'दशा एवं समय',
    },
    generateReadingBtn: 'फलादेश तैयार करें',
    generatingReadingBtn: 'तैयार हो रहा है...',
    sectionOverview: 'सारांश',
    sectionCareer: 'करियर',
    sectionRelationships: 'संबंध',
    sectionTiming: 'समय एवं सावधानियाँ',
    sectionDisclaimer: 'अस्वीकरण',
    emptyReadingTitle: 'अभी कोई फलादेश तैयार नहीं है',
    emptyReadingBody: 'विषय चुनें और वर्तमान ग्रह तालिका व भाव स्थिति के आधार पर संरचित व्याख्या प्राप्त करें।',
    cacheHit: 'कैश हिट',
    cacheMiss: 'कैश मिस',
    diagnosticsTitle: 'सेवा डायग्नोस्टिक्स',
    diagnosticsClose: 'बंद करें',
    epheModeLabel: 'इफेमेरिस मोड',
    epheVersionLabel: 'इंजन / फ़िक्स्चर',
    chartKeyLabel: 'चार्ट कुंजी',
    chartCacheLabel: 'चार्ट कैश',
    readingCacheLabel: 'फलादेश कैश',
    rawPayloadLabel: 'सक्रिय चार्ट पेलोड (JSON)',
    copyJsonBtn: 'JSON कॉपी करें',
    copiedBtn: 'कॉपी हो गया',
    mockModeNotice: 'फ़िक्स्चर मोड सक्रिय है — स्थानीय स्विस इफेमेरिस FastAPI सेवा जोड़ने हेतु EPHEMERIS_MODE=remote सेट करें।',
    housePrefix: 'भाव',
  },
};
