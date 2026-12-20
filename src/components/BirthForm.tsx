import React from 'react';
import {
  AYANAMSA_OPTIONS,
  AppLanguage,
  AyanamsaId,
  BirthInput,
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
  const updateField = <K extends keyof BirthInput>(key: K, fieldValue: BirthInput[K]) => {
    onChange({ ...value, [key]: fieldValue });
  };

  const handlePresetChange = (presetId: string) => {
    const preset = CITY_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    onChange({
      ...value,
      place: preset.place,
      latitude: preset.latitude,
      longitude: preset.longitude,
      altitude: preset.altitude,
      timezone: preset.timezone,
    });
  };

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

        <div>
          <label htmlFor="birth-place" className="mb-1.5 block text-xs font-medium text-[#374151]">
            {labels.placeLabel}
          </label>
          <input
            id="birth-place"
            type="text"
            value={value.place}
            onChange={(e) => updateField('place', e.target.value)}
            placeholder="New Delhi, India"
            className={inputClass(Boolean(fieldErrors.place))}
          />
          {fieldErrors.place && (
            <p role="alert" className="mt-1 text-xs text-[#B42318]">
              {fieldErrors.place}
            </p>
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
              step="0.0001"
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
              step="0.0001"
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
              step="1"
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
            {TIMEZONE_OPTIONS.map((tz) => (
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
