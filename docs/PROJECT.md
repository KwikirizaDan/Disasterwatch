# PROJECT.md

**Working name:** Action For Disaster (AFD)
**Domain idea:** actionfordisaster.org (availability not verified; check before committing)
**Status:** MVP implementation in progress; global coverage is the target and Uganda/East Africa are the first rollout region
**Owner:** Dan (Binary Labs Solutions)

## 1. One-line summary

A real-time, verified disaster picture for communities worldwide: a Mapbox-based dashboard and disaster pages, fed by satellite, weather and citizen reports, with alerts that reach people by app, SMS, WhatsApp and USSD.

The platform is designed for global coverage. Uganda and East Africa are the first rollout region, where local data, languages, and delivery channels will be validated before expansion.

## 2. Problem

- Disaster reports arrive late, from scattered channels (calls, WhatsApp groups, radio), and are rarely verified.
- Responders cannot see one shared picture of where a disaster is, how big it is and who is affected.
- Most affected people do not have smartphones or data, so app-only warning systems miss them.

## 3. Goals

1. Show verified disasters on one live map with history (time dial) and a blast radius.
2. Accept reports from any channel (web, SMS, WhatsApp, USSD) and turn them into structured events.
3. Send approved alerts to the right people by location, hazard, severity and language.
4. Give NGOs, districts, telcos and insurers a dashboard and API they will pay for.

## 4. Non-goals (MVP)

- No automatic alert sending by AI. A human always approves.
- No AI-generated casualty or displacement figures. Staff enter and verify them.
- No native mobile apps in v1 (PWA first).
- No hybrid offline sync. This is a fully online product.
- No self-hosted servers. Managed cloud only.

## 5. Users

| User | Main job |
|---|---|
| Public visitor | See what is happening near me, report an incident |
| Subscriber | Get alerts for my places in my language and channel |
| Field reporter | Send verified reports and photos from the field |
| Verifier or editor | Review reports, confirm disasters, enter figures, publish updates |
| Organization user | Monitor regions, export reports, use the API |
| Admin | Manage users, sources, thresholds, billing |

## 6. Scope by phase

**MVP (weeks 1 to 10)**
- Public dashboard: full-screen Mapbox map, radar-ping events, three bottom cards (stats and trend, time dial, disaster cover).
- Disaster details page: map with blast radius, image side panel, stat buttons.
- Report API and web report form, staff review queue.
- Feeds: NASA FIRMS, EONET, GDACS, USGS, Open-Meteo, ReliefWeb.
- Auth, roles, audit log. Subscriptions with SMS alerts through EgoSMS.

**v1 (weeks 11 to 20)**
- GloFAS and CHIRPS risk scoring, WorldPop exposure estimates, OSM facilities.
- Neo4j graph (corroboration, cascades, facility reachability).
- AI extraction, translation, photo moderation, sitrep drafts.
- WhatsApp and USSD channels, Flutterwave subscriptions, organization API keys.

**v2**
- Sentinel imagery flood mapping, React Native app with push, insurer data license, staff graph Q&A.

## 7. Key decisions (summary)

| Area | Decision |
|---|---|
| Frontend | Next.js (App Router, TypeScript), Tailwind, TanStack Query, Mapbox GL JS v3 |
| Backend | FastAPI (Python), SQLAlchemy 2, Alembic, Pydantic v2 |
| Database | PostgreSQL with PostGIS and pgvector (source of truth) |
| Graph | Neo4j AuraDB for relationships and trust scoring |
| Jobs and realtime | ARQ and Redis, WebSockets with Redis pub/sub |
| Media | Cloudflare R2 with CDN |
| Hosting | Vercel (web), Railway (API, worker, Postgres, Redis), Neo4j AuraDB, Cloudflare |
| Auth | FastAPI-managed JWT with rotating refresh cookies, phone OTP for public users, email and TOTP for staff |
| AI | Claude API for extraction and drafting, hosted embeddings, human approval gates |
| Mobile | PWA first, React Native later |
| Payments | Flutterwave (MTN MoMo, Airtel Money), prices in UGX |

Detail lives in ARCHITECTURE.md, DATABASE.md, AUTH.md, HOSTING.md and MAINTENANCE.md.

## 8. Relationship to the existing disaster project

The existing `disastermap-api` implementation is the backend included in this repository under `backend/`. Keep one API and one PostgreSQL source of truth as features evolve. The product contract in SPECS.md describes the global target; document any current implementation gaps and migrate them through the existing FastAPI codebase.

## 9. Success metrics

- Median time from report to verified status: under 30 minutes in pilot districts.
- Alert approval to SMS delivery: under 5 minutes for 95 percent of alerts.
- Duplicate report merge accuracy above 90 percent on a hand-labeled sample.
- Pilot districts: at least 2, with at least 1 signed partner.
- Public map load under 3 seconds on a mid-range Android phone over 3G.

## 10. Risks

| Risk | Mitigation |
|---|---|
| False or malicious reports | Confidence scoring, corroboration, human review, rate limits |
| Bad alert causes panic | Human approval, templates, audit log, correction flow |
| Feed or API changes | Raw payload storage, per-source adapters, failure isolation |
| SMS costs spike | Daily budget cap, throttling, deduplication |
| Data protection breach | Encrypt phone numbers, coarse locations, minimal retention |
| Solo-founder capacity | Narrow MVP, managed services, strict scope |

## 11. Document index

- BUSINESS_PROPOSAL.md: market, customers, pricing, funding
- SPECS.md: requirements, endpoints, realtime, AI tasks
- ARCHITECTURE.md: system design and data flow
- DATABASE.md: PostgreSQL and Neo4j schemas
- AUTH.md: identity, roles, security
- HOSTING.md: environments, CI/CD, cost
- MAINTENANCE.md: monitoring, backups, runbooks
- DESIGN.md: visual system
- UI_SPEC.md: screens, components, behavior
- AGENTS.md: rules for AI coding agents

## 12. Open questions

1. Is the domain actionfordisaster.org available?
2. Which pilot districts and local partner come first?
3. Is the existing project the base codebase or a reference?
4. Legal review of applicable privacy and data-protection obligations in each launch jurisdiction, starting with Uganda.
