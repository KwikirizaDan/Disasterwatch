# Action For Disaster (AFD)

Real-time, verified disaster information for communities worldwide. A Next.js dashboard and
interactive map bring together hazard data and reports, with a FastAPI service for ingestion,
local risk scoring, and human-approved alerts. The platform is designed for different levels of
connectivity and response resources.

## Repository layout

```text
Action-For-Disaster/
|-- frontend/              Next.js app, organized by product feature
|   |-- app/               Route entry points only (App Router)
|   |-- features/          administration, auth, dashboard, maps
|   |-- components/        Shared layout and UI components
|   |-- lib/               Shared frontend helpers
|   `-- public/            Static assets
|-- backend/               FastAPI API, ARQ worker, scheduler
|   |-- app/               API application and domain modules
|   `-- tests/             Backend tests
|-- docs/                  Project documentation and design references
`-- docker-compose.yml     Runs the whole stack
```

Frontend routes stay in `frontend/app` so Next.js can register them. Components, data, and map helpers
that belong to a product area live together under `frontend/features/<feature>`. Shared components such
as navigation and the UI kit stay under `frontend/components`. The API code in `backend` is the same
service as the standalone `disastermap-api` project.

## Quick start

### Everything with Docker

```powershell
Copy-Item .env.example .env
Copy-Item backend/.env.example backend/.env
docker compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3001 (set `WEB_PORT` to change it) |
| API docs | http://localhost:8000/docs |

Add a public Mapbox token to the root `.env` before building. The token is public and is embedded in the frontend bundle.

### Frontend only

```powershell
cd frontend
Copy-Item .env.example .env.local   # add your Mapbox public token
npm install
npm run dev -- -p 3001
```

### Backend only

See [backend/README.md](backend/README.md) for Python 3.12, the backend `.venv`, `uv` dependency setup, and database startup.

## Project documentation

Project-wide product, architecture, security, database, and design guides are in [docs/README.md](docs/README.md). The product is designed for global coverage, with Uganda and East Africa as the first rollout region.

## Environment and secrets

- Real env files (`.env`, `.env.local`, ...) are git-ignored everywhere. Copy the root, frontend, and backend `.env.example` templates when setting up locally.
- `NEXT_PUBLIC_*` variables are exposed to the browser. Keep server secrets (SuperTokens API key, Flutterwave,
  messaging keys) in `backend/.env` only.

## Checks

| App | Command |
|---|---|
| Frontend | `cd frontend && npm run lint && npm run build` |
| Backend | `cd backend && .venv\Scripts\python.exe -m pytest` |

CI runs the same checks on every push and pull request.
