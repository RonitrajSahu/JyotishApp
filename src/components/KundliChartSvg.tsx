import React from 'react';
import {
  AppLanguage,
  ChartPayload,
  ChartStyle,
  PLANET_LABELS_HI,
  PlanetPosition,
  RASHIS,
} from '../types/jyotish';
import {
  getHouseRashiIndex,
  getWholeSignHouse,
  SOUTH_INDIAN_GRID_CELLS,
} from '../utils/formatting';
import type { UILabels } from '../i18n/labels';

interface KundliChartSvgProps {
  chart: ChartPayload;
  style: ChartStyle;
  language: AppLanguage;
  labels: UILabels;
  selectedHouse: number | null;
  selectedPlanetId: string | null;
  onSelectHouse: (house: number | null) => void;
  onSelectPlanet: (planet: PlanetPosition) => void;
}

interface NorthHouseGeometry {
  house: number;
  points: string;
  signPos: [number, number];
  planetCenter: [number, number];
  maxPerRow: number;
}

// Counter-clockwise house polygons inside 500x500 canvas (outer box 12..488)
const NORTH_HOUSES: NorthHouseGeometry[] = [
  { house: 1, points: '250,12 369,131 250,250 131,131', signPos: [250, 214], planetCenter: [250, 126], maxPerRow: 3 },
  { house: 2, points: '12,12 250,12 131,131', signPos: [131, 106], planetCenter: [131, 56], maxPerRow: 3 },
  { house: 3, points: '12,12 131,131 12,250', signPos: [104, 131], planetCenter: [54, 131], maxPerRow: 2 },
  { house: 4, points: '12,250 131,131 250,250 131,369', signPos: [214, 250], planetCenter: [122, 250], maxPerRow: 3 },
  { house: 5, points: '12,250 131,369 12,488', signPos: [104, 369], planetCenter: [54, 369], maxPerRow: 2 },
  { house: 6, points: '12,488 131,369 250,488', signPos: [131, 396], planetCenter: [131, 446], maxPerRow: 3 },
  { house: 7, points: '131,369 250,250 369,369 250,488', signPos: [250, 286], planetCenter: [250, 376], maxPerRow: 3 },
  { house: 8, points: '250,488 369,369 488,488', signPos: [369, 396], planetCenter: [369, 446], maxPerRow: 3 },
  { house: 9, points: '369,369 488,250 488,488', signPos: [396, 369], planetCenter: [446, 369], maxPerRow: 2 },
  { house: 10, points: '250,250 369,131 488,250 369,369', signPos: [286, 250], planetCenter: [378, 250], maxPerRow: 3 },
  { house: 11, points: '369,131 488,12 488,250', signPos: [396, 131], planetCenter: [446, 131], maxPerRow: 2 },
  { house: 12, points: '250,12 488,12 369,131', signPos: [369, 106], planetCenter: [369, 56], maxPerRow: 3 },
];

function formatPlanetAbbr(p: PlanetPosition, language: AppLanguage): string {
  const base = language === 'hi' ? PLANET_LABELS_HI[p.id]?.abbr ?? p.abbr : p.abbr;
  return p.retrograde ? `${base}*` : base;
}

export const KundliChartSvg: React.FC<KundliChartSvgProps> = ({
  chart,
  style,
  language,
  labels,
  selectedHouse,
  selectedPlanetId,
  onSelectHouse,
  onSelectPlanet,
}) => {
  const planetsByHouse = new Map<number, PlanetPosition[]>();
  const planetsByRashi = new Map<number, PlanetPosition[]>();

  for (const p of chart.planets) {
    const hList = planetsByHouse.get(p.house) ?? [];
    hList.push(p);
    planetsByHouse.set(p.house, hList);

    const rList = planetsByRashi.get(p.rashi_index) ?? [];
    rList.push(p);
    planetsByRashi.set(p.rashi_index, rList);
  }

  const lagnaRashi = RASHIS[chart.lagna.rashi_index];
  const moonPlanet = chart.planets.find((p) => p.id === 'moon');
  const moonRashi = moonPlanet ? RASHIS[moonPlanet.rashi_index] : null;

  const renderPlanetCluster = (
    planets: PlanetPosition[],
    centerX: number,
    centerY: number,
    maxPerRow: number,
    showLagna: boolean
  ) => {
    const items: Array<{ key: string; label: string; isLagna?: boolean; planet?: PlanetPosition }> = [];
    if (showLagna) {
      items.push({ key: 'lagna', label: language === 'hi' ? 'लग्न' : 'Asc', isLagna: true });
    }
    for (const p of planets) {
      items.push({ key: p.id, label: formatPlanetAbbr(p, language), planet: p });
    }
    if (items.length === 0) return null;

    const rows: Array<typeof items> = [];
    for (let i = 0; i < items.length; i += maxPerRow) {
      rows.push(items.slice(i, i + maxPerRow));
    }

    const rowHeight = 20;
    const colGap = maxPerRow === 2 ? 30 : 34;
    const startY = centerY - ((rows.length - 1) * rowHeight) / 2;

    return rows.map((row, rIdx) => {
      const y = startY + rIdx * rowHeight;
      const startX = centerX - ((row.length - 1) * colGap) / 2;
      return row.map((item, cIdx) => {
        const x = startX + cIdx * colGap;
        const isSelected = item.planet && item.planet.id === selectedPlanetId;
        const isRetro = Boolean(item.planet?.retrograde);
        return (
          <text
            key={item.key}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={item.isLagna ? 11 : 12.5}
            fontWeight={isSelected || item.isLagna ? 700 : 600}
            fill={
              item.isLagna
                ? '#1E3A5F'
                : isSelected
                ? '#1E3A5F'
                : isRetro
                ? '#9A6B1F'
                : '#181C24'
            }
            className={item.planet ? 'cursor-pointer select-none transition-opacity hover:opacity-75' : 'select-none'}
            onClick={(e) => {
              if (item.planet) {
                e.stopPropagation();
                onSelectPlanet(item.planet);
              }
            }}
          >
            {item.label}
          </text>
        );
      });
    });
  };

  if (style === 'north') {
    return (
      <div className="mx-auto w-full max-w-[490px]">
        <svg
          viewBox="0 0 500 500"
          role="img"
          aria-label={`${labels.chartTitle} — ${labels.chartStyleNorth}`}
          data-testid="kundli-svg-north"
          className="h-auto w-full select-none"
        >
          <rect x="12" y="12" width="476" height="476" fill="#FFFFFF" stroke="#1E3A5F" strokeWidth="1.5" />

          {/* Interactive house polygons */}
          {NORTH_HOUSES.map((geom) => {
            const rashiIndex = getHouseRashiIndex(geom.house, chart.lagna.rashi_index);
            const rashiNumber = rashiIndex + 1;
            const rashiInfo = RASHIS[rashiIndex];
            const housePlanets = planetsByHouse.get(geom.house) ?? [];
            const isActive = selectedHouse === geom.house;
            const isLagnaHouse = geom.house === 1;

            return (
              <g
                key={geom.house}
                role="button"
                tabIndex={0}
                aria-label={`${labels.housePrefix} ${geom.house} (${language === 'hi' ? rashiInfo.hi : rashiInfo.en})${
                  housePlanets.length ? `: ${housePlanets.map((p) => p.name).join(', ')}` : ''
                }`}
                onClick={() => onSelectHouse(isActive ? null : geom.house)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectHouse(isActive ? null : geom.house);
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <polygon
                  points={geom.points}
                  fill={isActive ? '#EBF1F8' : isLagnaHouse ? '#F8FAFC' : '#FFFFFF'}
                  stroke="#9AA5B4"
                  strokeWidth="1"
                  className="transition-colors hover:fill-[#F2F5F9]"
                />
                {/* Rashi number anchored toward inner corner */}
                <text
                  x={geom.signPos[0]}
                  y={geom.signPos[1]}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={isActive || isLagnaHouse ? 600 : 400}
                  fill={isActive || isLagnaHouse ? '#1E3A5F' : '#667080'}
                >
                  {rashiNumber}
                </text>

                {renderPlanetCluster(
                  housePlanets,
                  geom.planetCenter[0],
                  geom.planetCenter[1],
                  geom.maxPerRow,
                  isLagnaHouse
                )}
              </g>
            );
          })}

          {/* Crisp outer and structural diamond lines on top */}
          <rect x="12" y="12" width="476" height="476" fill="none" stroke="#1E3A5F" strokeWidth="1.5" pointerEvents="none" />
          <line x1="12" y1="12" x2="488" y2="488" stroke="#64748B" strokeWidth="1" pointerEvents="none" />
          <line x1="488" y1="12" x2="12" y2="488" stroke="#64748B" strokeWidth="1" pointerEvents="none" />
          <polygon
            points="250,12 488,250 250,488 12,250"
            fill="none"
            stroke="#1E3A5F"
            strokeWidth="1.25"
            pointerEvents="none"
          />
        </svg>
      </div>
    );
  }

  // South Indian fixed-sign 4x4 grid
  const cellSize = 119;
  const origin = 12;

  return (
    <div className="mx-auto w-full max-w-[490px]">
      <svg
        viewBox="0 0 500 500"
        role="img"
        aria-label={`${labels.chartTitle} — ${labels.chartStyleSouth}`}
        data-testid="kundli-svg-south"
        className="h-auto w-full select-none"
      >
        <rect
          x={origin}
          y={origin}
          width={cellSize * 4}
          height={cellSize * 4}
          fill="#FFFFFF"
          stroke="#1E3A5F"
          strokeWidth="1.5"
        />

        {/* Center merged chart info panel */}
        <rect
          x={origin + cellSize}
          y={origin + cellSize}
          width={cellSize * 2}
          height={cellSize * 2}
          fill="#FAFBFD"
          stroke="#9AA5B4"
          strokeWidth="1"
        />
        <text
          x="250"
          y="214"
          textAnchor="middle"
          fontSize="20"
          fontWeight="600"
          fill="#181C24"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {labels.chartTitle}
        </text>
        <text x="250" y="238" textAnchor="middle" fontSize="11.5" fill="#4A5362">
          {chart.native.name}
        </text>
        <line x1="196" y1="252" x2="304" y2="252" stroke="#DFE3E8" strokeWidth="1" />
        <text x="250" y="274" textAnchor="middle" fontSize="11" fill="#4A5362">
          {`${labels.lagnaLabel}: ${language === 'hi' ? lagnaRashi.hi : lagnaRashi.en}`}
        </text>
        {moonRashi && (
          <text x="250" y="294" textAnchor="middle" fontSize="11" fill="#4A5362">
            {`${labels.moonSignLabel}: ${language === 'hi' ? moonRashi.hi : moonRashi.en}`}
          </text>
        )}
        <text
          x="250"
          y="318"
          textAnchor="middle"
          fontSize="10.5"
          fontFamily="IBM Plex Mono, monospace"
          fill="#667080"
        >
          {`${chart.ayanamsa.value_deg.toFixed(4)}°`}
        </text>

        {/* 12 Perimeter fixed-rashi cells */}
        {SOUTH_INDIAN_GRID_CELLS.map(({ rashiIndex, row, col }) => {
          const x = origin + col * cellSize;
          const y = origin + row * cellSize;
          const rashiInfo = RASHIS[rashiIndex];
          const houseNum = getWholeSignHouse(rashiIndex, chart.lagna.rashi_index);
          const isLagna = rashiIndex === chart.lagna.rashi_index;
          const isActive = selectedHouse === houseNum;
          const cellPlanets = planetsByRashi.get(rashiIndex) ?? [];

          return (
            <g
              key={rashiIndex}
              role="button"
              tabIndex={0}
              aria-label={`${language === 'hi' ? rashiInfo.hi : rashiInfo.en}, ${labels.housePrefix} ${houseNum}${
                cellPlanets.length ? `: ${cellPlanets.map((p) => p.name).join(', ')}` : ''
              }`}
              onClick={() => onSelectHouse(isActive ? null : houseNum)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectHouse(isActive ? null : houseNum);
                }
              }}
              className="cursor-pointer focus:outline-none"
            >
              <rect
                x={x}
                y={y}
                width={cellSize}
                height={cellSize}
                fill={isActive ? '#EBF1F8' : isLagna ? '#F6F8FC' : '#FFFFFF'}
                stroke="#9AA5B4"
                strokeWidth="1"
                className="transition-colors hover:fill-[#F2F5F9]"
              />
              {/* Traditional South Indian double diagonal across Lagna cell corner */}
              {isLagna && (
                <>
                  <line x1={x} y1={y + 22} x2={x + 22} y2={y} stroke="#1E3A5F" strokeWidth="1" opacity="0.55" />
                  <line x1={x} y1={y + 28} x2={x + 28} y2={y} stroke="#1E3A5F" strokeWidth="1" opacity="0.35" />
                </>
              )}
              <text
                x={x + 8}
                y={y + 16}
                fontSize="10"
                fontWeight="500"
                fill="#667080"
              >
                {language === 'hi' ? rashiInfo.abbrHi : rashiInfo.abbrEn}
              </text>
              <text
                x={x + cellSize - 8}
                y={y + 16}
                textAnchor="end"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
                fill={isActive || isLagna ? '#1E3A5F' : '#8A94A3'}
              >
                {`H${houseNum}`}
              </text>

              {renderPlanetCluster(
                cellPlanets,
                x + cellSize / 2,
                y + cellSize / 2 + 6,
                2,
                isLagna
              )}
            </g>
          );
        })}

        <rect
          x={origin}
          y={origin}
          width={cellSize * 4}
          height={cellSize * 4}
          fill="none"
          stroke="#1E3A5F"
          strokeWidth="1.5"
          pointerEvents="none"
        />
      </svg>
    </div>
  );
};
