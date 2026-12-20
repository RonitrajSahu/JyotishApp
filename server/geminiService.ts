import { GoogleGenAI } from '@google/genai';
import type {
  AppLanguage,
  ChartPayload,
  ReadingFocus,
  StructuredReading,
} from '../src/types/jyotish';

export const READING_MODEL = 'gemini-helium';

let cachedAi: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Set it in Settings > Secrets to generate AI readings.'
    );
  }
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedAi;
}

const READING_JSON_SCHEMA = {
  type: 'object',
  properties: {
    overview: {
      type: 'string',
      description:
        'Core chart synthesis grounded strictly in the provided Lagna, Moon sign, and planetary house placements. Cite only exact values present in the input JSON.',
    },
    career: {
      type: 'string',
      description:
        'Interpretive notes on career, work style, and vocational themes referencing the 10th house, 6th house, Sun, Saturn, Mercury, or active lords from the input JSON.',
    },
    relationships: {
      type: 'string',
      description:
        'Interpretive notes on partnerships, communication, and interpersonal themes referencing the 7th house, Venus, Moon, or Jupiter from the input JSON.',
    },
    timing_caveats: {
      type: 'string',
      description:
        'Notes on the provided Vimshottari Mahadasha/Antardasha sequence and transit notes, plus explicit caveats if ephe_mode is mock or birth time precision matters.',
    },
    disclaimer: {
      type: 'string',
      description:
        'Clear disclaimer stating this is reflective Vedic astrology interpretation and not medical, legal, or financial advice or guarantee.',
    },
  },
  required: ['overview', 'career', 'relationships', 'timing_caveats', 'disclaimer'],
} as const;

export async function generateStructuredReading(params: {
  chartPayload: ChartPayload;
  focus: ReadingFocus;
  language: AppLanguage;
  promptVersion: string;
}): Promise<{ reading: StructuredReading; model: string }> {
  const { chartPayload, focus, language, promptVersion } = params;
  const ai = getGeminiClient();

  const languageDirective =
    language === 'hi'
      ? 'Write every JSON field value in clear, natural, respectful Hindi (Devanagari script).'
      : 'Write every JSON field value in clear, concise, grounded English.';

  const systemInstruction = [
    'You are a careful Vedic astrology (Jyotish) interpretive assistant inside JyotishStudio.',
    'STRICT GROUNDING RULES:',
    '1. Never compute, recalculate, or invent planetary longitudes, ayanamsa math, degrees, rashis, nakshatras, padas, or house placements.',
    '2. Cite only exact values that appear in the provided chart JSON. If referencing degrees, copy them faithfully (or round cleanly without changing the sign/nakshatra).',
    '3. Never give medical diagnoses, legal opinions, or financial/investment guarantees.',
    '4. Maintain a calm, thoughtful, non-fatalistic, reflective tone.',
    '5. If ephe_mode is "mock", briefly note inside timing_caveats that the reading is based on an offline mock fixture rather than live Swiss Ephemeris data.',
    `Prompt version: ${promptVersion}.`,
    languageDirective,
  ].join('\n');

  const compactChartSummary = {
    ephe_mode: chartPayload.ephe_mode,
    chart_key: chartPayload.chart_key,
    ayanamsa: chartPayload.ayanamsa,
    lagna: chartPayload.lagna,
    planets: chartPayload.planets.map((p) => ({
      name: p.name,
      longitude: p.longitude,
      degree_in_sign: p.degree_in_sign,
      rashi: p.rashi,
      nakshatra: p.nakshatra,
      pada: p.pada,
      house: p.house,
      retrograde: p.retrograde,
    })),
    dasha: chartPayload.dasha,
    transits: chartPayload.transits,
  };

  const userPrompt = [
    `Primary focus requested: ${focus}.`,
    'Generate a structured Vedic astrology reading tailored toward the requested focus while completing all five required JSON sections.',
    'Chart JSON (source of truth):',
    JSON.stringify(compactChartSummary),
  ].join('\n\n');

  const interaction = await ai.interactions.create({
    model: READING_MODEL,
    input: userPrompt,
    system_instruction: systemInstruction,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: READING_JSON_SCHEMA as unknown as Record<string, unknown>,
    },
  });

  const rawText = interaction.output_text?.trim();
  if (!rawText) {
    throw new Error('Gemini returned an empty response for the reading request.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Gemini response could not be parsed as strict JSON.');
  }

  const obj = parsed as Partial<StructuredReading>;
  const fields: Array<keyof StructuredReading> = [
    'overview',
    'career',
    'relationships',
    'timing_caveats',
    'disclaimer',
  ];
  for (const field of fields) {
    if (typeof obj[field] !== 'string' || !obj[field]!.trim()) {
      throw new Error(`Gemini structured output was missing required field "${field}".`);
    }
  }

  return {
    reading: {
      overview: obj.overview!.trim(),
      career: obj.career!.trim(),
      relationships: obj.relationships!.trim(),
      timing_caveats: obj.timing_caveats!.trim(),
      disclaimer: obj.disclaimer!.trim(),
    },
    model: READING_MODEL,
  };
}
