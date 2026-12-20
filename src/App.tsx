import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import {
  AppLanguage,
  BirthInput,
  ChartApiResponse,
  ChartStyle,
  PlanetPosition,
  RASHIS,
  ReadingApiResponse,
  ReadingFocus,
} from './types/jyotish';
import { DEFAULT_BIRTH_INPUT } from './data/presets';
import { UI_LABELS } from './i18n/labels';
import { validateBirthInput } from './utils/formatting';
import { TopBar } from './components/TopBar';
import { BirthForm } from './components/BirthForm';
import { KundliChartSvg } from './components/KundliChartSvg';
import { PlanetaryTable } from './components/PlanetaryTable';
import { DashaTransitCards } from './components/DashaTransitCards';
import { ReadingPanel } from './components/ReadingPanel';
import { DiagnosticsDrawer } from './components/DiagnosticsDrawer';

const STORAGE_KEY_PREFS = 'jyotish_studio_prefs_v1';

function loadInitialPrefs(): {
  birthInput: BirthInput;
  chartStyle: ChartStyle;
  language: AppLanguage;
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFS);
    if (!raw) {
      return {
        birthInput: DEFAULT_BIRTH_INPUT,
        chartStyle: 'north',
        language: 'en',
      };
    }
    const parsed = JSON.parse(raw) as {
      birthInput?: Partial<BirthInput>;
      chartStyle?: ChartStyle;
      language?: AppLanguage;
    };
    const merged: BirthInput = { ...DEFAULT_BIRTH_INPUT, ...(parsed.birthInput ?? {}) };
    const valid = validateBirthInput(merged).valid;
    return {
      birthInput: valid ? merged : DEFAULT_BIRTH_INPUT,
      chartStyle: parsed.chartStyle === 'south' ? 'south' : 'north',
      language: parsed.language === 'hi' ? 'hi' : 'en',
    };
  } catch {
    return {
      birthInput: DEFAULT_BIRTH_INPUT,
      chartStyle: 'north',
      language: 'en',
    };
  }
}

export default function App() {
  const initial = loadInitialPrefs();
  const [birthInput, setBirthInput] = useState<BirthInput>(initial.birthInput);
  const [chartStyle, setChartStyle] = useState<ChartStyle>(initial.chartStyle);
  const [language, setLanguage] = useState<AppLanguage>(initial.language);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [chartResponse, setChartResponse] = useState<ChartApiResponse | null>(null);
  const [chartLoading, setChartLoading] = useState<boolean>(true);
  const [chartError, setChartError] = useState<string | null>(null);

  const [selectedHouse, setSelectedHouse] = useState<number | null>(null);
  const [selectedPlanetId, setSelectedPlanetId] = useState<string | null>(null);

  const [readingFocus, setReadingFocus] = useState<ReadingFocus>('general');
  const [readingResponse, setReadingResponse] = useState<ReadingApiResponse | null>(null);
  const [readingLoading, setReadingLoading] = useState<boolean>(false);
  const [readingError, setReadingError] = useState<string | null>(null);

  const [diagnosticsOpen, setDiagnosticsOpen] = useState<boolean>(false);

  const labels = UI_LABELS[language];

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_PREFS,
        JSON.stringify({ birthInput, chartStyle, language })
      );
    } catch {
      // Ignore storage quota or private mode failures
    }
  }, [birthInput, chartStyle, language]);

  const fetchChart = useCallback(async (input: BirthInput) => {
    setChartLoading(true);
    setChartError(null);
    try {
      const res = await fetch('/api/charts/kundli', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data?.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setChartError(data?.error || 'Could not calculate chart.');
        return;
      }
      setFieldErrors({});
      setChartResponse(data as ChartApiResponse);
      setSelectedHouse(null);
      setSelectedPlanetId(null);
      // Clear stale reading when switching to a different astronomical chart key
      setReadingResponse((prev) =>
        prev && prev.meta.chart_key === data.chart.chart_key ? prev : null
      );
      setReadingError(null);
    } catch {
      setChartError('Network error while contacting the JyotishStudio server.');
    } finally {
      setChartLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchChart(initial.birthInput);
    // Run only once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateBirthInput(birthInput);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }
    setFieldErrors({});
    void fetchChart(birthInput);
  };

  const handleSelectPlanet = (planet: PlanetPosition) => {
    if (selectedPlanetId === planet.id) {
      setSelectedPlanetId(null);
      setSelectedHouse(null);
    } else {
      setSelectedPlanetId(planet.id);
      setSelectedHouse(planet.house);
    }
  };

  const handleSelectHouse = (house: number | null) => {
    setSelectedHouse(house);
    setSelectedPlanetId(null);
  };

  const handleGenerateReading = async () => {
    if (!chartResponse) return;
    setReadingLoading(true);
    setReadingError(null);
    try {
      const promptVersion = chartResponse.diagnostics.prompt_version || 'v1.0';
      const res = await fetch('/api/readings/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chartPayload: chartResponse.chart,
          focus: readingFocus,
          language,
          promptVersion,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReadingError(data?.error || 'Could not generate structured reading.');
        return;
      }
      setReadingResponse(data as ReadingApiResponse);
    } catch {
      setReadingError('Network error while requesting structured reading.');
    } finally {
      setReadingLoading(false);
    }
  };

  const handleNavigate = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const activeChart = chartResponse?.chart ?? null;
  const lagnaRashi = activeChart ? RASHIS[activeChart.lagna.rashi_index] : null;
  const moonPlanet = activeChart?.planets.find((p) => p.id === 'moon') ?? null;
  const moonRashi = moonPlanet ? RASHIS[moonPlanet.rashi_index] : null;
  const retroCount = activeChart
    ? activeChart.planets.filter((p) => p.retrograde).length
    : 0;

  return (
    <div id="top" className="min-h-screen bg-[#F7F8FA] text-[#181C24]">
      <TopBar
        labels={labels}
        onNavigate={handleNavigate}
        onOpenDiagnostics={() => setDiagnosticsOpen(true)}
        diagnosticsOpen={diagnosticsOpen}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[340px_1fr] xl:grid-cols-[360px_1fr]">
          {/* Left Parameter Rail */}
          <div className="lg:sticky lg:top-20">
            <BirthForm
              value={birthInput}
              language={language}
              labels={labels}
              fieldErrors={fieldErrors}
              loading={chartLoading}
              onChange={(next) => {
                setBirthInput(next);
                if (Object.keys(fieldErrors).length > 0) {
                  setFieldErrors({});
                }
              }}
              onSubmit={handleFormSubmit}
            />
          </div>

          {/* Right Main Workbench Stage */}
          <div className="min-w-0 space-y-6">
            {chartError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-[#F2C6C2] bg-[#FEF4F3] px-4 py-3 text-sm text-[#8F1D14]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{chartError}</span>
              </div>
            )}

            {/* Interactive Chart Stage */}
            <section
              id="chart-section"
              aria-labelledby="chart-heading"
              className="scroll-mt-20 rounded-lg border border-[#DFE3E8] bg-white p-5 sm:p-6"
            >
              <div className="flex flex-col gap-4 border-b border-[#EBEEF2] pb-5 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0">
                  <h1
                    id="chart-heading"
                    className="text-3xl font-semibold tracking-tight text-[#181C24]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {labels.chartTitle}
                    {activeChart ? ` — ${activeChart.native.name}` : ''}
                  </h1>
                  {activeChart && lagnaRashi && (
                    <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#4A5362]">
                      <span>
                        {labels.lagnaLabel}:{' '}
                        <strong className="font-semibold text-[#181C24]">
                          {language === 'hi' ? lagnaRashi.hi : lagnaRashi.en}
                        </strong>
                      </span>
                      <span aria-hidden="true" className="text-[#CBD5E1]">
                        ·
                      </span>
                      {moonRashi && (
                        <>
                          <span>
                            {labels.moonSignLabel}:{' '}
                            <strong className="font-semibold text-[#181C24]">
                              {language === 'hi' ? moonRashi.hi : moonRashi.en}
                            </strong>
                          </span>
                          <span aria-hidden="true" className="text-[#CBD5E1]">
                            ·
                          </span>
                        </>
                      )}
                      <span className="font-mono tabular-nums">
                        {labels.ayanamsaValLabel}: {activeChart.ayanamsa.value_deg.toFixed(4)}°
                      </span>
                      <span aria-hidden="true" className="text-[#CBD5E1]">
                        ·
                      </span>
                      <span className="font-mono tabular-nums">
                        {labels.retrogradeLabel}: {retroCount}
                      </span>
                    </div>
                  )}
                </div>

                {/* Segmented Workbench Toolbar (Chart Style + Language) */}
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <div
                    role="group"
                    aria-label="Chart style"
                    className="inline-flex rounded-md border border-[#DFE3E8] bg-[#F0F2F5] p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => setChartStyle('north')}
                      aria-pressed={chartStyle === 'north'}
                      className={`whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                        chartStyle === 'north'
                          ? 'bg-white text-[#1E3A5F] shadow-xs'
                          : 'text-[#4A5362] hover:text-[#181C24]'
                      }`}
                    >
                      {labels.chartStyleNorth}
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartStyle('south')}
                      aria-pressed={chartStyle === 'south'}
                      className={`whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                        chartStyle === 'south'
                          ? 'bg-white text-[#1E3A5F] shadow-xs'
                          : 'text-[#4A5362] hover:text-[#181C24]'
                      }`}
                    >
                      {labels.chartStyleSouth}
                    </button>
                  </div>

                  <div
                    role="group"
                    aria-label="Language"
                    className="inline-flex rounded-md border border-[#DFE3E8] bg-[#F0F2F5] p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => setLanguage('en')}
                      aria-pressed={language === 'en'}
                      className={`whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                        language === 'en'
                          ? 'bg-white text-[#1E3A5F] shadow-xs'
                          : 'text-[#4A5362] hover:text-[#181C24]'
                      }`}
                    >
                      {labels.langEnglish}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLanguage('hi')}
                      aria-pressed={language === 'hi'}
                      className={`whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                        language === 'hi'
                          ? 'bg-white text-[#1E3A5F] shadow-xs'
                          : 'text-[#4A5362] hover:text-[#181C24]'
                      }`}
                    >
                      {labels.langHindi}
                    </button>
                  </div>
                </div>
              </div>

              {/* Chart Display Area */}
              <div className="pt-6">
                {chartLoading && !activeChart ? (
                  <div className="mx-auto aspect-square max-w-[490px] animate-pulse rounded-md border border-[#DFE3E8] bg-[#F7F8FA]" />
                ) : activeChart ? (
                  <div className="space-y-4">
                    <KundliChartSvg
                      chart={activeChart}
                      style={chartStyle}
                      language={language}
                      labels={labels}
                      selectedHouse={selectedHouse}
                      selectedPlanetId={selectedPlanetId}
                      onSelectHouse={handleSelectHouse}
                      onSelectPlanet={handleSelectPlanet}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EBEEF2] pt-3 text-xs text-[#667080]">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <span>
                          {activeChart.native.date} · {activeChart.native.time} (
                          {activeChart.native.timezone})
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{activeChart.native.place}</span>
                      </div>

                      {selectedHouse !== null && (
                        <div className="flex items-center gap-2 text-[#1E3A5F]">
                          <span>
                            {labels.selectedHouseNote}: {labels.housePrefix} {selectedHouse}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedHouse(null);
                              setSelectedPlanetId(null);
                            }}
                            className="font-semibold underline underline-offset-2 hover:text-[#162B47]"
                          >
                            {labels.clearSelection}
                          </button>
                        </div>
                      )}
                    </div>

                    {activeChart.ephe_mode === 'mock' && (
                      <p className="text-[11px] leading-relaxed text-[#667080]">
                        {labels.mockModeNotice}
                      </p>
                    )}
                  </div>
                ) : null}
              </div>
            </section>

            {/* Planetary Table */}
            {activeChart && (
              <PlanetaryTable
                chart={activeChart}
                language={language}
                labels={labels}
                selectedHouse={selectedHouse}
                selectedPlanetId={selectedPlanetId}
                onSelectPlanet={handleSelectPlanet}
              />
            )}

            {/* Dasha & Transit Summary Cards */}
            {activeChart && <DashaTransitCards chart={activeChart} labels={labels} />}

            {/* AI Structured Reading Panel */}
            {activeChart && (
              <ReadingPanel
                focus={readingFocus}
                labels={labels}
                promptVersion={chartResponse?.diagnostics.prompt_version || 'v1.0'}
                loading={readingLoading}
                error={readingError}
                readingResponse={readingResponse}
                onFocusChange={setReadingFocus}
                onGenerate={() => void handleGenerateReading()}
              />
            )}
          </div>
        </div>
      </main>

      <footer className="mt-10 border-t border-[#DFE3E8] bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-[#667080] sm:px-6 lg:px-8">
          <span>JyotishStudio · Swiss Ephemeris Kundli Workbench</span>
          <span>Contract: docs/local-ephemeris-contract.md</span>
        </div>
      </footer>

      <DiagnosticsDrawer
        open={diagnosticsOpen}
        labels={labels}
        chartResponse={chartResponse}
        readingResponse={readingResponse}
        onClose={() => setDiagnosticsOpen(false)}
      />
    </div>
  );
}
