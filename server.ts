import 'dotenv/config';
import express, { Request, Response } from 'express';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { buildReadingCacheKey, sharedCache } from './server/cache';
import { sharedEphemerisClient } from './server/ephemerisClient';
import { generateStructuredReading } from './server/geminiService';
import {
  AppLanguage,
  BirthInput,
  ChartPayload,
  ReadingFocus,
} from './src/types/jyotish';
import { buildChartKey, validateBirthInput, validatePlaceSearchParams } from './src/utils/formatting';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DEFAULT_PROMPT_VERSION = process.env.PROMPT_VERSION || 'v1.0';
const VALID_FOCUS = new Set<ReadingFocus>(['general', 'career', 'relationships', 'timing']);
const VALID_LANGUAGES = new Set<AppLanguage>(['en', 'hi']);

function formatSafeError(err: unknown): { status: number; message: string } {
  if (err && typeof err === 'object') {
    const anyErr = err as { status?: number; message?: string; name?: string };
    const message = anyErr.message || 'Unexpected server error.';
    if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
      return {
        status: 403,
        message: 'Gemini API key was rejected. Verify GEMINI_API_KEY in Settings > Secrets.',
      };
    }
    if (message.includes('RESOURCE_EXHAUSTED') || anyErr.status === 429) {
      return {
        status: 429,
        message: 'Gemini API quota exceeded. Check your API billing or retry shortly.',
      };
    }
    if (message.includes('GEMINI_API_KEY is not configured')) {
      return { status: 503, message };
    }
    if (anyErr.name === 'TimeoutError' || anyErr.name === 'AbortError') {
      return { status: 504, message: 'Local Swiss Ephemeris service timed out.' };
    }
    if (message.includes('ECONNREFUSED') || message.includes('fetch failed')) {
      return {
        status: 502,
        message:
          'Could not reach LOCAL_EPHEMERIS_URL. Start your local FastAPI Swiss Ephemeris server or set EPHEMERIS_MODE=mock.',
      };
    }
    return { status: 502, message };
  }
  return { status: 500, message: 'Unexpected server error.' };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      ephe_mode: sharedEphemerisClient.getMode(),
      prompt_version: DEFAULT_PROMPT_VERSION,
    });
  });

  app.get('/api/diagnostics/status', (_req: Request, res: Response) => {
    res.json({
      ephe_mode: sharedEphemerisClient.getMode(),
      remote_endpoint_configured: sharedEphemerisClient.isRemoteConfigured(),
      prompt_version: DEFAULT_PROMPT_VERSION,
      cache_stats: sharedCache.getStats(),
    });
  });

  const handlePlacesSearch = async (req: Request, res: Response) => {
    const validation = validatePlaceSearchParams(req.query.q, req.query.count);
    if (!validation.valid) {
      res.status(400).json({ error: validation.error });
      return;
    }

    try {
      const result = await sharedEphemerisClient.searchPlaces(validation.query, validation.count);
      res.json(result);
    } catch (err) {
      const safe = formatSafeError(err);
      res.status(safe.status).json({ error: safe.message });
    }
  };

  app.get('/v1/places/search', handlePlacesSearch);
  app.get('/api/places/search', handlePlacesSearch);

  app.post('/api/charts/kundli', async (req: Request, res: Response) => {
    const raw = req.body as Partial<BirthInput> | undefined;
    if (!raw || typeof raw !== 'object') {
      res.status(400).json({ error: 'Request body must be a JSON object.' });
      return;
    }

    const validation = validateBirthInput(raw);
    if (!validation.valid) {
      res.status(400).json({
        error: 'Invalid birth input parameters.',
        fieldErrors: validation.errors,
      });
      return;
    }

    const birthInput: BirthInput = {
      name: raw.name!.trim(),
      date: raw.date!,
      time: raw.time!,
      place: raw.place!.trim(),
      latitude: Number(raw.latitude),
      longitude: Number(raw.longitude),
      altitude: Number(raw.altitude ?? 0),
      timezone: raw.timezone!,
      ayanamsa: raw.ayanamsa!,
    };

    const requestChartKey = buildChartKey(birthInput);
    const cachedChart = sharedCache.getChart(requestChartKey);

    if (cachedChart) {
      // Preserve caller's display name & place label if only those changed on the same astronomical key
      const hydratedChart: ChartPayload = {
        ...cachedChart,
        native: {
          ...cachedChart.native,
          name: birthInput.name,
          place: birthInput.place,
        },
      };
      res.json({
        chart: hydratedChart,
        diagnostics: {
          ephe_mode: hydratedChart.ephe_mode,
          ayanamsa_value: hydratedChart.ayanamsa.value_deg,
          chart_key: hydratedChart.chart_key,
          cache_status: 'HIT',
          cache_stats: sharedCache.getStats(),
          remote_endpoint_configured: sharedEphemerisClient.isRemoteConfigured(),
          prompt_version: DEFAULT_PROMPT_VERSION,
        },
      });
      return;
    }

    try {
      const chart = await sharedEphemerisClient.getKundliChart(birthInput);
      sharedCache.setChart(requestChartKey, chart);
      if (chart.chart_key !== requestChartKey) {
        sharedCache.setChart(chart.chart_key, chart);
      }

      res.json({
        chart,
        diagnostics: {
          ephe_mode: chart.ephe_mode,
          ayanamsa_value: chart.ayanamsa.value_deg,
          chart_key: chart.chart_key,
          cache_status: 'MISS',
          cache_stats: sharedCache.getStats(),
          remote_endpoint_configured: sharedEphemerisClient.isRemoteConfigured(),
          prompt_version: DEFAULT_PROMPT_VERSION,
        },
      });
    } catch (err) {
      const safe = formatSafeError(err);
      res.status(safe.status).json({ error: safe.message });
    }
  });

  app.post('/api/readings/generate', async (req: Request, res: Response) => {
    const body = req.body as {
      chartPayload?: ChartPayload;
      focus?: string;
      language?: string;
      promptVersion?: string;
    };

    if (!body || typeof body !== 'object' || !body.chartPayload || typeof body.chartPayload !== 'object') {
      res.status(400).json({ error: 'chartPayload is required.' });
      return;
    }

    const chart = body.chartPayload;
    if (
      typeof chart.chart_key !== 'string' ||
      !chart.chart_key.trim() ||
      !Array.isArray(chart.planets) ||
      chart.planets.length === 0 ||
      !chart.lagna ||
      !chart.ayanamsa
    ) {
      res.status(400).json({ error: 'chartPayload is incomplete or malformed.' });
      return;
    }

    const focus = (body.focus || 'general') as ReadingFocus;
    if (!VALID_FOCUS.has(focus)) {
      res.status(400).json({ error: 'Unsupported reading focus.' });
      return;
    }

    const language = (body.language || 'en') as AppLanguage;
    if (!VALID_LANGUAGES.has(language)) {
      res.status(400).json({ error: 'Unsupported language. Use "en" or "hi".' });
      return;
    }

    const promptVersion =
      typeof body.promptVersion === 'string' && body.promptVersion.trim().length > 0 && body.promptVersion.length <= 32
        ? body.promptVersion.trim()
        : DEFAULT_PROMPT_VERSION;

    const cacheKey = buildReadingCacheKey(chart.chart_key, focus, language, promptVersion);
    const cached = sharedCache.getReading(cacheKey);

    if (cached) {
      res.json({
        reading: cached.reading,
        meta: {
          cache_key: cacheKey,
          chart_key: chart.chart_key,
          focus,
          language,
          prompt_version: promptVersion,
          cache_status: 'HIT',
          generated_at: cached.generatedAt,
          model: cached.model,
        },
        cache_stats: sharedCache.getStats(),
      });
      return;
    }

    try {
      const result = await generateStructuredReading({
        chartPayload: chart,
        focus,
        language,
        promptVersion,
      });

      const saved = sharedCache.setReading(cacheKey, result.reading, result.model);

      res.json({
        reading: saved.reading,
        meta: {
          cache_key: cacheKey,
          chart_key: chart.chart_key,
          focus,
          language,
          prompt_version: promptVersion,
          cache_status: 'MISS',
          generated_at: saved.generatedAt,
          model: saved.model,
        },
        cache_stats: sharedCache.getStats(),
      });
    } catch (err) {
      const safe = formatSafeError(err);
      res.status(safe.status).json({ error: safe.message });
    }
  });

  // Create shared HTTP server so Vite middleware attaches cleanly to port 3000
  const httpServer = http.createServer(app);

  // Mount Vite middleware in development, or static dist in production
  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(
      `JyotishStudio listening on http://localhost:${PORT} (ephe_mode=${sharedEphemerisClient.getMode()})`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start JyotishStudio server:', err);
  process.exit(1);
});
