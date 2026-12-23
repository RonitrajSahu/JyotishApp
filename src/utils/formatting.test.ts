import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildChartKey,
  formatDMS,
  formatSignDMS,
  getHouseRashiIndex,
  getWholeSignHouse,
  longitudeToPlacement,
  normalizeDegrees,
  validateBirthInput,
  validatePlaceSearchParams,
} from './formatting';

test('normalizeDegrees wraps negative and >360 angles cleanly', () => {
  assert.equal(normalizeDegrees(370), 10);
  assert.equal(normalizeDegrees(-15), 345);
  assert.equal(normalizeDegrees(0), 0);
});

test('formatDMS renders padded degrees, minutes, and seconds with carry-over', () => {
  assert.equal(formatDMS(118.5), `118° 30' 00"`);
  assert.equal(formatDMS(359.99999), `000° 00' 00"`);
  assert.equal(formatSignDMS(28.5), `28° 30' 00"`);
});

test('longitudeToPlacement resolves exact rashi, nakshatra, and pada boundaries', () => {
  const ariesStart = longitudeToPlacement(0.1);
  assert.equal(ariesStart.rashi, 'Aries');
  assert.equal(ariesStart.nakshatra, 'Ashwini');
  assert.equal(ariesStart.pada, 1);

  const virgoMid = longitudeToPlacement(168.42);
  assert.equal(virgoMid.rashi, 'Virgo');
  assert.equal(virgoMid.nakshatra, 'Hasta');
  assert.equal(virgoMid.pada, 3);
});

test('whole-sign house mapping wraps correctly across Pisces to Aries', () => {
  assert.equal(getWholeSignHouse(5, 5), 1);
  assert.equal(getWholeSignHouse(4, 5), 12);
  assert.equal(getWholeSignHouse(0, 11), 2);
  assert.equal(getHouseRashiIndex(7, 5), 11);
});

test('buildChartKey produces stable key differing by ayanamsa', () => {
  const k1 = buildChartKey({
    date: '1994-08-15',
    time: '09:42',
    latitude: 28.6139,
    longitude: 77.209,
    altitude: 216,
    timezone: 'Asia/Kolkata',
    ayanamsa: 'lahiri',
  });
  const k2 = buildChartKey({
    date: '1994-08-15',
    time: '09:42',
    latitude: 28.6139,
    longitude: 77.209,
    altitude: 216,
    timezone: 'Asia/Kolkata',
    ayanamsa: 'krishnamurti',
  });
  assert.notEqual(k1, k2);
  assert.match(k1, /lahiri$/);
});

test('validateBirthInput accepts valid input and rejects invalid bounds', () => {
  const valid = validateBirthInput({
    name: 'Aarav',
    date: '1994-08-15',
    time: '09:42',
    place: 'New Delhi',
    latitude: 28.6139,
    longitude: 77.209,
    altitude: 216,
    timezone: 'Asia/Kolkata',
    ayanamsa: 'lahiri',
  });
  assert.equal(valid.valid, true);

  const invalid = validateBirthInput({
    name: '',
    date: '1994-02-30',
    time: '25:99',
    place: '',
    latitude: 120,
    longitude: -200,
    altitude: 20000,
    timezone: 'Mars/Olympus',
    ayanamsa: 'unknown' as any,
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.date);
  assert.ok(invalid.errors.time);
  assert.ok(invalid.errors.latitude);
  assert.ok(invalid.errors.longitude);
  assert.ok(invalid.errors.altitude);
  assert.ok(invalid.errors.timezone);
  assert.ok(invalid.errors.ayanamsa);
});

test('validatePlaceSearchParams validates q length and count bounds', () => {
  const okDefault = validatePlaceSearchParams('Varanasi', undefined);
  assert.equal(okDefault.valid, true);
  assert.equal(okDefault.query, 'Varanasi');
  assert.equal(okDefault.count, 6);

  const okCustom = validatePlaceSearchParams('  New Delhi  ', '3');
  assert.equal(okCustom.valid, true);
  assert.equal(okCustom.query, 'New Delhi');
  assert.equal(okCustom.count, 3);

  assert.equal(validatePlaceSearchParams('A', '5').valid, false);
  assert.equal(validatePlaceSearchParams('a'.repeat(121), '5').valid, false);
  assert.equal(validatePlaceSearchParams('Varanasi', '0').valid, false);
  assert.equal(validatePlaceSearchParams('Varanasi', '11').valid, false);
  assert.equal(validatePlaceSearchParams('Varanasi', '3.5').valid, false);
});
