import test from 'node:test';
import assert from 'node:assert/strict';
import { EphemerisClient } from './ephemerisClient';
import { buildReadingCacheKey, JyotishCache } from './cache';

const sampleBirth = {
  name: 'Aarav Sharma',
  date: '1994-08-15',
  time: '09:42',
  place: 'New Delhi, India',
  latitude: 28.6139,
  longitude: 77.209,
  altitude: 216,
  timezone: 'Asia/Kolkata',
  ayanamsa: 'lahiri' as const,
};

test('EphemerisClient mock mode returns deterministic fixtures across calls', async () => {
  const client = new EphemerisClient({ mode: 'mock' });
  const a = await client.getKundliChart(sampleBirth);
  const b = await client.getKundliChart(sampleBirth);

  assert.equal(a.ephe_mode, 'mock');
  assert.equal(a.chart_key, b.chart_key);
  assert.equal(a.ayanamsa.value_deg, b.ayanamsa.value_deg);
  assert.equal(a.planets.length, 9);
  assert.equal(a.houses.length, 12);
  assert.deepEqual(a.planets, b.planets);
  assert.ok(a.dasha.current_antardasha.start_date >= a.dasha.current_mahadasha.start_date);
  assert.ok(a.dasha.current_antardasha.end_date <= a.dasha.current_mahadasha.end_date);
});

test('EphemerisClient mock mode adjusts degrees and chart_key when ayanamsa changes', async () => {
  const client = new EphemerisClient({ mode: 'mock' });
  const lahiri = await client.getKundliChart({ ...sampleBirth, ayanamsa: 'lahiri' });
  const raman = await client.getKundliChart({ ...sampleBirth, ayanamsa: 'raman' });

  assert.notEqual(lahiri.chart_key, raman.chart_key);
  assert.notEqual(lahiri.ayanamsa.value_deg, raman.ayanamsa.value_deg);
  assert.notEqual(lahiri.planets[0].longitude, raman.planets[0].longitude);
});

test('EphemerisClient remote mode calls POST /v1/charts/kundli and validates response', async () => {
  const mockClient = new EphemerisClient({ mode: 'mock' });
  const fixture = await mockClient.getKundliChart(sampleBirth);

  let calledUrl = '';
  let calledMethod = '';
  const fakeFetch: typeof fetch = async (input, init) => {
    calledUrl = String(input);
    calledMethod = init?.method ?? 'GET';
    return new Response(JSON.stringify({ ...fixture, ephe_mode: 'remote' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  const remoteClient = new EphemerisClient({
    mode: 'remote',
    remoteUrl: 'http://localhost:8000',
    fetchImpl: fakeFetch,
  });

  const result = await remoteClient.getKundliChart(sampleBirth);
  assert.equal(calledUrl, 'http://localhost:8000/v1/charts/kundli');
  assert.equal(calledMethod, 'POST');
  assert.equal(result.ephe_mode, 'remote');
});

test('JyotishCache tracks reading hits, misses, and distinct keys', () => {
  const cache = new JyotishCache({ maxEntries: 10 });
  const keyA = buildReadingCacheKey('chart_1', 'career', 'en', 'v1.0');
  const keyB = buildReadingCacheKey('chart_1', 'career', 'hi', 'v1.0');

  assert.notEqual(keyA, keyB);
  assert.equal(cache.getReading(keyA), null);

  cache.setReading(
    keyA,
    {
      overview: 'o',
      career: 'c',
      relationships: 'r',
      timing_caveats: 't',
      disclaimer: 'd',
    },
    'gemini-helium'
  );

  const hit = cache.getReading(keyA);
  assert.ok(hit);
  assert.equal(hit?.reading.career, 'c');

  const stats = cache.getStats();
  assert.equal(stats.reading_misses, 1);
  assert.equal(stats.reading_hits, 1);
  assert.equal(stats.reading_entries, 1);
});
