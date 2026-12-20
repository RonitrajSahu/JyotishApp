import React, { useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import type { ChartApiResponse, ReadingApiResponse } from '../types/jyotish';
import type { UILabels } from '../i18n/labels';

interface DiagnosticsDrawerProps {
  open: boolean;
  labels: UILabels;
  chartResponse: ChartApiResponse | null;
  readingResponse: ReadingApiResponse | null;
  onClose: () => void;
}

export const DiagnosticsDrawer: React.FC<DiagnosticsDrawerProps> = ({
  open,
  labels,
  chartResponse,
  readingResponse,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const diag = chartResponse?.diagnostics;
  const stats = readingResponse?.cache_stats ?? diag?.cache_stats;

  const handleCopyJson = async () => {
    if (!chartResponse) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(chartResponse.chart, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in some environments
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="diagnostics-heading"
    >
      <div
        className="fixed inset-0 bg-[#181C24]/30 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#DFE3E8] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#EBEEF2] px-6 py-4">
          <h2
            id="diagnostics-heading"
            className="text-xl font-semibold text-[#181C24]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {labels.diagnosticsTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.diagnosticsClose}
            className="rounded-md p-1.5 text-[#667080] transition-colors hover:bg-[#F0F2F5] hover:text-[#181C24] focus-visible:outline-2 focus-visible:outline-[#1E3A5F]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {!chartResponse ? (
            <p className="text-sm text-[#667080]">No chart calculated yet.</p>
          ) : (
            <div className="space-y-6">
              <dl className="divide-y divide-[#EBEEF2] text-sm">
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-xs text-[#667080]">{labels.epheModeLabel}</dt>
                  <dd className="font-mono text-xs font-semibold text-[#181C24]">
                    {diag?.ephe_mode}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-xs text-[#667080]">{labels.epheVersionLabel}</dt>
                  <dd className="text-right text-xs text-[#181C24]">
                    {chartResponse.chart.ephe_version}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-xs text-[#667080]">{labels.ayanamsaValLabel}</dt>
                  <dd className="font-mono text-xs text-[#181C24] tabular-nums">
                    {diag?.ayanamsa_value.toFixed(5)}°
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="text-xs text-[#667080]">{labels.chartKeyLabel}</dt>
                  <dd className="mt-1 break-all rounded bg-[#F7F8FA] px-2.5 py-1.5 font-mono text-[11px] text-[#181C24]">
                    {diag?.chart_key}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-xs text-[#667080]">{labels.chartCacheLabel}</dt>
                  <dd className="font-mono text-xs text-[#181C24] tabular-nums">
                    {diag?.cache_status === 'HIT' ? labels.cacheHit : labels.cacheMiss}
                    {stats
                      ? ` · ${stats.chart_hits}H / ${stats.chart_misses}M (${stats.chart_entries})`
                      : ''}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-xs text-[#667080]">{labels.readingCacheLabel}</dt>
                  <dd className="font-mono text-xs text-[#181C24] tabular-nums">
                    {readingResponse
                      ? `${readingResponse.meta.cache_status === 'HIT' ? labels.cacheHit : labels.cacheMiss}`
                      : '—'}
                    {stats
                      ? ` · ${stats.reading_hits}H / ${stats.reading_misses}M (${stats.reading_entries})`
                      : ''}
                  </dd>
                </div>
              </dl>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-xs font-medium text-[#4A5362]">{labels.rawPayloadLabel}</h3>
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#CFD5DE] px-2.5 py-1 text-xs font-medium text-[#374151] transition-colors hover:bg-[#F7F8FA]"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-[#166534]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{copied ? labels.copiedBtn : labels.copyJsonBtn}</span>
                  </button>
                </div>
                <pre className="max-h-80 overflow-auto rounded-md border border-[#DFE3E8] bg-[#F7F8FA] p-3 font-mono text-[11px] leading-relaxed text-[#374151]">
                  {JSON.stringify(chartResponse.chart, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
