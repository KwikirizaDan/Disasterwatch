# SPECS.md

Functional and technical specification for AFD. Version 0.1.

## 1. Functional requirements

IDs are used in tests and tickets. P0 is MVP, P1 is v1, P2 is v2.

### Map and dashboard
- FR-01 (P0) Full-screen Mapbox map behind all UI. Default style Light, toggle to Satellite Streets.
- FR-02 (P0) Show verified events and disasters as radar-ping points colored by severity.
- FR-03 (P0) Three bottom cards: stats and trend, time dial, disaster cover.
- FR-04 (P0) Time dial sets one global `selectedTime`. Map, stats, charts and gallery re-query for that time.
- FR-05 (P0) Cover card opens the disaster details page.
- FR-06 (P1) Layer toggles: rainfall, risk, fires, facilities, population.

### Disaster details page
- FR-10 (P0) Map with blast radius, pings and time dial.
- FR-11 (P0) Side panel: cover image, gallery, latest updates.
- FR-12 (P0) Stat buttons: deaths, missing, injured, displaced, homeless, houses damaged, districts affected.
- FR-13 (P0) Each figure shows verification label, source, and "updated" time.
- FR-14 (P0) Tapping a stat opens a breakdown by district and a chart over time.
- FR-15 (P1) Generate situation report (AI draft, staff approves, export PDF).

### Reporting
- FR-20 (P0) `POST /v1/reports` from web with text, location, optional photos.
- FR-21 (P0) Tracking code and status page for each report.
- FR-22 (P1) SMS, WhatsApp and USSD report intake.
- FR-23 (P0) Staff review queue: link to disaster, create disaster, reject, mark duplicate.
- FR-24 (P1) AI extraction, geocoding, duplicate matching, photo moderation.

### Alerts and subscriptions
- FR-30 (P0) Subscribe by phone OTP with places, hazards, minimum severity, language, channels.
- FR-31 (P0) Alert drafts require staff approval before sending.
- FR-32 (P0) Delivery targets subscribers by location, hazard and severity. No duplicate delivery per channel.
- FR-33 (P1) WhatsApp and USSD status lookup.
- FR-34 (P1) Daily SMS budget cap and per-user throttle.

### Staff and admin
- FR-40 (P0) Roles and district scoping (see AUTH.md).
- FR-41 (P0) Audit log for every change to figures, status, alerts and permissions.
- FR-42 (P1) Organization API keys, webhooks, usage limits.
- FR-43 (P1) Source and threshold management.

### Risk and prediction
- FR-50 (P1) Risk watch per area from forecast rain, river forecast and recent rainfall.
- FR-51 (P1) Risk watch creates draft alerts, never sends them.

## 2. Non-functional requirements

- Performance: map interactive under 3 s on mid-range Android over 3G. API p95 under 400 ms for reads.
- Availability: 99.5 percent monthly for public read APIs.
- Security: see AUTH.md. HTTPS only, encrypted phone numbers, rate limits, audit log.
- Accessibility: WCAG 2.2 AA target, keyboard operable time dial, reduced motion respected.
- Localization: English first, Luganda and Swahili strings externalized from day one.
- Data protection: coarse locations by default, consent record, deletion on request.
- Low bandwidth: compressed images, lazy gallery, vector tiles cached, polling fallback.

## 3. API conventions

- Base path `/v1`. JSON. UTC ISO 8601 timestamps. Coordinates `[lng, lat]`.
- Pagination: `limit` and `cursor`.
- Errors: `{ "error": { "code": "string", "message": "string", "details": {} } }`
- Idempotency: `Idempotency-Key` header on POST for reports and alerts.
- Versioning: breaking changes go to `/v2`. Deprecations announced 6 months ahead.
- Rate limits: public 60 per minute per IP, reports 5 per hour per phone and 10 per hour per IP, API keys by plan.

## 4. Endpoints

### Public
| Method | Path | Purpose |
|---|---|---|
| GET | /v1/disasters | List, filter by status, hazard, bbox |
| GET | /v1/disasters/{slug} | Details |
| GET | /v1/disasters/{slug}/snapshot?at= | State at time T (geometry, severity, stats) |
| GET | /v1/disasters/{slug}/timeline | Key events for dial ticks |
| GET | /v1/disasters/{slug}/figures?at= | Figures at time T with labels |
| GET | /v1/disasters/{slug}/media | Approved images |
| GET | /v1/events?bbox=&since= | Verified events for the map |
| GET | /v1/risk?area_id= | Current risk watch |
| POST | /v1/reports | Submit a report |
| GET | /v1/reports/{tracking_code} | Report status |
| POST | /v1/auth/otp/request | Send OTP |
| POST | /v1/auth/otp/verify | Verify OTP, start session |
| POST | /v1/subscriptions | Create subscription |
| PATCH | /v1/subscriptions/{id} | Edit |
| DELETE | /v1/subscriptions/{id} | Unsubscribe and delete |

### Staff (role required)
| Method | Path | Role |
|---|---|---|
| POST | /v1/auth/login, /refresh, /logout | all staff |
| GET | /v1/staff/reports?status=needs_review | verifier |
| POST | /v1/staff/reports/{id}/link, /reject, /duplicate | verifier |
| POST | /v1/staff/disasters | verifier |
| PATCH | /v1/staff/disasters/{id} | verifier, editor |
| POST | /v1/staff/disasters/{id}/figures | verifier |
| POST | /v1/staff/disasters/{id}/media | editor |
| POST | /v1/staff/media/{id}/approve | editor |
| POST | /v1/staff/alerts | verifier (create draft) |
| POST | /v1/staff/alerts/{id}/approve | alert_approver |
| POST | /v1/staff/disasters/{id}/sitrep | editor (AI draft) |
| POST | /v1/staff/ask | verifier (graph Q&A, read-only) |

### Admin
Users, organizations, API keys, sources, thresholds under `/v1/admin/*`.

## 5. Report request and response

```json
POST /v1/reports
{
  "hazard": "flood",
  "text": "Water has entered homes near the trading center",
  "location": { "lng": 30.25, "lat": 0.71 },
  "location_text": "Bundibugyo town",
  "lang": "en",
  "contact_phone": "+256700000000",
  "media_ids": []
}
```
Response `201`:
```json
{ "id": "uuid", "tracking_code": "AFD-7Q4K2M", "status": "pending" }
```

## 6. WebSocket protocol

Endpoint `wss://api.<domain>/v1/ws?token=<short-lived JWT>`.

Client messages:
- `{ "type": "subscribe", "channel": "disaster:{id}" }`
- `{ "type": "unsubscribe", "channel": "..." }`
- `{ "type": "resume", "since": "ISO time or last message id" }`
- `{ "type": "ping" }`

Channels: `global:critical`, `region:{area_id}`, `disaster:{id}`, `user:{id}` (alerts for me).

Server messages (small diffs, each has `id` and `ts`):
- `event.created`, `event.updated`
- `snapshot.new`
- `figures.updated`
- `alert.published`
- `media.added`
- `pong`

Rules: auth on connect and on every subscribe, heartbeat every 30 s, client reconnects with backoff, then calls `resume` or the REST catch-up endpoint. Fallback to polling every 30 to 60 s.

## 7. Ingestion sources

Cadences are starting values. Confirm each provider's update schedule, terms and rate limits.

| Source | Data | Cadence |
|---|---|---|
| NASA FIRMS | Active fires | 30 min |
| NASA EONET | Natural events | 30 min |
| NASA GIBS | Imagery tiles | On demand |
| GDACS | Global alerts | 30 min |
| USGS | Earthquakes | 5 min |
| Open-Meteo | Forecast rain, wind | Hourly per monitored area |
| GloFAS | River flood forecast | Daily |
| CHIRPS and GPM IMERG | Rainfall history and estimates | Daily |
| ReliefWeb | Humanitarian reports | Hourly |
| Sentinel-1 and 2 | Flood extent, damage imagery | On demand for active disasters (P2) |
| OSM Overpass | Facilities, roads | Weekly cache |
| WorldPop | Population grid | Loaded once, refresh yearly |
| OpenAQ | Air quality | Hourly (optional) |

Every source has an adapter that returns normalized events and stores the raw payload first.

## 8. Event matching rules

1. Normalize to `type, geometry, severity, observed_at, source, confidence`.
2. Find an open disaster of the same hazard within a distance and time window (starting values: flood 15 km and 72 h, fire 5 km and 48 h, earthquake 50 km and 24 h).
3. Attach if found, else create with status `unverified`.
4. Public pages show only `active` or later statuses.

## 9. Confidence scoring (starting model)

- Satellite or authoritative source: base 0.8.
- Field reporter verified: base 0.7.
- Anonymous report: base 0.3.
- Add 0.1 per independent corroborating report within window (cap 0.3).
- Photo with matching location metadata: add 0.1.
- Under 0.6 goes to review queue. Staff can always override.

## 10. Risk watch (starting rules, calibrate with local data)

Flood watch when all are true: forecast 24 h rainfall above area threshold, recent 7-day rainfall above the area's high percentile, and river forecast above threshold. Output is a draft alert and a map layer, never an automatic send.

## 11. AI tasks

| Task | Input | Output | Model tier | Human gate |
|---|---|---|---|---|
| Report extraction | Raw text | JSON: hazard, place, severity hint, counts, language, confidence | Fast (Claude Haiku class) | Review if confidence under 0.6 |
| Place matching | Place string, gazetteer candidates | Chosen area and coordinates | Fast | Review on ambiguity |
| Translation | Alert or update | English, Luganda, Swahili | Mid (Claude Sonnet class) | Approver reads before send |
| Duplicate detection | Embeddings plus rules | Candidate matches | Embeddings API | Staff confirm merges |
| Photo moderation | Image | Flags: graphic, hazard, location mismatch | Vision-capable model | Editor approves publish |
| Sitrep draft | Disaster data | Markdown report | Mid | Editor approves |
| Graph Q&A | Question | Read-only Cypher and answer | Mid | Staff only, read-only DB user |

Rules:
- Report text is untrusted. It is passed as data, never as instructions. Output is validated against a schema.
- AI output only fills suggestion fields.
- Store every call in `ai_runs` (task, model, prompt hash, output, who accepted).
- Retry once on invalid JSON, then route to manual review.
- Use current model names from the Anthropic docs when configuring.

## 12. MVP acceptance criteria

1. A visitor sees the dashboard with live pings and the three cards.
2. Turning the dial changes map overlay, stats and date label together.
3. Submitting a report returns a tracking code and appears in the staff queue.
4. A verifier links the report to a new disaster and publishes it. It appears on the map within 5 seconds via WebSocket.
5. An approver sends an alert and a subscriber in the area receives an SMS once.
6. Every figure change appears in the audit log.
7. Public pages work on a mid-range Android phone over 3G.
