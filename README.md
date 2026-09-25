# DisasterMap API

Production-oriented FastAPI backend for DisasterMap Uganda, designed and maintained by **Binary Labs Solutions, Kampala, Uganda**.

## Capabilities

- Public event map API with district, category, severity, status, and date filters
- District reference data, seven-day forecasts, and explainable risk scores
- ReliefWeb, WHO, FAO GIEWS, and Open-Meteo ingestion adapters
- JWT-protected subscriptions, Flutterwave mobile-money payments, and renewal reminders
- Public SMS/API event confirmation and dispute capture without storing raw phone numbers
- Field-report intake and administrator moderation
- API-key access for NGO/government integrations with Redis rate limiting
- Durable ARQ fan-out to EgoSMS, Green API WhatsApp, and Telegram
- Redis-backed Africa's Talking USSD flow
- Optional DeepSeek summaries/classification and Neo4j AuraDB synchronization
- PostGIS geometry, pgvector embeddings, Alembic migrations, health probes, and OpenAPI docs

## Architecture

```text
FastAPI API ───────┐
                  ├── PostgreSQL 16 + PostGIS + pgvector
ARQ worker ───────┤
                  ├── Redis (ARQ, USSD state, rate limits)
APScheduler ──────┤
                  └── External APIs (weather, alerts, AI, messaging, payments)
```

The scheduler runs as a **separate singleton process**. Keep `RUN_SCHEDULER_IN_API=false` when using Docker Compose or multiple Uvicorn workers to prevent duplicate ingestion.

## Quick start with Docker

Prerequisites: Docker Desktop with Compose v2.

```powershell
Copy-Item .env.example .env
# Edit .env and replace secrets/integration credentials as needed.
docker compose up --build
```

The `migrate` service applies Alembic migrations before the API, ARQ worker, and scheduler start.

Services:

| Service | Address |
|---|---|
| API | http://localhost:8000 |
| Swagger UI (development) | http://localhost:8000/docs |
| PostgreSQL | localhost:5432 |
| Redis | localhost:6379 |

Check readiness:

```powershell
curl.exe http://localhost:8000/health/ready
```

## Local Python 3.12 setup

```powershell
py -3.12 -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements-dev.txt
Copy-Item .env.example .env
docker compose up -d db redis
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

Run background processes in separate terminals:

```powershell
python -m arq app.workers.settings.WorkerSettings
python -m app.scheduler
```

> The database container in `Dockerfile.db` installs pgvector on top of `postgis/postgis:16-3.4`; a plain PostGIS image cannot satisfy the vector migration.

## Main API routes

| Method | Route | Access |
|---|---|---|
| GET | `/v1/events` | Public |
| GET | `/v1/events/{event_id}` | Public |
| POST | `/v1/events/{event_id}/verify` | Public/rate-limit at gateway |
| POST | `/v1/events/{event_id}/broadcast` | Admin JWT |
| GET | `/v1/districts` | Public |
| GET | `/v1/districts/{district_id}/forecast` | Public |
| GET | `/v1/districts/{district_id}/risk` | Public |
| GET/POST | `/v1/me/subscription` | User JWT |
| POST | `/v1/payments/initiate` | User JWT |
| GET | `/v1/payments/me/payments` | User JWT |
| POST | `/v1/field-reports` | Public |
| GET/PATCH | `/v1/field-reports...` | Admin JWT |
| GET | `/v1/api/events` | `X-API-Key` |
| GET | `/v1/api/districts` | `X-API-Key` |
| GET | `/v1/api/risk` | `X-API-Key` |
| POST | `/webhooks/flutterwave` | Flutterwave HMAC header |
| POST | `/webhooks/greenapi` | Green API token |
| POST | `/webhooks/egosms` | EgoSMS token |
| POST | `/ussd` | Africa's Talking form callback |

## Authentication model

`Authorization: Bearer <JWT>` is expected for user routes. JWT `sub` must contain the UUID of a row in `user_profiles`. Identity issuance is intentionally kept separate from this API profile so it can use an existing OIDC/auth service or a future auth router.

API keys have the form:

```text
dm_live_<32-char-key-id>_<random-secret>
```

Only a short prefix and a bcrypt hash of the complete key are stored. Create keys with `app.utils.security.create_api_key`; never log or return a key after creation.

## Environment

See [`.env.example`](.env.example) for all variables. Important production rules:

- `APP_SECRET_KEY` must be at least 32 random characters.
- `JWT_SECRET` must be at least 64 random characters.
- Never use the local development `.env` in production.
- Configure `FLUTTERWAVE_WEBHOOK_SECRET`, `EGOSMS_WEBHOOK_TOKEN`, and `GREENAPI_WEBHOOK_TOKEN` before enabling production webhooks.
- `FAO_GIEWS_BASE_URL` must be a machine-readable JSON or RSS URL; public FAO web pages are not a stable API.
- Sentry, Neo4j, DeepSeek, Twilio, Telegram, and messaging integrations are optional at boot.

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
- Rotate JWT, webhook, and provider secrets through a secret manager.
- Use a least-privilege database role for runtime; only the migration role needs extension privileges.
- Configure ARQ retry/dead-letter monitoring and provider webhook alerting.
- Back up PostgreSQL and test point-in-time recovery.

## License / ownership

Prepared for Binary Labs Solutions. Add the repository's intended license before public distribution.
