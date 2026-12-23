import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Search, X } from 'lucide-react';
import {
  AYANAMSA_OPTIONS,
  AppLanguage,
  AyanamsaId,
  BirthInput,
  PlaceSearchResponse,
  PlaceSearchResult,
  TIMEZONE_OPTIONS,
} from '../types/jyotish';
import { CITY_PRESETS } from '../data/presets';
import type { UILabels } from '../i18n/labels';

interface BirthFormProps {
  value: BirthInput;
  language: AppLanguage;
  labels: UILabels;
  fieldErrors: Record<string, string>;
  loading: boolean;
  onChange: (next: BirthInput) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const BirthForm: React.FC<BirthFormProps> = ({
  value,
  language,
  labels,
  fieldErrors,
  loading,
  onChange,
  onSubmit,
}) => {
  const [placeResults, setPlaceResults] = useState<PlaceSearchResult[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchCompletedQuery, setSearchCompletedQuery] = useState<string | null>(null);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const skipNextDebounceRef = useRef(false);

  const updateField = <K extends keyof BirthInput>(key: K, fieldValue: BirthInput[K]) => {
    onChange({ ...value, [key]: fieldValue });
  };

  const runPlaceSearch = async (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (trimmed.length < 2) {
      setPlaceResults([]);
      setSearchOpen(false);
      setSearchError(null);
      setSearchCompletedQuery(null);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setSearchLoading(true);
    setSearchError(null);
    setSearchOpen(true);

    try {
      const url = `/v1/places/search?q=${encodeURIComponent(trimmed)}&count=6`;
      const res = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok) {
        setPlaceResults([]);
        setSearchError(data?.error || labels.placeSearchError);
        setSearchCompletedQuery(trimmed);
        return;
      }
      const payload = data as PlaceSearchResponse;
      setPlaceResults(Array.isArray(payload.results) ? payload.results : []);
      setSearchCompletedQuery(trimmed);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setPlaceResults([]);
      setSearchError(labels.placeSearchError);
      setSearchCompletedQuery(trimmed);
    } finally {
      if (abortRef.current === controller) {
        setSearchLoading(false);
      }
    }
  };

  // Debounced lookup while typing a place name (skipped immediately after choosing a result or preset)
  useEffect(() => {
    if (skipNextDebounceRef.current) {
      skipNextDebounceRef.current = false;
      return;
    }
    const trimmed = value.place.trim();
    if (trimmed.length < 2) {
      setPlaceResults([]);
      setSearchOpen(false);
      setSearchError(null);
      setSearchCompletedQuery(null);
      return;
    }
    if (!searchOpen && searchCompletedQuery === null) {
      // Do not trigger an automatic network lookup on initial mount with default seed value
      return;
    }
    const timer = setTimeout(() => {
      void runPlaceSearch(trimmed);
    }, 320);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value.place]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleSelectPlaceResult = (match: PlaceSearchResult) => {
    skipNextDebounceRef.current = true;
    setSearchOpen(false);
    setPlaceResults([]);
    setSearchError(null);
    onChange({
      ...value,
      place: match.label || match.name,
      latitude: match.latitude,
      longitude: match.longitude,
      altitude: match.altitude,
      timezone: match.timezone,
    });
  };

  const handlePresetChange = (presetId: string) => {
    const preset = CITY_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    skipNextDebounceRef.current = true;
    setSearchOpen(false);
    setPlaceResults([]);
    setSearchError(null);
    onChange({
      ...value,
      place: preset.place,
      latitude: preset.latitude,
      longitude: preset.longitude,
      altitude: preset.altitude,
      timezone: preset.timezone,
    });
  };

  // Ensure any geocoded IANA timezone returned by Open-Meteo is selectable in the dropdown
  const timezoneChoices = TIMEZONE_OPTIONS.includes(value.timezone)
    ? TIMEZONE_OPTIONS
    : [value.timezone, ...TIMEZONE_OPTIONS];

  const inputClass = (hasError: boolean) =>
    `w-full rounded-md border bg-white px-3 py-2 text-sm text-[#181C24] transition-colors placeholder:text-[#8A94A3] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 ${
      hasError
        ? 'border-[#B42318] focus:border-[#B42318]'
        : 'border-[#CFD5DE] focus:border-[#1E3A5F]'
    }`;

  return (
    <section
      aria-labelledby="birth-form-heading"
      className="rounded-lg border border-[#DFE3E8] bg-white p-5 sm:p-6"
    >
      <div className="mb-5 border-b border-[#EBEEF2] pb-4">
        <h2
          id="birth-form-heading"
          className="text-xl font-semibold text-[#181C24]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {labels.formTitle}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[#667080]">{labels.formSubtitle}</p>
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="birth-name" className="mb-1.5 block text-xs font-medium text-[#374151]">
            {labels.nameLabel}
          </label>
          <input
            id="birth-name"
            type="text"
            value={value.name}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder="Aarav Sharma"
            className={inputClass(Boolean(fieldErrors.name))}
          />
          {fieldErrors.name && (
            <p role="alert" className="mt-1 text-xs text-[#B42318]">
              {fieldErrors.name}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="birth-date" className="mb-1.5 block text-xs font-medium text-[#374151]">
              {labels.dateLabel}
            </label>
            <input
              id="birth-date"
              type="date"
              value={value.date}
              onChange={(e) => updateField('date', e.target.value)}
              className={`${inputClass(Boolean(fieldErrors.date))} tabular-nums`}
            />
            {fieldErrors.date && (
              <p role="alert" className="mt-1 text-xs text-[#B42318]">
                {fieldErrors.date}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="birth-time" className="mb-1.5 block text-xs font-medium text-[#374151]">
              {labels.timeLabel}
            </label>
            <input
              id="birth-time"
              type="time"
              step={60}
              value={value.time.slice(0, 5)}
              onChange={(e) => updateField('time', e.target.value)}
              className={`${inputClass(Boolean(fieldErrors.time))} tabular-nums`}
            />
            {fieldErrors.time && (
              <p role="alert" className="mt-1 text-xs text-[#B42318]">
                {fieldErrors.time}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="city-preset" className="mb-1.5 block text-xs font-medium text-[#374151]">
            {labels.presetLabel}
          </label>
          <select
            id="city-preset"
            defaultValue=""
            onChange={(e) => handlePresetChange(e.target.value)}
            className={inputClass(false)}
          >
            <option value="">{labels.selectPreset}</option>
            {CITY_PRESETS.map((city) => (
              <option key={city.id} value={city.id}>
                {city.label}
              </option>
            ))}
          </select>
        </div>

        {/* Birth Place with Live Geocoding Search (/v1/places/search) */}
        <div ref={searchContainerRef} className="relative">
          <label htmlFor="birth-place" className="mb-1.5 block text-xs font-medium text-[#374151]">
            {labels.placeLabel}
          </label>
          <div className="flex gap-2">
            <input
              id="birth-place"
              type="text"
              autoComplete="off"
              value={value.place}
              onChange={(e) => {
                setSearchOpen(true);
                updateField('place', e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setSearchOpen(false);
                }
              }}
              placeholder="Varanasi"
              className={inputClass(Boolean(fieldErrors.place))}
            />
            <button
              type="button"
              onClick={() => void runPlaceSearch(value.place)}
              disabled={searchLoading || value.place.trim().length < 2}
              aria-label={labels.searchPlaceBtn}
              className="inline-flex shrink-0 items-center justify-center rounded-md border border-[#CFD5DE] bg-[#F7F8FA] px-3 text-[#374151] transition-colors hover:bg-[#EBEEF2] focus-visible:outline-2 focus-visible:outline-[#1E3A5F] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {searchLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Search className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          <p className="mt-1 text-[11px] text-[#667080]">{labels.placeSearchHint}</p>

          {fieldErrors.place && (
            <p role="alert" className="mt-1 text-xs text-[#B42318]">
              {fieldErrors.place}
            </p>
          )}

          {searchOpen && (searchLoading || searchError || searchCompletedQuery !== null) && (
            <div className="mt-2 overflow-hidden rounded-md border border-[#CFD5DE] bg-white">
              <div className="flex items-center justify-between border-b border-[#EBEEF2] bg-[#F7F8FA] px-3 py-1.5 text-[11px] text-[#667080]">
                <span>
                  {searchLoading
                    ? labels.searchingPlaces
                    : searchError
                    ? searchError
                    : placeResults.length > 0
                    ? `${placeResults.length} · open-meteo`
                    : labels.noPlacesFound}
                </span>
                <button
                  type="button"
                  aria-label={labels.clearSearchLabel}
                  onClick={() => setSearchOpen(false)}
                  className="rounded p-0.5 text-[#667080] hover:bg-[#EBEEF2] hover:text-[#181C24]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              {!searchLoading && !searchError && placeResults.length > 0 && (
                <ul role="listbox" aria-label="Place search matches" className="max-h-48 divide-y divide-[#EBEEF2] overflow-y-auto">
                  {placeResults.map((item) => (
                    <li key={`${item.label}-${item.latitude}-${item.longitude}`}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={false}
                        onClick={() => handleSelectPlaceResult(item)}
                        className="w-full px-3 py-2 text-left transition-colors hover:bg-[#EBF1F8] focus:bg-[#EBF1F8] focus:outline-none"
                      >
                        <div className="text-xs font-medium text-[#181C24]">{item.label}</div>
                        <div className="mt-0.5 font-mono text-[11px] text-[#667080] tabular-nums">
                          {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)} · {item.altitude}m ·{' '}
                          {item.timezone}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label htmlFor="birth-lat" className="mb-1.5 block text-xs font-medium text-[#374151]">
              {labels.latitudeLabel}
            </label>
            <input
              id="birth-lat"
              type="number"
              step="0.00001"
              value={Number.isNaN(value.latitude) ? '' : value.latitude}
              onChange={(e) => updateField('latitude', parseFloat(e.target.value))}
              className={`${inputClass(Boolean(fieldErrors.latitude))} font-mono text-xs tabular-nums`}
            />
            {fieldErrors.latitude && (
              <p role="alert" className="mt-1 text-[11px] leading-tight text-[#B42318]">
                {fieldErrors.latitude}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="birth-lon" className="mb-1.5 block text-xs font-medium text-[#374151]">
              {labels.longitudeLabel}
            </label>
            <input
              id="birth-lon"
              type="number"
              step="0.00001"
              value={Number.isNaN(value.longitude) ? '' : value.longitude}
              onChange={(e) => updateField('longitude', parseFloat(e.target.value))}
              className={`${inputClass(Boolean(fieldErrors.longitude))} font-mono text-xs tabular-nums`}
            />
            {fieldErrors.longitude && (
              <p role="alert" className="mt-1 text-[11px] leading-tight text-[#B42318]">
                {fieldErrors.longitude}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="birth-alt" className="mb-1.5 block text-xs font-medium text-[#374151]">
              {labels.altitudeLabel}
            </label>
            <input
              id="birth-alt"
              type="number"
              step="0.1"
              value={Number.isNaN(value.altitude) ? '' : value.altitude}
              onChange={(e) => updateField('altitude', parseFloat(e.target.value))}
              className={`${inputClass(Boolean(fieldErrors.altitude))} font-mono text-xs tabular-nums`}
            />
            {fieldErrors.altitude && (
              <p role="alert" className="mt-1 text-[11px] leading-tight text-[#B42318]">
                {fieldErrors.altitude}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="birth-timezone" className="mb-1.5 block text-xs font-medium text-[#374151]">
            {labels.timezoneLabel}
          </label>
          <select
            id="birth-timezone"
            value={value.timezone}
            onChange={(e) => updateField('timezone', e.target.value)}
            className={`${inputClass(Boolean(fieldErrors.timezone))} font-mono text-xs`}
          >
            {timezoneChoices.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
          {fieldErrors.timezone && (
            <p role="alert" className="mt-1 text-xs text-[#B42318]">
              {fieldErrors.timezone}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="birth-ayanamsa" className="mb-1.5 block text-xs font-medium text-[#374151]">
            {labels.ayanamsaLabel}
          </label>
          <select
            id="birth-ayanamsa"
            value={value.ayanamsa}
            onChange={(e) => updateField('ayanamsa', e.target.value as AyanamsaId)}
            className={inputClass(Boolean(fieldErrors.ayanamsa))}
          >
            {AYANAMSA_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {language === 'hi' ? opt.labelHi : opt.label}
              </option>
            ))}
          </select>
          {fieldErrors.ayanamsa && (
            <p role="alert" className="mt-1 text-xs text-[#B42318]">
              {fieldErrors.ayanamsa}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 w-full rounded-md bg-[#1E3A5F] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#162B47] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? labels.calculatingBtn : labels.calculateBtn}
        </button>
      </form>
    </section>
  );
};
