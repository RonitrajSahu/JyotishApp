# Local Swiss Ephemeris Service Contract

JyotishStudio keeps all astronomical and ayanamsa math outside the LLM and outside the React frontend. When `EPHEMERIS_MODE=remote`, the Node.js server calls your local Python FastAPI + Swiss Ephemeris (`pyswisseph`) microservice at:

```
POST {LOCAL_EPHEMERIS_URL}/v1/charts/kundli
Content-Type: application/json
```

Default `LOCAL_EPHEMERIS_URL`: `http://localhost:8000`

---

## Request Body (`POST /v1/charts/kundli`)

```json
{
  "name": "Aarav Sharma",
  "date": "1994-08-15",
  "time": "09:42",
  "place": "New Delhi, India",
  "latitude": 28.6139,
  "longitude": 77.209,
  "altitude": 216,
  "timezone": "Asia/Kolkata",
  "ayanamsa": "lahiri"
}
```

### Field Specification

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `name` | `string` | Yes | Native name for chart display (max 100 chars). |
| `date` | `string` | Yes | Local birth date in `YYYY-MM-DD` format. |
| `time` | `string` | Yes | Local birth time in 24-hour `HH:MM` (or `HH:MM:SS`) format. |
| `place` | `string` | Yes | Display name of birthplace. |
| `latitude` | `number` | Yes | Decimal degrees, `-90` to `90` (North positive). |
| `longitude` | `number` | Yes | Decimal degrees, `-180` to `180` (East positive). |
| `altitude` | `number` | Yes | Meters above sea level (`-500` to `10000`). |
| `timezone` | `string` | Yes | Valid IANA timezone identifier, e.g., `"Asia/Kolkata"`. |
| `ayanamsa` | `string` | Yes | One of: `"lahiri"`, `"raman"`, `"krishnamurti"`, `"fagan_bradley"`, `"yukteshwar"`. |

---

## Response Body (`200 OK`)

```json
{
  "ephe_mode": "remote",
  "ephe_version": "Swiss Ephemeris 2.10.03",
  "chart_key": "kundli_1994-08-15_0942_28.6139_77.2090_216_Asia-Kolkata_lahiri",
  "calculated_at": "2026-12-20T05:54:27.000Z",
  "utc_datetime": "1994-08-15T04:12:00.000Z",
  "julian_day_ut": 2449579.675,
  "ayanamsa": {
    "id": "lahiri",
    "label": "Lahiri (Chitrapaksha)",
    "value_deg": 23.78412
  },
  "native": {
    "name": "Aarav Sharma",
    "date": "1994-08-15",
    "time": "09:42",
    "place": "New Delhi, India",
    "latitude": 28.6139,
    "longitude": 77.209,
    "altitude": 216,
    "timezone": "Asia/Kolkata"
  },
  "lagna": {
    "longitude": 168.4215,
    "rashi_index": 5,
    "rashi": "Virgo",
    "nakshatra": "Hasta",
    "pada": 3,
    "degree_in_sign": 18.4215
  },
  "planets": [
    {
      "id": "sun",
      "name": "Sun",
      "abbr": "Su",
      "longitude": 118.2914,
      "rashi_index": 3,
      "rashi": "Cancer",
      "degree_in_sign": 28.2914,
      "nakshatra": "Ashlesha",
      "pada": 4,
      "house": 11,
      "retrograde": false,
      "speed_deg_per_day": 0.9602
    }
  ],
  "houses": [
    {
      "house": 1,
      "rashi_index": 5,
      "rashi": "Virgo",
      "cusp_longitude": 168.4215
    }
  ],
  "dasha": {
    "system": "Vimshottari",
    "moon_nakshatra_lord": "Saturn",
    "current_mahadasha": {
      "lord": "Jupiter",
      "start_date": "2019-06-12",
      "end_date": "2035-06-12"
    },
    "current_antardasha": {
      "lord": "Mercury",
      "start_date": "2024-02-04",
      "end_date": "2026-05-11"
    },
    "mahadasha_timeline": [
      {
        "lord": "Saturn",
        "start_date": "1994-08-15",
        "end_date": "2002-06-12",
        "duration_years": 7.82,
        "is_current": false
      }
    ]
  },
  "transits": {
    "as_of_date": "2026-12-20",
    "notes": [
      {
        "planet": "Saturn",
        "rashi": "Pisces",
        "house_from_lagna": 7,
        "house_from_moon": 4,
        "retrograde": false,
        "summary": "Transit Saturn activates the 7th house axis from Lagna."
      }
    ]
  }
}
```

### Indexing Conventions

- `rashi_index`: `0` = Aries (Mesha) through `11` = Pisces (Meena).
- `house`: Whole-sign house `1` through `12` counted from `lagna.rashi_index`.
- `pada`: Nakshatra quarter `1` through `4`.
- `longitude`: Sidereal ecliptic longitude in decimal degrees `[0, 360)`.
- `speed_deg_per_day`: Negative values indicate retrograde motion (`retrograde: true`).

---

## Error Responses

Return a JSON payload with an HTTP 4xx or 5xx status code:

```json
{
  "error": "Invalid timezone identifier",
  "detail": "Unknown time zone: Mars/Olympus"
}
```

---

## Swiss Ephemeris (`pyswisseph`) Ayanamsa Mapping

| `ayanamsa` ID | `pyswisseph` Constant |
| --- | --- |
| `lahiri` | `swe.SIDM_LAHIRI` |
| `raman` | `swe.SIDM_RAMAN` |
| `krishnamurti` | `swe.SIDM_KRISHNAMURTI` |
| `fagan_bradley` | `swe.SIDM_FAGAN_BRADLEY` |
| `yukteshwar` | `swe.SIDM_YUKTESHWAR` |

---

## Place Search Endpoint (`GET /v1/places/search`)

Searches the Open-Meteo Geocoding API and returns validated matches containing geographic coordinates, elevation (meters), and IANA timezone.

```
GET {LOCAL_EPHEMERIS_URL}/v1/places/search?q=<place>&count=<1..10>
```

| Query Param | Type | Required | Constraints |
| --- | --- | --- | --- |
| `q` | `string` | Yes | 2–120 characters |
| `count` | `integer` | No | 1–10 (default `6`) |

### Response Body (`200 OK`)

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

When `EPHEMERIS_MODE=mock`, JyotishStudio queries the Open-Meteo Geocoding API directly (`https://geocoding-api.open-meteo.com/v1/search`) and normalizes its output to this exact schema. When `EPHEMERIS_MODE=remote`, JyotishStudio proxies requests to `{LOCAL_EPHEMERIS_URL}/v1/places/search`.

---

## Environment Variables for JyotishStudio

```bash
EPHEMERIS_MODE=remote
LOCAL_EPHEMERIS_URL=http://localhost:8000
LOCAL_EPHEMERIS_TIMEOUT_MS=8000
GEMINI_API_KEY=your_gemini_api_key
PROMPT_VERSION=v1.0
READING_CACHE_TTL_SECONDS=86400
```

When running without the local Python server, set `EPHEMERIS_MODE=mock` to use deterministic fixture data.
