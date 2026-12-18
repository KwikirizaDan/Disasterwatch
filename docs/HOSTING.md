# HOSTING.md

## 1. Decisions

Managed cloud only. No VPS, no self-hosted databases.

| Layer | Provider | Notes |
|---|---|---|
| Web (Next.js) | Vercel | Preview deploy per pull request |
| API, worker, scheduler | Railway | FastAPI service, ARQ worker service |
| PostgreSQL with PostGIS | Railway | Use a PostGIS template or image, add pgvector. Confirm extension support before building |
| Redis | Railway | Queues, pub/sub, rate limits |
| Graph | Neo4j AuraDB | Start on the smallest suitable tier, check graph size limits |
| Media and backups | Cloudflare R2 | Private bucket, signed URLs, public CDN for approved images |
| DNS, WAF, CDN, Turnstile | Cloudflare | |
| Maps | Mapbox | One public token (URL restricted) for web |
| Errors | Sentry | Web and API |
| Uptime and logs | Better Stack or similar | Check free tier limits |
| CI/CD | GitHub Actions | |
| SMS | EgoSMS (primary), Africa's Talking (secondary) | |
| WhatsApp | Green API | Review terms and number risk, plan for the official WhatsApp Business API at scale |
| Payments | Flutterwave | MTN MoMo and Airtel Money |

Region: choose a supported deployment region close to the primary users and data sources, while meeting local data-residency rules. The pilot should choose a region with good connectivity to Uganda. Recheck provider region availability before deployment.

## 2. Environments

| Env | Purpose | Data |
|---|---|---|
| local | Development with Docker Compose (Postgres with PostGIS, Redis) | Seed data |
| staging | Pre-release testing, partner demos | Synthetic and sample data, sandbox SMS |
| production | Live | Real |

Rules:
- Separate Railway projects, Neo4j instances and R2 buckets for staging and production.
- Staging never sends real SMS. It uses provider sandbox or a log-only sender.
- Separate Mapbox tokens per environment with URL restrictions.

## 3. Domains

- `actionfordisaster.org` (if available) for the web app.
- `api.actionfordisaster.org` for the API and WebSocket.
- `media.actionfordisaster.org` for the CDN.
- `staging.` prefixes for staging.
- Register a short fallback domain and a `.ug` option if budget allows.

## 4. Repository layout

```
afd/
  apps/
    web/        Next.js app
    api/        FastAPI app, workers, migrations
  packages/
    shared/     Shared types and API client (generated from OpenAPI)
  infra/        Docker Compose, scripts, runbooks
  docs/         These md files
  .github/workflows/
```

## 5. CI/CD

Pull request:
1. Lint and type check (ESLint, TypeScript, Ruff, mypy).
2. Unit tests (Vitest, pytest) with a Postgres and Redis service container.
3. Build web and API.
4. Vercel preview deployment.

Merge to `main`:
1. Run migrations on staging (`alembic upgrade head`).
2. Deploy API and worker to staging, web to staging.
3. Run smoke tests (health, one report flow, WebSocket connect).

Release (git tag):
1. Manual approval.
2. Database backup before migration.
3. Migrate production, deploy API and worker, then web.
4. Smoke tests. Roll back by redeploying the previous version if they fail.

Migration rules: backward compatible (add columns, backfill, then switch code, then drop later). Never edit an applied migration.

## 5b. Environment variables (names only)

`DATABASE_URL`, `REDIS_URL`, `NEO4J_URI`, `NEO4J_USER`, `NEO4J_PASSWORD`, `JWT_SECRET`, `PHONE_ENC_KEY`, `PHONE_HMAC_KEY`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY`, `R2_SECRET_KEY`, `R2_BUCKET`, `MAPBOX_PUBLIC_TOKEN`, `NASA_API_KEY`, `EGOSMS_USER`, `EGOSMS_PASSWORD`, `AT_API_KEY`, `GREEN_API_ID`, `GREEN_API_TOKEN`, `ANTHROPIC_API_KEY`, `EMBEDDINGS_API_KEY`, `FLUTTERWAVE_SECRET`, `TURNSTILE_SECRET`, `SENTRY_DSN`, `SMS_DAILY_BUDGET_UGX`.

Store only in Vercel and Railway settings. Provide `.env.example` without values.

## 6. Scaling plan

| Trigger | Action |
|---|---|
| API CPU or latency high | Add API instances (Redis pub/sub already supports it) |
| Worker queue backlog over 5 minutes | Add worker instances, split queues (ingest, ai, alerts) |
| Slow geo queries | Check indexes, add read replica, precompute |
| Neo4j near size limit | Move to larger tier or prune to relevant subgraphs |
| High SMS volume | Negotiate bundles, move critical channels to USSD pull |
| Map loads near Mapbox free limit | Cache, reduce initializations, review pricing |

Keep at least one API instance always on (WebSockets and alerts must not cold start).

## 7. Cost estimate (monthly, rough, verify current pricing)

| Item | Estimate (USD) |
|---|---|
| Vercel | 0 to 20 |
| Railway (API, worker, Postgres, Redis) | 25 to 80 |
| Neo4j AuraDB | 0 to 65 |
| Cloudflare R2 and CDN | 0 to 10 |
| Mapbox | 0 (within free map loads) to usage |
| Sentry and uptime | 0 to 30 |
| Claude API and embeddings | 10 to 50 |
| Domain | about 2 |
| **Infrastructure total** | **about 40 to 260** |
| SMS and messaging | Variable. Set a daily cap. Budget about USD 500 per month in pilot |

## 8. Provider risk and exit

- Data lives in standard Postgres and S3-compatible storage, so it can move to another host.
- Neo4j is rebuildable from Postgres.
- Two SMS providers behind one interface.
- Keep a documented procedure to restore on a fresh Railway project.
