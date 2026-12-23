# JyotishStudio

An AI-powered Vedic astrology Kundli workbench designed to pair with a local Python FastAPI + Swiss Ephemeris (`pyswisseph`) microservice. Planetary calculations and ayanamsa math stay strictly outside the LLM and frontend; the Node.js/Express server handles validation, ephemeris orchestration, place geocoding, caching, and structured Gemini readings.

## Features

- **Interactive SVG Kundli Charts**: Switch between North Indian (diamond) and South Indian (fixed-sign grid) layouts with retrograde (`*`) markers and house/planet cross-highlighting.
- **English & Hindi Localization**: Instant toggle across UI labels, planet abbreviations, rashi names, nakshatras, and generated readings.
- **Open-Meteo Place Lookup**: Live geocoding search via `GET /v1/places/search?q=<place>&count=<1..10>` returning validated coordinates, elevation (meters), and IANA timezone.
- **Ephemeris Abstraction**: Switch between deterministic offline fixtures (`EPHEMERIS_MODE=mock`) and your local Swiss Ephemeris service (`EPHEMERIS_MODE=remote`).
- **Cached AI Readings**: Server-side structured JSON readings (`overview`, `career`, `relationships`, `timing_caveats`, `disclaimer`) cached by `(chart_key, focus, language, promptVersion)`.
- **Diagnostics Drawer**: Inspect `ephe_mode`, `ayanamsa_value`, `chart_key`, chart/reading cache hit-miss counters, and copy the active chart JSON.

## Quick Start (How to Run / Trigger the App)

### Prerequisites

- Node.js 20+ and npm
- Optional: Gemini API key (`GEMINI_API_KEY`) for AI readings
- Optional: Local Python FastAPI + Swiss Ephemeris server running on `http://localhost:8000` (when using `EPHEMERIS_MODE=remote`)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Key variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | — | Required on the server to call Gemini for structured readings. |
| `EPHEMERIS_MODE` | `mock` | `mock` uses deterministic offline chart fixtures; `remote` calls your local FastAPI server. |
| `LOCAL_EPHEMERIS_URL` | `http://localhost:8000` | Base URL for your local Swiss Ephemeris microservice (`remote` mode). |
| `LOCAL_EPHEMERIS_TIMEOUT_MS` | `8000` | Request timeout for remote ephemeris and geocoding calls. |
| `PROMPT_VERSION` | `v1.0` | Included in reading cache keys so prompt edits invalidate cached readings. |
| `READING_CACHE_TTL_SECONDS` | `86400` | TTL for server-side cached readings (default 24 hours). |
| `PORT` | `3000` | HTTP port served by Express (and Vite middleware in dev). |

### 3. Start the application

**Development mode (Express + Vite middleware on port 3000):**

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

**Production build and start:**

```bash
npm run build
NODE_ENV=production npm start
```

### 4. Run checks & tests

```bash
# Type check
npm run lint

# Unit tests (formatting, validation, EphemerisClient, cache, place search)
npx --yes tsx --test src/utils/formatting.test.ts server/ephemerisClient.test.ts
```

## API Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check returning active `ephe_mode` and `prompt_version`. |
| `GET` | `/api/diagnostics/status` | Server cache counters and ephemeris mode status. |
| `GET` | `/v1/places/search?q=<place>&count=<1..10>` | Geocoding search (proxies `LOCAL_EPHEMERIS_URL/v1/places/search` in `remote` mode, or Open-Meteo Geocoding API directly in `mock` mode). Also aliased at `/api/places/search`. |
| `POST` | `/api/charts/kundli` | Validates birth details and returns a cached or freshly fetched Kundli chart payload plus diagnostics. |
| `POST` | `/api/readings/generate` | Validates `chartPayload`, `focus`, `language`, and `promptVersion`; returns a cached or freshly generated structured Gemini reading. |

## Documentation

- [Operation Manual](docs/operation-manual.md) — Step-by-step operating guide, mode switching, workflows, caching, and troubleshooting.
- [Local Ephemeris Contract](docs/local-ephemeris-contract.md) — Exact JSON request/response schemas for `POST /v1/charts/kundli` and `GET /v1/places/search`.
