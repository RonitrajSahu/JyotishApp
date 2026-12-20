import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import {
  ReadingApiResponse,
  ReadingFocus,
} from '../types/jyotish';
import type { UILabels } from '../i18n/labels';

interface ReadingPanelProps {
  focus: ReadingFocus;
  labels: UILabels;
  promptVersion: string;
  loading: boolean;
  error: string | null;
  readingResponse: ReadingApiResponse | null;
  onFocusChange: (next: ReadingFocus) => void;
  onGenerate: () => void;
}

const FOCUS_ORDER: ReadingFocus[] = ['general', 'career', 'relationships', 'timing'];

export const ReadingPanel: React.FC<ReadingPanelProps> = ({
  focus,
  labels,
  promptVersion,
  loading,
  error,
  readingResponse,
  onFocusChange,
  onGenerate,
}) => {
  return (
    <section
      id="reading-section"
      aria-labelledby="reading-heading"
      className="scroll-mt-20 rounded-lg border border-[#DFE3E8] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 border-b border-[#EBEEF2] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2
            id="reading-heading"
            className="text-xl font-semibold text-[#181C24]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {labels.readingTitle}
          </h2>
          <p className="mt-1 text-xs text-[#667080]">{labels.readingSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="reading-focus" className="text-[11px] font-medium text-[#667080]">
              {labels.focusLabel}
            </label>
            <select
              id="reading-focus"
              value={focus}
              onChange={(e) => onFocusChange(e.target.value as ReadingFocus)}
              className="rounded-md border border-[#CFD5DE] bg-white px-3 py-2 text-xs font-medium text-[#181C24] focus:border-[#1E3A5F] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20"
            >
              {FOCUS_ORDER.map((item) => (
                <option key={item} value={item}>
                  {labels.focusOptions[item]}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onGenerate}
            className="inline-flex h-[34px] items-center gap-2 whitespace-nowrap rounded-md bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#162B47] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            <span>{loading ? labels.generatingReadingBtn : labels.generateReadingBtn}</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-md border border-[#F2C6C2] bg-[#FEF4F3] p-4 text-sm text-[#8F1D14]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="leading-relaxed">{error}</p>
        </div>
      )}

      {loading && !readingResponse && (
        <div className="mt-5 space-y-4" aria-live="polite" aria-busy="true">
          <div className="h-4 w-1/4 animate-pulse rounded bg-[#EBEEF2]" />
          <div className="h-16 w-full animate-pulse rounded bg-[#F0F2F5]" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="h-24 animate-pulse rounded bg-[#F0F2F5]" />
            <div className="h-24 animate-pulse rounded bg-[#F0F2F5]" />
          </div>
        </div>
      )}

      {!loading && !readingResponse && !error && (
        <div className="py-10 text-center">
          <h3 className="text-sm font-semibold text-[#181C24]">{labels.emptyReadingTitle}</h3>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#667080]">
            {labels.emptyReadingBody}
          </p>
          <p className="mt-3 font-mono text-[11px] text-[#8A94A3]">
            Prompt {promptVersion}
          </p>
        </div>
      )}

      {readingResponse && (
        <div className="mt-5 space-y-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#667080]">
            <span className="font-semibold text-[#1E3A5F]">
              {readingResponse.meta.cache_status === 'HIT' ? labels.cacheHit : labels.cacheMiss}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{readingResponse.meta.prompt_version}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{readingResponse.meta.cache_key}</span>
          </div>

          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-[#181C24]">{labels.sectionOverview}</h3>
              <p className="mt-1.5 max-w-[75ch] text-sm leading-relaxed text-[#374151]">
                {readingResponse.reading.overview}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 border-t border-[#EBEEF2] pt-5 md:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold text-[#181C24]">{labels.sectionCareer}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#374151]">
                  {readingResponse.reading.career}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#181C24]">
                  {labels.sectionRelationships}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#374151]">
                  {readingResponse.reading.relationships}
                </p>
              </div>
            </div>

            <div className="border-t border-[#EBEEF2] pt-5">
              <h3 className="text-sm font-semibold text-[#181C24]">{labels.sectionTiming}</h3>
              <p className="mt-1.5 max-w-[75ch] text-sm leading-relaxed text-[#374151]">
                {readingResponse.reading.timing_caveats}
              </p>
            </div>

            <div className="rounded-md bg-[#F7F8FA] px-4 py-3 text-xs leading-relaxed text-[#667080]">
              <span className="font-semibold text-[#4A5362]">{labels.sectionDisclaimer}: </span>
              {readingResponse.reading.disclaimer}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
