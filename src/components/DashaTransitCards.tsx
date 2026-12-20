import React from 'react';
import { ChartPayload } from '../types/jyotish';
import type { UILabels } from '../i18n/labels';

interface DashaTransitCardsProps {
  chart: ChartPayload;
  labels: UILabels;
}

export const DashaTransitCards: React.FC<DashaTransitCardsProps> = ({ chart, labels }) => {
  const { dasha, transits } = chart;
  const totalSpan = dasha.mahadasha_timeline.reduce((acc, p) => acc + Math.max(1, p.duration_years), 0);

  return (
    <section
      id="dasha-section"
      aria-label={`${labels.dashaTitle} and ${labels.transitsTitle}`}
      className="scroll-mt-20 grid grid-cols-1 gap-5 lg:grid-cols-2"
    >
      {/* Vimshottari Dasha Summary Card */}
      <article className="rounded-lg border border-[#DFE3E8] bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-baseline justify-between gap-2 border-b border-[#EBEEF2] pb-3">
          <h2
            className="text-xl font-semibold text-[#181C24]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {labels.dashaTitle}
          </h2>
          <span className="text-xs text-[#667080]">{dasha.system}</span>
        </div>

        <div className="grid grid-cols-2 gap-4 pb-5">
          <div>
            <p className="text-xs text-[#667080]">{labels.currentMahadasha}</p>
            <p className="mt-1 text-lg font-semibold text-[#181C24]">
              {dasha.current_mahadasha.lord}
            </p>
            <p className="mt-0.5 font-mono text-xs text-[#667080] tabular-nums">
              {dasha.current_mahadasha.start_date} – {dasha.current_mahadasha.end_date}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#667080]">{labels.currentAntardasha}</p>
            <p className="mt-1 text-lg font-semibold text-[#1E3A5F]">
              {dasha.current_antardasha.lord}
            </p>
            <p className="mt-0.5 font-mono text-xs text-[#667080] tabular-nums">
              {dasha.current_antardasha.start_date} – {dasha.current_antardasha.end_date}
            </p>
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-medium text-[#4A5362]">{labels.timelineHeading}</p>
          <div className="flex h-2.5 w-full overflow-hidden rounded-sm bg-[#F0F2F5]" role="presentation">
            {dasha.mahadasha_timeline.map((period) => {
              const pct = (Math.max(1, period.duration_years) / totalSpan) * 100;
              return (
                <div
                  key={`${period.lord}-${period.start_date}`}
                  style={{ width: `${pct}%` }}
                  title={`${period.lord}: ${period.start_date} – ${period.end_date}`}
                  className={
                    period.is_current
                      ? 'border-r border-white bg-[#1E3A5F]'
                      : 'border-r border-white bg-[#CFD5DE]'
                  }
                />
              );
            })}
          </div>

          <ul className="mt-3 divide-y divide-[#EBEEF2] text-xs">
            {dasha.mahadasha_timeline.map((period) => (
              <li
                key={`${period.lord}-${period.start_date}`}
                className={`flex items-center justify-between py-2 ${
                  period.is_current ? 'font-semibold text-[#1E3A5F]' : 'text-[#4A5362]'
                }`}
              >
                <span>
                  {period.lord}
                  {period.is_current ? ' · Active' : ''}
                </span>
                <span className="font-mono tabular-nums text-[#667080]">
                  {period.start_date} – {period.end_date} ({period.duration_years.toFixed(1)}y)
                </span>
              </li>
            ))}
          </ul>
        </div>
      </article>

      {/* Active Transits Summary Card */}
      <article className="rounded-lg border border-[#DFE3E8] bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-baseline justify-between gap-2 border-b border-[#EBEEF2] pb-3">
          <h2
            className="text-xl font-semibold text-[#181C24]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {labels.transitsTitle}
          </h2>
          <span className="font-mono text-xs text-[#667080] tabular-nums">
            {labels.transitAsOf} {transits.as_of_date}
          </span>
        </div>

        <ul className="divide-y divide-[#EBEEF2]">
          {transits.notes.map((note) => (
            <li key={`${note.planet}-${note.rashi}`} className="py-3.5 first:pt-1 last:pb-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#181C24]">
                  {note.planet}
                  {note.retrograde ? ' *' : ''} · {note.rashi}
                </h3>
                <span className="font-mono text-xs text-[#667080] tabular-nums">
                  H{note.house_from_lagna} {labels.fromLagna} · H{note.house_from_moon}{' '}
                  {labels.fromMoon}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4A5362]">{note.summary}</p>
            </li>
          ))}
        </ul>
      </article>
    </section>
  );
};
