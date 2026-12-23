# JyotishStudio Operation Manual

This manual covers day-to-day setup, execution modes, geocoding lookup, chart workflows, AI reading generation, diagnostics, and troubleshooting for JyotishStudio.

---

## 1. System Overview

JyotishStudio splits responsibilities across three strict boundaries:

1. **Browser UI (React + TypeScript + SVG)**: Collects birth parameters, runs place lookup against `/v1/places/search`, renders North/South Indian SVG Kundli charts, displays tabular planetary positions, Dasha/transit cards, structured readings, and the Diagnostics drawer.
2. **Application Server (`server.ts`, Express)**: Validates every input, enforces server-side caching, proxies ephemeris and geocoding calls through `EphemerisClient`, and invokes Gemini using structured JSON output. No API keys or astronomical math run in the browser.
3. **Ephemeris Backend (`EPHEMERIS_MODE`)**:
   - `mock` (default): Uses deterministic fixture data for charts so the UI works immediately without Python running. Place search queries the Open-Meteo Geocoding API directly and normalizes responses to the contract format.
   - `remote`: Delegates both `POST /v1/charts/kundli` and `GET /v1/places/search` to your local FastAPI + Swiss Ephemeris microservice at `LOCAL_EPHEMERIS_URL` (default `http://localhost:8000`).

---

## 2. How to Trigger & Start the Application

### Option A: Standalone / Preview Mode (`EPHEMERIS_MODE=mock`)

1. Ensure `.env` exists (copy from `.env.example`) with:
   ```bash
   EPHEMERIS_MODE=mock
   GEMINI_API_KEY=<your-gemini-key>
   PROMPT_VERSION=v1.0
   ```
   *(In AI Studio preview, `GEMINI_API_KEY` is managed automatically in **Settings > Secrets**.)*
2. Install dependencies once:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm run dev
   ```
4. Navigate to `http://localhost:3000`. The default birth chart loads automatically on startup.

### Option B: Paired with Local Python Swiss Ephemeris (`EPHEMERIS_MODE=remote`)

1. Start your local Python FastAPI + `pyswisseph` service listening on port `8000` (implementing both `POST /v1/charts/kundli` and `GET /v1/places/search` as defined in `docs/local-ephemeris-contract.md`).
2. Verify it responds locally before starting JyotishStudio:
   ```bash
   curl "http://localhost:8000/v1/places/search?q=Varanasi&count=3"
   ```
3. Update `.env`:
   ```bash
   EPHEMERIS_MODE=remote
   LOCAL_EPHEMERIS_URL=http://localhost:8000
   LOCAL_EPHEMERIS_TIMEOUT_MS=8000
   GEMINI_API_KEY=<your-gemini-key>
   ```
4. Trigger the server:
   ```bash
   npm run dev
   ```
   *(For production, run `npm run build` followed by `NODE_ENV=production npm start`.)*
5. Confirm startup log shows:
   ```
   JyotishStudio listening on http://localhost:3000 (ephe_mode=remote)
   ```

### Option C: Triggering via HTTP / cURL (Automation & Smoke Tests)

- **Check health and active mode:**
  ```bash
  curl http://localhost:3000/api/health
  ```
- **Search place coordinates (Open-Meteo contract):**
  ```bash
  curl "http://localhost:3000/v1/places/search?q=Varanasi&count=6"
  ```
- **Calculate a Kundli chart:**
  ```bash
  curl -X POST http://localhost:3000/api/charts/kundli \
    -H "Content-Type: application/json" \
    -d '{
      "name": "Aarav Sharma",
      "date": "1994-08-15",
      "time": "09:42",
      "place": "Varanasi, Uttar Pradesh, India",
      "latitude": 25.31668,
      "longitude": 83.01041,
      "altitude": 86.0,
      "timezone": "Asia/Kolkata",
      "ayanamsa": "lahiri"
    }'
  ```
- **Generate a structured reading:**
  Pass the `chart` object returned above as `chartPayload`:
  ```bash
  curl -X POST http://localhost:3000/api/readings/generate \
    -H "Content-Type: application/json" \
    -d '{
      "chartPayload": <chart-object>,
      "focus": "general",
      "language": "en",
      "promptVersion": "v1.0"
    }'
  ```

---

## 3. Using the Workbench

### 3.1 Entering Birth Details & Place Geocoding

1. Enter **Full Name**, **Date of Birth** (`YYYY-MM-DD`), and **Time of Birth** (24-hour `HH:MM`).
2. To auto-fill geographic coordinates, elevation, and IANA timezone:
   - Type at least **2 characters** into **Birth Place** (e.g., `Varanasi`) and pause briefly or click the **Search** icon button.
   - JyotishStudio calls `GET /v1/places/search?q=<place>&count=6` and displays matching locations with latitude, longitude, elevation in meters, and IANA timezone.
   - Click a result to populate **Birth Place**, **Latitude**, **Longitude**, **Altitude (m)**, and **IANA Timezone** automatically.
   - Alternatively, use **Quick City Preset** or enter coordinates manually.
3. Choose an **Ayanamsa** (`Lahiri (Chitrapaksha)`, `Raman`, `Krishnamurti (KP)`, `Fagan-Bradley`, or `Yukteshwar`).
4. Click **Calculate Chart**. Validation errors display inline beneath the affected field if bounds are exceeded.

### 3.2 Inspecting Charts & Planetary Data

- Use the segmented controls in the chart header to switch between:
  - **North Indian** (diamond house chart) and **South Indian** (fixed-sign 4×4 grid).
  - **English** and **हिन्दी** (updates UI headings, rashi names, nakshatras, and planet abbreviations).
- Click any house or planet in the SVG chart to highlight corresponding rows in the **Planetary Positions** table (or click a table row to highlight its house in the chart).
- Retrograde bodies carry an amber `*` marker in the chart and `R*` / `वक्री*` in the table.
- Review **Vimshottari Dasha** and **Active Transits** cards directly below the table.

### 3.3 Generating AI Readings

1. Scroll to **Interpretive Reading**.
2. Choose a **Reading Focus**: `General Overview`, `Career & Vocation`, `Relationships`, or `Dasha & Timing`.
3. Click **Generate Reading**.
4. The server sends only the calculated chart JSON to Gemini with strict grounding rules and requests five structured fields: `overview`, `career`, `relationships`, `timing_caveats`, and `disclaimer`.
5. Repeat requests for the same `(chart_key, focus, language, promptVersion)` return immediately from the server cache (`Cache Hit`) without calling Gemini again.

### 3.4 Using the Diagnostics Drawer

Click **Diagnostics** in the top navigation bar to inspect:
- **Ephemeris Mode** (`mock` or `remote`) and engine/fixture description.
- **Ayanamsa** numeric value in degrees.
- **Chart Key** uniquely identifying date, time, coordinates, elevation, timezone, and ayanamsa.
- **Chart Cache** and **Reading Cache** hit/miss counts (`H` / `M`) and active entry counts.
- **Active Chart Payload (JSON)** viewer with **Copy JSON** action.

---

## 4. Place Search API Reference (`GET /v1/places/search`)

| Query Param | Type | Required | Constraints |
| --- | --- | --- | --- |
| `q` | `string` | Yes | 2–120 characters (trimmed) |
| `count` | `integer` | No | 1–10 (default `6`) |

Example response (`200 OK`):

```json
{
  "query": "Varanasi",
  "results": [
    {
      "name": "Varanasi",
      "admin1": "Uttar Pradesh",
      "country": "India",
      "country_code": "IN",
      "label": "Varanasi, Uttar Pradesh, India",
      "latitude": 25.31668,
      "longitude": 83.01041,
      "altitude": 86.0,
      "timezone": "Asia/Kolkata",
      "source": "open-meteo"
    }
  ]
}
```

Invalid queries return `400 Bad Request` with a descriptive `{ "error": "..." }` body.

---

## 5. Caching & Invalidation

- **Chart cache**: Bounded in-memory LRU cache (max 200 entries, 1-hour TTL) keyed by `chart_key`. Changing name or place label on the same astronomical key reuses cached coordinates.
- **Reading cache**: Bounded in-memory LRU cache (max 200 entries, default 24-hour TTL configured via `READING_CACHE_TTL_SECONDS`) keyed by SHA-256 of `(chart_key | focus | language | promptVersion)`.
- **Invalidating stale readings**: Increment `PROMPT_VERSION` (e.g., `v1.0` -> `v1.1`) and restart the server, or restart the server to clear in-memory caches.

---

## 6. Troubleshooting

| Symptom | Likely Cause | Resolution |
| --- | --- | --- |
| `Could not reach LOCAL_EPHEMERIS_URL` (HTTP 502) | `EPHEMERIS_MODE=remote` is set, but the FastAPI service on port 8000 is stopped or unreachable. | Start your FastAPI server on `LOCAL_EPHEMERIS_URL`, or set `EPHEMERIS_MODE=mock` and restart. |
| `GEMINI_API_KEY is not configured` (HTTP 503) | Server key is unset or still uses the placeholder string. | Configure `GEMINI_API_KEY` in `.env` (or **Settings > Secrets** in AI Studio) and restart. |
| `Location lookup unavailable` | Upstream Open-Meteo API or remote `/v1/places/search` timed out or returned an error. | Retry, check internet access (in `mock` mode) or FastAPI logs (in `remote` mode), or enter coordinates manually. |
| `Query parameter "q" must be between 2 and 120 characters` (HTTP 400) | Place query is shorter than 2 chars or longer than 120 chars. | Enter a 2–120 character place name. |
| Chart shows `Deterministic Mock Fixture (offline)` | Running with `EPHEMERIS_MODE=mock`. | Expected when offline; switch to `EPHEMERIS_MODE=remote` to connect Swiss Ephemeris. |
| Stale UI after code edits | Development server runs with file watching disabled to prevent flicker. | Run `npm run dev` again (or restart the dev server) and refresh the browser. |
