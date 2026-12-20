import React from 'react';
import {
  AppLanguage,
  ChartPayload,
  NAKSHATRAS,
  PLANET_LABELS_HI,
  PlanetPosition,
  RASHIS,
} from '../types/jyotish';
import { formatDMS } from '../utils/formatting';
import type { UILabels } from '../i18n/labels';

interface PlanetaryTableProps {
  chart: ChartPayload;
  language: AppLanguage;
  labels: UILabels;
  selectedHouse: number | null;
  selectedPlanetId: string | null;
  onSelectPlanet: (planet: PlanetPosition) => void;
}

export const PlanetaryTable: React.FC<PlanetaryTableProps> = ({
  chart,
  language,
  labels,
  selectedHouse,
  selectedPlanetId,
  onSelectPlanet,
}) => {
  const getRashiLabel = (idx: number) => {
    const r = RASHIS[idx];
    return r ? (language === 'hi' ? r.hi : r.en) : '';
  };

  const getNakshatraLabel = (enName: string) => {
    if (language !== 'hi') return enName;
    const found = NAKSHATRAS.find((n) => n.en === enName);
    return found ? found.hi : enName;
  };

  const lagnaName = language === 'hi' ? 'लग्न' : 'Lagna (Asc)';

  return (
    <section
      id="planets-section"
      aria-labelledby="planets-heading"
      className="scroll-mt-20 rounded-lg border border-[#DFE3E8] bg-white"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EBEEF2] px-5 py-4 sm:px-6">
        <h2
          id="planets-heading"
          className="text-xl font-semibold text-[#181C24]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {labels.planetsTitle}
        </h2>
        <span className="font-mono text-xs text-[#667080] tabular-nums">
          {chart.ayanamsa.label} · {chart.ayanamsa.value_deg.toFixed(4)}°
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#DFE3E8] bg-[#F7F8FA] text-xs font-medium text-[#4A5362]">
              <th scope="col" className="px-5 py-3 sm:px-6">
                {labels.colPlanet}
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                {labels.colLongitude}
              </th>
              <th scope="col" className="px-4 py-3">
                {labels.colRashi}
              </th>
              <th scope="col" className="px-4 py-3">
                {labels.colNakshatra}
              </th>
              <th scope="col" className="px-3 py-3 text-right">
                {labels.colPada}
              </th>
              <th scope="col" className="px-3 py-3 text-right">
                {labels.colHouse}
              </th>
              <th scope="col" className="px-5 py-3 text-right sm:px-6">
                {labels.colRetro}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EBEEF2]">
            {/* Lagna reference row */}
            <tr
              className={`transition-colors ${
                selectedHouse === 1 ? 'bg-[#EBF1F8]' : 'bg-[#FAFBFD]'
              }`}
            >
              <td className="px-5 py-2.5 font-semibold text-[#1E3A5F] sm:px-6">{lagnaName}</td>
              <td className="px-4 py-2.5 text-right font-mono text-xs text-[#181C24] tabular-nums">
                {formatDMS(chart.lagna.longitude)}
              </td>
              <td className="px-4 py-2.5 text-[#181C24]">{getRashiLabel(chart.lagna.rashi_index)}</td>
              <td className="px-4 py-2.5 text-[#4A5362]">{getNakshatraLabel(chart.lagna.nakshatra)}</td>
              <td className="px-3 py-2.5 text-right font-mono text-xs text-[#4A5362] tabular-nums">
                {chart.lagna.pada}
              </td>
              <td className="px-3 py-2.5 text-right font-mono text-xs text-[#1E3A5F] tabular-nums">
                1
              </td>
              <td className="px-5 py-2.5 text-right font-mono text-xs text-[#8A94A3] sm:px-6">—</td>
            </tr>

            {chart.planets.map((planet) => {
              const display =
                language === 'hi' && PLANET_LABELS_HI[planet.id]
                  ? PLANET_LABELS_HI[planet.id]
                  : { name: planet.name, abbr: planet.abbr };
              const isHighlighted =
                selectedPlanetId === planet.id || selectedHouse === planet.house;

              return (
                <tr
                  key={planet.id}
                  onClick={() => onSelectPlanet(planet)}
                  className={`cursor-pointer transition-colors ${
                    isHighlighted ? 'bg-[#EBF1F8]' : 'hover:bg-[#F7F8FA]'
                  }`}
                >
                  <td className="px-5 py-2.5 font-medium text-[#181C24] sm:px-6">
                    <span>{display.name}</span>
                    <span className="ml-2 font-mono text-xs text-[#8A94A3]">
                      {display.abbr}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-xs text-[#181C24] tabular-nums">
                    {formatDMS(planet.longitude)}
                  </td>
                  <td className="px-4 py-2.5 text-[#181C24]">
                    {getRashiLabel(planet.rashi_index)}
                  </td>
                  <td className="px-4 py-2.5 text-[#4A5362]">
                    {getNakshatraLabel(planet.nakshatra)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-xs text-[#4A5362] tabular-nums">
                    {planet.pada}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-xs font-medium text-[#181C24] tabular-nums">
                    {planet.house}
                  </td>
                  <td
                    className={`px-5 py-2.5 text-right font-mono text-xs sm:px-6 ${
                      planet.retrograde ? 'font-semibold text-[#9A6B1F]' : 'text-[#8A94A3]'
                    }`}
                  >
                    {planet.retrograde ? labels.retroYes : labels.retroNo}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
