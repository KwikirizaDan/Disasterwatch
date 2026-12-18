# ARCHITECTURE.md

## 1. Principles

1. **Event-centric.** Every source becomes a normalized event. Disasters are built from events.
2. **One source of truth.** PostgreSQL with PostGIS holds all facts. Neo4j holds relationships copied from it. Neo4j can be rebuilt from Postgres at any time.
3. **Humans own the final say** on verification, casualty figures and alert sending.
4. **Managed cloud only.** No servers to patch.
5. **Degrade, do not fail.** If a feed, AI or provider is down, the rest keeps working.
6. **Low-bandwidth first.** Small payloads, caching, SMS and USSD.

## 2. System diagram

```
Sources                    Ingestion                 Core
--------                   ---------                 ----
NASA, USGS, GDACS  --->  ARQ cron jobs  --->  Normalize -> Match -> Enrich -> Snapshot
Open-Meteo, GloFAS                                      |         |         |
CHIRPS, ReliefWeb                                       v         v         v
Web form, SMS,    --->  FastAPI /v1/reports  --->  PostgreSQL + PostGIS + pgvector
WhatsApp, USSD                                          |
                                                        +--> Neo4j AuraDB (graph sync job)
                                                        +--> Redis (queues, pub/sub, cache)
                                                        +--> Cloudflare R2 (media)

Serving
-------
FastAPI REST + WebSocket  <--->  Next.js on Vercel  (Mapbox GL JS)
          |
          +--> Alert service -> EgoSMS / Africa's Talking / Green API
          +--> AI service -> Claude API, embeddings API
```

## 3. Components

| Component | Tech | Role |
|---|---|---|
| Web app | Next.js, TypeScript, Tailwind, TanStack Query | Dashboard, disaster pages, report form, staff console |
| API | FastAPI | REST, WebSocket, auth, business rules |
| Worker | ARQ | Ingestion, enrichment, AI jobs, alert fan-out, graph sync |
| Database | PostgreSQL, PostGIS, pgvector | Source of truth |
| Graph | Neo4j AuraDB | Corroboration, cascades, reachability, graph Q&A |
| Cache and bus | Redis | Queues, pub/sub, rate limits, short caches |
| Media | Cloudflare R2 and CDN | Images, report attachments |
| Edge | Cloudflare | DNS, WAF, Turnstile, rate limiting |
| Observability | Sentry, uptime monitor, structured logs | See MAINTENANCE.md |

## 4. Core pipeline

```python
async def process_event(raw, source):
    store_raw(raw, source)                    # replayable
    for e in normalize(raw, source):          # one shape for all sources
        d = find_open_disaster(e) or create_disaster(e, status="unverified")
        attach(e, d)
        enrich(d)                             # blast radius, districts, exposure, facilities
        snap = save_snapshot(d)               # feeds the time dial
        publish("snapshot.new", d.id, snap)   # WebSocket via Redis
        if needs_alert(d):
            create_draft_alert(d)             # approver must send
```

Properties:
- **Idempotent:** unique key on `(source, source_event_id)`. Re-running a feed never duplicates.
- **Isolated:** each source has its own adapter, schedule and failure counter.
- **Replayable:** raw payloads in R2 let you reprocess after fixing a parser.

## 5. Report flow

1. `POST /v1/reports` saves a row as `pending`, returns tracking code, queues a job.
2. Worker runs AI extraction (hazard, place, counts, language, confidence).
3. Geocode against `admin_areas` and gazetteer, with fuzzy matching.
4. Photos: moderation and hazard check.
5. Duplicate search: PostGIS distance and time window, plus embedding similarity.
6. Link to a disaster or create an unverified one.
7. Confidence from source, corroboration (Neo4j) and photo match.
8. Under threshold goes to the review queue. Verifier decides.
9. Publish event over WebSocket.

## 6. Blast radius and exposure

- Point hazards: `ST_Buffer(center::geography, radius_m)` with radius by hazard and severity.
- Area hazards (floods, burn scars): polygons from satellite or staff drawing.
- Affected areas: `ST_Intersects` with `admin_areas`.
- Exposure estimate: sum WorldPop cells inside the polygon. Always labeled Estimated.
- Facilities in zone: OSM facilities table.
- Each snapshot stores geometry and severity so the dial can replay it.

## 7. Time dial data model

- Global client state: `selectedTime` (ISO). Stored in URL query `?t=`.
- `GET /snapshot?at=T` returns the latest snapshot at or before T.
- `GET /figures?at=T` returns the latest figures at or before T.
- Client prefetches the neighbors of the current step and keeps a small cache.
- `Live` button resets to now and resumes WebSocket updates.

## 8. Real-time design

- API instances subscribe to Redis channels and forward to connected sockets.
- No sticky sessions needed.
- Messages carry an increasing `id` per channel. Clients resume from the last id.
- Server limits: max subscriptions per socket, max message size, backpressure drop for slow clients (they resync by REST).
- SSE and polling fallbacks use the same REST endpoints.

## 9. Graph sync (Neo4j)

- A worker job mirrors changes: after commit, enqueue `sync_graph(entity, id)`.
- Uses `MERGE` so it is idempotent.
- Nightly reconcile job compares counts and rebuilds drifted subgraphs.
- Nothing user-facing depends on Neo4j being up. Trust scoring falls back to rule-based counts from Postgres.

## 10. Alerting service

1. Draft created by risk rule, verifier, or AI suggestion.
2. Approver reviews text, language versions, target area and estimated recipients.
3. Approve queues fan-out job.
4. Subscribers matched by `ST_DWithin` or area, hazard, minimum severity.
5. Deliver per channel in priority: WebSocket, push, SMS or WhatsApp, USSD pull.
6. Unique key `(alert_id, subscriber_id, channel)` prevents duplicates.
7. Daily SMS budget cap and per-user throttle. Quiet hours skipped for non-critical.
8. Provider failover: EgoSMS primary, Africa's Talking secondary.

## 11. AI service boundaries

- One module wraps all model calls: schema validation, retries, cost logging, prompt versioning, kill switch.
- Inputs from users go in as data fields, never concatenated as instructions.
- Outputs validated with Pydantic. Invalid output goes to manual review.
- Graph Q&A uses a read-only Neo4j user, query timeout and row limit.
- Feature flag per AI task so it can be turned off without a deploy.

## 12. Caching

- Tiles: Mapbox handles. Own raster layers (GIBS) cached by CDN.
- API: short TTL (10 to 60 s) on list endpoints through Cloudflare or Redis.
- Forecast results cached per area and hour.
- ETag on snapshot responses.

## 13. Decisions and reasons

| Decision | Reason |
|---|---|
| FastAPI over Next.js route handlers | Long-lived WebSockets, heavy data and AI libraries, background jobs |
| Postgres is source of truth, Neo4j derived | Geometry and time series belong in PostGIS. Graph is rebuildable |
| WebSockets on Railway, not Vercel | Serverless functions cannot hold long connections |
| Redis pub/sub | Lets more than one API instance share events |
| R2 for media | S3-compatible, CDN friendly, low egress cost (confirm current pricing) |
| PWA first | Fastest path to phones. React Native later if push or offline needs justify it |
| Human approval gates | Safety and trust. AI cannot send alerts |
| Fully online | Matches the no-hybrid-sync rule. Offline reach comes from SMS and USSD |
