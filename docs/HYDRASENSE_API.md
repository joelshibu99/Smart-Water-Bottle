# AISAT HydraSense | Backend handoff for Educkshetra FastAPI

Proposed mobile and device contract. The shared platform uses `/{college-slug}/{project-slug}/api/v1`. HydraSense belongs to AISAT College (`aisat`). The project slug is `hydrasense`.

| Setting | Proposed value |
|---|---|
| Base domain | `https://project26.educkshetra.com` |
| College / project | `aisat` / `hydrasense` |
| Project API | `https://project26.educkshetra.com/aisat/hydrasense/api/v1` |
| Project Swagger | `https://project26.educkshetra.com/aisat/hydrasense/docs` |
| Platform Swagger | `/platform/docs` |
| Health check | `GET /health` |
| Local API | `http://localhost:8000/aisat/hydrasense/api/v1` |

## What to build first

The React Native client implements the five app calls below. It currently runs in demo mode; the URLs are deployment targets, not confirmation that a service is live. The client has been tested with mocked responses, not a deployed backend or a physical bottle.

1. **First integration:** register the project, provision a test user, and implement login, dashboard, settings and manual intake. Use the new-account response below before a bottle is assigned. These four routes unblock testing Today, Insights and Settings.
2. **Device integration:** provision a test bottle, ingest telemetry and implement commands. Agree with the firmware team on command delivery, acknowledgements, expiry and heartbeat interval. A successful HTTP request alone must not change reported hardware state.
3. **Weather and ML:** resolve the saved city, cache hourly weather and add forecasts when a suitable model is available. Keep the dashboard usable if any of those services are unavailable. The four optional read endpoints are not prerequisites for the app.
4. **Return to the mobile team:** provide the staging origin, Swagger URL, test account access through a secure channel, and a list of enabled integrations. Flag any schema changes before rollout. Do not include credentials in this document.

**Scope:** reminders are saved preferences only. Push delivery, self-registration, background streaming and automatic session renewal are not part of this mobile contract.

## Platform registration and isolation

1. Register both slugs in `app/platform/registry.py` and seed the matching college and project in PostgreSQL. Resolve only known pairs from the registry and database; never import code from URL parameters.
2. Add the isolated project module under `app/projects/aisat/hydrasense/`. Mount the sub-app at `/aisat/hydrasense` in `app/main.py`, its router at `/api/v1`, and Swagger at `/docs` relative to the mount. Do not change the karate academy module.
3. Add SQLAlchemy models and Alembic migrations. Scope every project row and query by `project_id`, including device events, history and queued commands. Validate the signed JWT's `projectId` against the resolved project before any user operation. Device identity must belong to that same project. Test wrong-tenant tokens, unknown slugs and cross-project device IDs with Pytest.
4. Return only real readings on production routes. Label simulations **SIMULATED**, persist `isSimulated=true` and exclude simulated records from live aggregates and training. The app's demo stays local.
5. Publish the contract under `docs/hydrasense/` and `fastapi-backend/docs/` in the backend workspace. Verify the registered routes in project Swagger before enabling the client.

## Mobile configuration

In `src/config.ts`, set `API_ORIGIN` to the origin only, confirm `COLLEGE_SLUG` and `PROJECT_SLUG`, then set `API_ENABLED = true` and rebuild. The client appends the versioned prefix once. While disabled, sign-in sends no credentials. Use the demo for offline testing. Never use another project's accounts or tokens.

## Build order and routing

The first five routes are called directly by the app. Dashboard includes the smaller reads so switching tabs needs no additional requests. Implement those reads using the same service functions, not HTTP calls back to the server. The ESP32 uses separate device credentials.

| Method | Full route | Caller | Body or query | Success |
|---|---|---|---|---|
| POST | `/aisat/hydrasense/api/v1/auth/login` | App, public | JSON email and password | 200 session |
| GET | `/aisat/hydrasense/api/v1/dashboard` | App | None | 200 dashboard |
| PATCH | `/aisat/hydrasense/api/v1/settings` | App | Partial settings | 200 updated dashboard |
| POST | `/aisat/hydrasense/api/v1/hydration/intake` | App | Manual addition | 200 updated dashboard |
| POST | `/aisat/hydrasense/api/v1/bottle/commands` | App | One action | 202 dashboard with last confirmed device state |
| POST | `/aisat/hydrasense/api/v1/sensors/data` | Device | Telemetry event | 200 receipt |
| GET | `/aisat/hydrasense/api/v1/weather/current` | Optional user read | None | 200 weather or null |
| GET | `/aisat/hydrasense/api/v1/hydration/prediction` | Optional user read | None | 200 prediction or null |
| GET | `/aisat/hydrasense/api/v1/hydration/insights` | Optional user read | None | 200 insight and streaks |
| GET | `/aisat/hydrasense/api/v1/hydration/history` | Optional user read | `days=7` (1–90) | 200 daily records array |

All payloads are direct JSON objects/arrays, no `data` envelope. Use camelCase aliases in FastAPI, except the session field `access_token`. Require `Authorization: Bearer <access_token>` on user routes except login. Validate issuer, expiry and HydraSense audience/scope. Derive user and assigned bottle from credentials, never a client-supplied owner ID. Assume one backend-provisioned bottle per account. The app can pair and unpair a bottle with its ID and pairing key (`GET /devices`, `POST /devices/pair`, `POST /devices/{id}/unpair`).

## Login and lifecycle

Login request fields: `email` (trimmed string) and `password` (string, client minimum six characters). Return `{ "access_token": "<issued token>", "user": { "id": "string", "name": "string" } }`. Reuse shared authentication behind this route. Keep secrets out of logs. The app holds the session in memory only. Sign-out clears local state; enforce short expiry server-side. No refresh or revocation endpoint is assumed.

The app requests the dashboard after login, on foreground, on manual refresh and every 60 seconds while active. Timeout: 10 seconds. Failed reads show retry or mark the previous snapshot stale. No automatic write retries. A 401 ends the session.

## Dashboard response and example fixture

```json
{
  "profile": {
    "name": "Demo",
    "age": 25,
    "heightCm": 170,
    "weightKg": 70,
    "activityLevel": "moderate",
    "weatherCity": "Pune, Maharashtra, India",
    "plannedActivityMin": 30
  },
  "targetMl": 2500,
  "intakeMl": 1250,
  "reminders": true,
  "smartTiming": true,
  "streak": 2,
  "bestStreak": 9,
  "history": [
    {"date": "2026-12-26", "intakeMl": 2550, "targetMl": 2500},
    {"date": "2026-12-27", "intakeMl": 2600, "targetMl": 2500}
  ],
  "weather": {
    "city": "Pune",
    "tempC": 28.4,
    "humidityPct": 68,
    "observedAt": "2026-12-28T14:00:00+05:30"
  },
  "prediction": {
    "predictedMl": 2100,
    "generatedAt": "2026-12-28T14:05:00+05:30"
  },
  "insight": "Your forecast is below today's goal.",
  "bottle": {
    "online": true,
    "batteryPct": 84,
    "oledOn": true,
    "uvActive": false,
    "firmware": "1.0"
  }
}
```

All top-level keys required. Return null for unavailable profile, weather, prediction, insight or bottle, never placeholder readings. Use zero for no intake/streak, a positive goal and [] for empty history. Numbers are finite; amounts are whole mL, percentages 0–100. Timestamps include UTC offset. History contains up to seven completed local dates oldest first, one entry per day with that day's goal. Streaks count consecutive goal days; a pending current day does not break yesterday's streak. Roll totals over at local midnight using the account timezone (default Asia/Kolkata until configured).

### New-account response

Example for a user with a configured 2,500 mL goal and no readings. This is a fixture, not a prescribed default. Send this same shape after successful writes, including the updated fields. Missing keys or a wrapped response will fail client validation.

```json
{
  "profile": null,
  "targetMl": 2500,
  "intakeMl": 0,
  "reminders": false,
  "smartTiming": false,
  "streak": 0,
  "bestStreak": 0,
  "history": [],
  "weather": null,
  "prediction": null,
  "insight": null,
  "bottle": null
}
```

## User writes

- **Settings:** accept one or more of `targetMl` (positive integer), `reminders` and `smartTiming` (booleans), and `profile` (full replacement object). Preserve omitted top-level fields. Examples: `{"targetMl":2500}`, `{"smartTiming":false}`. Save profile and goal atomically. Validate name 1–60 characters, integer age 13–100, height 100–230 cm, weight 30–300 kg, activityLevel low/moderate/high. Optional weatherCity (max 60; empty clears) and plannedActivityMin (integer 0–1440, omitted clears). Minutes describe the usual daily plan. Do not infer minutes from the activity category. These settings store preferences, not push registration.
- **Manual intake:** `{"amountMl":250}`. Positive integer increment, not cumulative. Record once at server time. Today's total includes device and manual drinks. Never use this endpoint to replay device telemetry. A timeout may hide a successful write; refresh before resubmitting.
- **Commands:** `{"action":"find"}`, `{"action":"uv_start"}`, or `{"action":"uv_stop"}`. Queue only for the authenticated owner's online bottle. Acceptance is not execution. Do not report UV active until confirmed by hardware. Require a physical lid interlock, firmware shutdown on opening and cycle timeout. Reject unsafe starts and expired commands; never replay queued starts after reconnection. Device command delivery is a separate firmware transport, not implemented in the mobile app.

## Device ingestion

Authenticate with a provisioned device identity scoped to ingestion only. Example:

```json
{"eventId":"evt-001","recordedAt":"2026-12-28T14:01:00+05:30","intakeDeltaMl":150,"batteryPct":84,"oledOn":true,"uvActive":false,"firmware":"1.0"}
```

Use a unique (device, eventId) key. Insert and update totals transactionally with parameterized queries. Only confirmed drink deltas count; zero denotes a heartbeat, never subtract refills. Reject invalid units, negative deltas and impossible timestamps. Late events belong to the recorded local date and must not overwrite newer status. Derive online from recent heartbeats. Return `{"accepted":true,"duplicate":false}`; duplicates return duplicate true with no second increment.

## Weather, forecasts and history

- Weather read returns the dashboard weather object. Geocode the saved city server-side; reject ambiguous locations with 422. Use a public provider such as [Open-Meteo](https://open-meteo.com/en/docs) for hourly outdoor air temperature and relative humidity. Cache by location and hour. No phone GPS, vendor credentials or direct public API calls in the app. Never send profile, intake or account identifiers to a weather service.
- Prediction read returns the prediction object. Follow `HydraSense-ML/HydraSense_hourly.ipynb`: select the local forecast hour, use current temperature/humidity, their means from midnight through that hour, weight and planned minutes. Never include later observations. Return null for incomplete data, unavailable model or unsupported inputs. Forecast full-day consumption, not a drinking prescription. Do not deploy the synthetic demonstration as a validated model.
- Insights read returns `{"insight":null,"streak":2,"bestStreak":9}` or an insight string with those counts. History read returns the same row format as dashboard history. No provisional current day.
- If weather or inference fails, still serve the dashboard with unavailable sections null. Do not replace user goals with predictions.

## Errors and acceptance checks

Use `{"detail":"Safe explanation"}` or standard FastAPI validation details. 401 invalid session, 403 wrong project or device, 409 offline/unsafe command, 422 bad fields or location, 429 rate limited, 503 service unavailable. Do not echo credentials or sensitive request bodies. Disable shared caching of user responses.

Test the fixture above, a new account with null sections, an expired session, duplicate sensor event, failed command, weather outage and midnight rollover. Confirm every user write returns the full snapshot, not a bare success flag.

### First staging smoke test

- [ ] Sign in with a fresh AISAT HydraSense account. Fetch the dashboard with the returned bearer token and verify the empty state.
- [ ] PATCH settings with `{"targetMl":2000}`. Verify the response contains the new goal and unrelated fields are preserved.
- [ ] POST one manual intake of `{"amountMl":250}`. Verify the total changes from 0 to 250, not 500, after refreshing.
- [ ] Sign out and back in on the same local day. Confirm both values persist.
- [ ] Repeat the dashboard request with a different project's token. Verify rejection and no disclosure of user data.
