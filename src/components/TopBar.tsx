import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import type { UILabels } from '../i18n/labels';

interface TopBarProps {
  labels: UILabels;
  onNavigate: (sectionId: string) => void;
  onOpenDiagnostics: () => void;
  diagnosticsOpen: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  labels,
  onNavigate,
  onOpenDiagnostics,
  diagnosticsOpen,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[#DFE3E8] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="whitespace-nowrap shrink-0 text-2xl font-semibold tracking-tight text-[#181C24]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {labels.brand}
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary sections"
          className="hidden items-center gap-6 text-sm font-medium text-[#4A5362] md:flex"
        >
          <button
            type="button"
            onClick={() => onNavigate('chart-section')}
            className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#1E3A5F] hover:text-[#181C24] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A5F]"
          >
            {labels.navChart}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('planets-section')}
            className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#1E3A5F] hover:text-[#181C24] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A5F]"
          >
            {labels.navPlanets}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('dasha-section')}
            className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#1E3A5F] hover:text-[#181C24] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A5F]"
          >
            {labels.navDasha}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('reading-section')}
            className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-[#1E3A5F] hover:text-[#181C24] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A5F]"
          >
            {labels.navReading}
          </button>
        </nav>

        {/* Zone 3: Single primary action button */}
        <button
          type="button"
          onClick={onOpenDiagnostics}
          aria-expanded={diagnosticsOpen}
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-[#1E3A5F] bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#162B47] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{labels.diagnosticsBtn}</span>
        </button>
      </div>
    </header>
  );
};
