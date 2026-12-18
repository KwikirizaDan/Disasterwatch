# Action For Disaster (AFD) — API

Production-oriented FastAPI backend for Action For Disaster (AFD), serving disaster information and alerts for communities worldwide. Designed and maintained by **Binary Labs Solutions**.

## Capabilities

- Public event map API with district, category, severity, status, and date filters
- District reference data, seven-day forecasts, and explainable risk scores
- ReliefWeb, WHO, FAO GIEWS, and Open-Meteo ingestion adapters
- SuperTokens email/password authentication and sessions, role-aware subscriptions, Flutterwave mobile-money payments, and renewal reminders
- Public SMS/API event confirmation and dispute capture without storing raw phone numbers
- Field-report intake and administrator moderation
- API-key access for NGO/government integrations with Redis rate limiting
- Durable ARQ fan-out to EgoSMS, Green API WhatsApp, and Telegram
- Redis-backed Africa's Talking USSD flow
- Optional DeepSeek summaries/classification and Neo4j AuraDB synchronization
- PostGIS geometry, pgvector embeddings, Alembic migrations, health probes, and OpenAPI docs

## Architecture

```text
FastAPI API ───────┬── SuperTokens core (users, sessions)
                  ├── PostgreSQL (host) + PostGIS + pgvector
ARQ worker ───────┤
                  ├── Redis (ARQ, USSD state, rate limits)
APScheduler ──────┤
                  └── External APIs (weather, alerts, AI, messaging, payments)
```

The scheduler runs as a **separate singleton process**. Keep `RUN_SCHEDULER_IN_API=false` when using Docker Compose or multiple Uvicorn workers to prevent duplicate ingestion.

## Docker images and services

The same `action-for-disaster-api:local` image runs migrations, the API, the ARQ worker, and the scheduler. PostgreSQL runs on the host (local install) and containers reach it through `host.docker.internal`; set `DATABASE_URL` and `SUPERTOKENS_DATABASE_URI` to your local credentials. A Docker database built from `Dockerfile.db` (PostGIS and pgvector) is still available with `--profile docker-db`.

| Service | Image | Purpose |
|---|---|---|
| `supertokens` | `supertokens/supertokens-postgresql:12.5.0` | Auth core: users and sessions, stored in the `supertokens` database |
| `db` (optional, `docker-db` profile) | `action-for-disaster-db:local` | PostgreSQL 16 with PostGIS and pgvector |
| `redis` | `redis:7-alpine` | ARQ queue, USSD state, and rate limits |
| `migrate`, `api`, `worker`, `scheduler` | `action-for-disaster-api:local` | Alembic migration and backend processes |
| `neo4j` (optional) | `neo4j:5-community` | Local graph development; enabled with the `graph` profile |

Prerequisites: Docker Desktop with Compose v2.

```powershell
Copy-Item .env.example .env
# Edit credentials or provider values when needed.
docker compose up --build
```

The `migrate` service applies Alembic migrations before the API, ARQ worker, and scheduler start. To run the optional Neo4j container, set `NEO4J_URI=bolt://neo4j:7687` and a matching password in `backend/.env`, set `NEO4J_AUTH` in the root `.env`, then run `docker compose --profile graph up --build` from the repository root.

Services:

| Service | Address |
|---|---|
| API | http://localhost:8000 |
| Swagger UI (development) | http://localhost:8000/docs |
| PostgreSQL (host) | localhost:5432 |
| SuperTokens core | http://localhost:3567 |
| Redis | localhost:6379 |
| Neo4j Browser (optional) | http://localhost:7474 |

Check readiness:

```powershell
curl.exe http://localhost:8000/health/ready
```

## Local Python 3.12 setup with uv

Install `uv` using the [official installation guide](https://docs.astral.sh/uv/getting-started/installation/), then create and populate the backend virtual environment:

```powershell
uv venv --python 3.12 .venv
uv pip install --python .venv\Scripts\python.exe -r requirements-dev.txt
Copy-Item .env.example .env
```

Start the local data services and API:

```powershell
docker compose up -d redis supertokens   # PostgreSQL is the local install
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

The `.venv` directory is ignored by Git. Use `.venv\Scripts\python.exe` in Windows terminals or activate it with `.venv\Scripts\Activate.ps1`.

Run background processes in separate terminals:

```powershell
.\.venv\Scripts\python.exe -m arq app.workers.settings.WorkerSettings
.\.venv\Scripts\python.exe -m app.scheduler
```

> `Dockerfile.db` adds pgvector to the PostGIS PostgreSQL image; the API build installs Python dependencies with the pinned Astral `uv` image.

## Main API routes

| Method | Route | Access |
|---|---|---|
| GET | `/v1/events` | Public |
| GET | `/v1/events/{event_id}` | Public |
| POST | `/v1/events/{event_id}/verify` | Public/rate-limit at gateway |
| POST | `/v1/events/{event_id}/broadcast` | Session + local admin role |
| GET | `/v1/districts` | Public |
| GET | `/v1/districts/{district_id}/forecast` | Public |
| GET | `/v1/districts/{district_id}/risk` | Public |
| POST | `/auth/signup`, `/auth/signin`, `/auth/signout`, `/auth/session/refresh` | SuperTokens (served by the SDK middleware) |
| GET | `/v1/auth/me` | Session |
| GET/POST | `/v1/me/subscription` | Session |
| POST | `/v1/payments/initiate` | Session |
| GET | `/v1/payments/me/payments` | Session |
| POST | `/v1/field-reports` | Public |
| GET/PATCH | `/v1/field-reports...` | Session + local admin role |
| GET | `/v1/api/events` | `X-API-Key` |
| GET | `/v1/api/districts` | `X-API-Key` |
| GET | `/v1/api/risk` | `X-API-Key` |
| POST | `/webhooks/flutterwave` | Flutterwave HMAC header |
| POST | `/webhooks/greenapi` | Green API token |
| POST | `/webhooks/egosms` | EgoSMS token |
| POST | `/ussd` | Africa's Talking form callback |

## Authentication model

SuperTokens handles sign-up, sign-in, sessions, refresh and password reset. The `supertokens-python` SDK serves those routes under `/auth/*` and talks to the SuperTokens core. Browsers use httpOnly session cookies; other clients can use header mode (`st-auth-mode: header`, then `Authorization: Bearer <access token>`).

The SuperTokens user ID is stored on the local profile:

```text
user_profiles.auth_provider = "supertokens"
user_profiles.auth_subject  = SuperTokens user ID
```

The local UUID remains the primary key used by subscriptions, payments, reports, and API keys. The first authenticated request can provision a `viewer` profile (`SUPERTOKENS_AUTO_PROVISION_USERS`). Existing accounts are not silently linked by email; an administrator must resolve email collisions. Local `is_active`, `disabled_at`, and `role` checks remain authoritative for authorization. Protect routes with `CurrentUser` or `AdminUser` from `app/dependencies.py`.

Full usage, endpoints, curl examples and frontend notes: [docs/AUTH.md § 11](../docs/AUTH.md#11-using-supertokens).

API keys have the form:

```text
dm_live_<32-char-key-id>_<random-secret>
```

Only a short prefix and a bcrypt hash of the complete key are stored. Create keys with `app.utils.security.create_api_key`; never log or return a key after creation.

## Environment

Environment files are intentionally ignored by Git. Maintain a local `.env` from your private template. Important production rules:

- `APP_SECRET_KEY` must be at least 32 random characters.
- Set `SUPERTOKENS_API_KEY` (the same value as `API_KEYS` on the core) and HTTPS `SUPERTOKENS_API_DOMAIN` / `SUPERTOKENS_WEBSITE_DOMAIN`; production refuses to start without them.
- Set `SUPERTOKENS_ALLOW_SIGN_UP=false` for invite-only staff accounts.
- Configure `FLUTTERWAVE_WEBHOOK_SECRET`, `EGOSMS_WEBHOOK_TOKEN`, and `GREENAPI_WEBHOOK_TOKEN` before enabling production webhooks.
- `FAO_GIEWS_BASE_URL` must be a machine-readable JSON or RSS URL; public FAO web pages are not a stable API.
- Sentry, Neo4j, DeepSeek, Telegram, and messaging integrations are optional at boot.

## Database workflow

```powershell
alembic upgrade head
alembic downgrade -1
alembic revision --autogenerate -m "describe change"
```

The initial migration enables `postgis` and `vector`, creates the full schema, and seeds baseline event categories. Load authoritative Uganda district polygons/centroids into `districts` before enabling Open-Meteo jobs.

## Provider configuration

### Flutterwave

Set the secret/public keys and webhook secret. Initiate payments with an `Idempotency-Key` header. The API creates a local pending transaction, and only a signed `charge.completed` webhook settles it.

### SMS / WhatsApp / Telegram

Credentials are read only by workers. Delivery rows and attempts are persisted in `notification_queue` and `notification_logs`. The worker uses exponential retry scheduling and dead-letters exhausted items.

### USSD

Configure `AT_API_KEY`, `AT_USERNAME`, and `AT_SHORTCODE` with Africa's Talking. Sessions are stored in Redis for 15 minutes by default. Callback responses use Africa's Talking's expected `CON ...` and `END ...` plain-text format.

## Tests and checks

```powershell
pytest
python -m compileall -q app
alembic check
docker compose config
```

The unit/smoke suite does not require live providers. A full migration/PostGIS check requires the Docker database or another PostgreSQL 16 instance with permission to enable PostGIS and pgvector.

## Production deployment notes

- Run one scheduler process only.
- Run one or more Uvicorn workers with `RUN_SCHEDULER_IN_API=false`.
- Place the API behind TLS and a gateway that rate-limits public verification/report endpoints.
- Rotate the SuperTokens API key, webhook, and provider secrets through a secret manager.
- Use a least-privilege database role for runtime; only the migration role needs extension privileges.
- Configure ARQ retry/dead-letter monitoring and provider webhook alerting.
- Back up PostgreSQL and test point-in-time recovery.

## License / ownership

Prepared for Binary Labs Solutions. Add the repository's intended license before public distribution.
