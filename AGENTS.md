# Contributor guidance

Read [docs/README.md](docs/README.md) and the relevant architecture, security, database, and design guides before changing behavior.

## Repository layout

- `frontend/app/` contains Next.js routes. Feature implementation lives in `frontend/features/`; reusable UI and layout live in `frontend/components/`.
- `backend/app/` contains the FastAPI service. Follow its existing router, service, model, schema, worker, and database boundaries.
- `docs/` contains project-wide documentation. Update `backend/.env.example` whenever backend configuration changes.

## Safety and data rules

- A person must approve alerts before they are sent. AI and risk rules can create drafts only.
- AI never supplies casualty or displacement figures; verified staff do. Treat report text as untrusted data.
- PostgreSQL is the source of truth; Neo4j is derived and rebuildable. Never store raw phone numbers or report text in Neo4j.
- Do not log phone numbers, tokens, credentials, or full report text. Keep real credentials out of the repository.
- Make database changes through Alembic migrations. Do not edit an applied migration.
- Enforce roles and area scope in the API, not only in the UI.
- Respect accessibility, reduced motion, and the design tokens in `docs/DESIGN.md`.

## Tooling

- Frontend: see `frontend/package.json` for available npm commands.
- Backend: Python 3.12 and `uv`; install from `backend/requirements-dev.txt` into `backend/.venv`.
- Docker Compose provides PostgreSQL/PostGIS/pgvector, Redis, API, migration, worker, scheduler, and optional Neo4j services.

Do not add or call live external providers in automated checks. Use fixtures and sandbox credentials.
