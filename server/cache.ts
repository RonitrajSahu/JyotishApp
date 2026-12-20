import crypto from 'node:crypto';
import type {
  AppLanguage,
  CacheStats,
  ChartPayload,
  ReadingFocus,
  StructuredReading,
} from '../src/types/jyotish';

interface CacheEntry<T> {
  value: T;
  createdAt: number;
  expiresAt: number;
  meta?: Record<string, string>;
}

const DEFAULT_MAX_ENTRIES = 200;
const DEFAULT_CHART_TTL_MS = 60 * 60 * 1000; // 1 hour

export function buildReadingCacheKey(
  chartKey: string,
  focus: ReadingFocus,
  language: AppLanguage,
  promptVersion: string
): string {
  const raw = `${chartKey}|${focus}|${language}|${promptVersion}`;
  return `rd_${crypto.createHash('sha256').update(raw).digest('hex').slice(0, 20)}`;
}

export class JyotishCache {
  private charts = new Map<string, CacheEntry<ChartPayload>>();
  private readings = new Map<string, CacheEntry<{ reading: StructuredReading; generatedAt: string; model: string }>>();
  private chartHits = 0;
  private chartMisses = 0;
  private readingHits = 0;
  private readingMisses = 0;
  private maxEntries: number;
  private chartTtlMs: number;
  private readingTtlMs: number;

  constructor(options?: { maxEntries?: number; chartTtlMs?: number; readingTtlMs?: number }) {
    this.maxEntries = options?.maxEntries ?? DEFAULT_MAX_ENTRIES;
    this.chartTtlMs = options?.chartTtlMs ?? DEFAULT_CHART_TTL_MS;
    const envTtlSec = Number(process.env.READING_CACHE_TTL_SECONDS);
    this.readingTtlMs =
      options?.readingTtlMs ??
      (Number.isFinite(envTtlSec) && envTtlSec > 0 ? envTtlSec * 1000 : 24 * 60 * 60 * 1000);
  }

  private evictOldestIfNeeded<T>(map: Map<string, CacheEntry<T>>): void {
    if (map.size < this.maxEntries) return;
    const oldestKey = map.keys().next().value;
    if (oldestKey !== undefined) {
      map.delete(oldestKey);
    }
  }

  getChart(chartKey: string): ChartPayload | null {
    const entry = this.charts.get(chartKey);
    if (!entry) {
      this.chartMisses += 1;
      return null;
    }
    if (Date.now() > entry.expiresAt) {
      this.charts.delete(chartKey);
      this.chartMisses += 1;
      return null;
    }
    // Refresh insertion order for simple LRU behavior
    this.charts.delete(chartKey);
    this.charts.set(chartKey, entry);
    this.chartHits += 1;
    return entry.value;
  }

  setChart(chartKey: string, payload: ChartPayload): void {
    this.evictOldestIfNeeded(this.charts);
    const now = Date.now();
    this.charts.set(chartKey, {
      value: payload,
      createdAt: now,
      expiresAt: now + this.chartTtlMs,
    });
  }

  getReading(
    cacheKey: string
  ): { reading: StructuredReading; generatedAt: string; model: string } | null {
    const entry = this.readings.get(cacheKey);
    if (!entry) {
      this.readingMisses += 1;
      return null;
    }
    if (Date.now() > entry.expiresAt) {
      this.readings.delete(cacheKey);
      this.readingMisses += 1;
      return null;
    }
    this.readings.delete(cacheKey);
    this.readings.set(cacheKey, entry);
    this.readingHits += 1;
    return entry.value;
  }

  setReading(
    cacheKey: string,
    reading: StructuredReading,
    model: string
  ): { reading: StructuredReading; generatedAt: string; model: string } {
    this.evictOldestIfNeeded(this.readings);
    const now = Date.now();
    const record = {
      reading,
      generatedAt: new Date(now).toISOString(),
      model,
    };
    this.readings.set(cacheKey, {
      value: record,
      createdAt: now,
      expiresAt: now + this.readingTtlMs,
    });
    return record;
  }

  getStats(): CacheStats {
    return {
      chart_hits: this.chartHits,
      chart_misses: this.chartMisses,
      chart_entries: this.charts.size,
      reading_hits: this.readingHits,
      reading_misses: this.readingMisses,
      reading_entries: this.readings.size,
    };
  }
}

export const sharedCache = new JyotishCache();
