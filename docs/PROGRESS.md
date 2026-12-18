# Project progress and handoff

Updated: 2026-12-18

## Goal

Organize Action For Disaster as one global project with a feature-based frontend, project-wide documentation, a properly configured backend, Docker images for backend services, and environment examples. Use `uv` to install Python dependencies and ensure the backend has a Python 3.12 virtual environment.

The product documentation should describe worldwide coverage, with Uganda and East Africa as the initial rollout region. The current backend still has Uganda-specific EONET bounds, which must be clearly treated as pilot configuration or generalized deliberately.

## Completed

- The frontend is grouped under `frontend/features/` for `administration`, `auth`, `dashboard`, and `maps`. Shared layout and UI remain in `frontend/components`; Next.js route files remain in `frontend/app`.
- Moved the Markdown guides from `AFD-docs/` into the project-wide `docs/` directory. Added `docs/README.md`, updated project/business/design/hosting/auth/database scope to global-with-Uganda-pilot, and added root `AGENTS.md` contributor guidance. `docs/AGENTS.md` points to the root guidance.
- Updated the root README to link the docs and explain the feature layout and setup.
- Updated `backend/Dockerfile` to install runtime requirements with the pinned Astral uv image.
- Expanded `backend/docker-compose.yml` with named backend/database images, PostGIS plus pgvector database image, Redis, shared API image for migration/API/worker/scheduler, and optional Neo4j under the `graph` profile.
- Added a root `.env.example` and expanded `backend/.env.example` to include every setting in `backend/app/config.py`. The frontend `.env.example` already exists.
- Updated backend and root setup documentation with the `uv` workflow and service list.
- `docker compose --env-file .env.example config --quiet` completed successfully.
- Created `backend/.venv` using Python 3.12. Its interpreter works and reports that it is inside a virtual environment.

## Completed 2026-12-18

- Renamed the project folder from `Disasterwatch` to `Action-For-Disaster` (after stopping VS Code) and the in-code branding to "Action For Disaster".
- Installed `uv` 0.14.0. Recreated `backend/.venv` (Python 3.12) at the new path and installed `requirements-dev.txt` into it. All Python packages go in this venv.
- **Auth switched from Clerk to SuperTokens.** Added `supertokens-python==0.31.4` (`emailpassword` and `session` recipes) in `backend/app/auth/supertokens.py`. The SuperTokens middleware and CORS headers are wired in `app/main.py`, and `CurrentUser`/`AdminUser` verify the SuperTokens session. Removed the Clerk module, settings and tests; added `tests/test_supertokens_auth.py`. Raised the `pydantic` pin to 2.10.6 (required by the SDK) and dropped the unused PyJWT. Usage is in `docs/AUTH.md` § 11 and `backend/README.md`.
- Compose: added the `supertokens` core (`supertokens/supertokens-postgresql:12.5.0`, own `supertokens` database). Containers now use the **host PostgreSQL** via `host.docker.internal` (`DATABASE_URL`, `SUPERTOKENS_DATABASE_URI`). The Docker database is optional (`--profile docker-db`).
- Fixed `Dockerfile.db` (the PostgreSQL APT repository dropped bullseye; it now uses apt-archive) and an API startup crash (`import app.models` in `lifespan` shadowed the FastAPI `app`).
- Verified: 24 backend tests pass. An end-to-end smoke test against the Docker database passed (sign-up, sign-in, `/v1/auth/me` auto-provisioning a viewer, wrong password, sign-out, CORS). The smoke account `smoke.test@example.org` exists only in the Docker dev database.

## Blockers and incomplete work

- **Local PostgreSQL (v19 Windows service) is not ready:** PostGIS and pgvector are not installed, and the `disastermap` role and the `disastermap`/`supertokens` databases do not exist yet (see `docs/AUTH.md` § 11, Local setup). Until then, smoke tests use `--profile docker-db`, with `DATABASE_URL`/`SUPERTOKENS_DATABASE_URI` pointing at `db:5432`.
- Frontend auth (`frontend/features/auth/AuthContext.jsx`) still targets an old API; migrate it to the SuperTokens frontend SDK.
- Phone OTP (passwordless) and staff TOTP from `docs/AUTH.md` are not implemented yet.
- A few pip bootstrap attempts left temporary directories under ignored `backend/tmp`; cleanup returned access denied. Recheck and remove only if safe.

## Important working-tree context

The repository already had user changes before this work. In particular, `git status` showed deletions under the old `client/` directory, a deleted `npm_output.log`, and modified backend files. Preserve these existing changes. The combined repo's `backend` app code matches the standalone `disastermap-api` app code; root README and ignore/config files differ.

## Suggested next steps

1. Read `AGENTS.md`, `docs/README.md`, and this file.
2. Confirm the target state of the current Uganda-only EONET ingest configuration against the global product scope, and document or update it consistently.
3. Install `uv`, then install `requirements-dev.txt` into the existing backend `.venv`.
4. Build Docker images when Docker Engine access is available; keep optional Neo4j disabled unless its profile is requested.
5. Review the composed environment examples and setup docs, then run checks only if the user requests verification.
6. Retry the top-level folder rename only after safely identifying and closing the process holding it.
