# AUTH.md

## 1. Decisions

- **SuperTokens for identity and sessions.** The FastAPI app uses the `supertokens-python` SDK. It talks to a self-hosted SuperTokens core (Docker image `supertokens/supertokens-postgresql`) that stores credentials and sessions in its own `supertokens` PostgreSQL database. The app's `user_profiles` table stays the source of truth for roles, organization and area scope. Self-hosting keeps the data with us and avoids per-user vendor fees. See [§ 11 Using SuperTokens](#11-using-supertokens).
- **Two login paths:**
  - Public users: phone number plus OTP. No password. Implemented with the SuperTokens `passwordless` recipe (`backend/app/auth/otp.py`); codes go out through EgoSMS.
  - Staff: email and password (SuperTokens `emailpassword` recipe, implemented) plus mandatory TOTP two-factor. **TOTP is deferred:** SuperTokens' `totp`/MFA recipes need a paid licence even on a self-hosted core (the core answers "MFA feature is not enabled"). The options are buying a licence or building TOTP in FastAPI on top of the session.
- **Tokens:** SuperTokens sessions use a short-lived signed access token and a rotating refresh token with theft detection. The web app uses httpOnly cookies; mobile or server clients can use header mode.
- **Anonymous reporting is allowed**, protected by Cloudflare Turnstile and rate limits.
- **Authorization:** role-based access with district scoping, enforced in the API, not only the UI.
- **API clients:** hashed API keys with scopes and rate limits.

## 2. Roles

| Role | Can do |
|---|---|
| `public` | View public data, submit reports |
| `subscriber` | Manage own subscriptions and places |
| `reporter` | Verified field reporter, submit reports with higher base confidence |
| `verifier` | Review reports, link or reject, create disasters, enter figures (within area scope) |
| `editor` | Edit disaster pages, upload and approve media, draft sitreps |
| `alert_approver` | Approve and send alerts (within area scope) |
| `org_admin` | Manage own organization's users and API keys |
| `admin` | Everything, including sources, thresholds, billing |

Rules:
- Roles are additive. One person can be verifier and editor.
- `area_scope` limits a staff user to certain districts. Empty scope means no area access, not all areas.
- `alert_approver` and `verifier` are different roles. The person who drafts an alert should not be the only one who approves it when a second approver is available (four-eyes rule for critical alerts).
- Deaths, missing and displaced figures can only be entered by `verifier` or above.

## 3. Phone OTP flow

Implemented with the SuperTokens `passwordless` recipe (flow `USER_INPUT_CODE`, phone only):

1. `POST /auth/signinup/code` with `{"phoneNumber": "+2567XXXXXXXX"}`. The number must be in international format, a valid mobile number, and in an allowed country (`OTP_ALLOWED_COUNTRY_CODES`, default `+256`). The SDK normalizes it to E.164.
2. The core generates a 6-digit code and stores only a hash, with a 5-minute expiry (`PASSWORDLESS_CODE_LIFETIME=300000` on the core).
3. The code is sent by SMS through EgoSMS (`app/services/sms.py`). Phone numbers and codes are never logged.
4. `POST /auth/signinup/code/consume` with `deviceId`, `preAuthSessionId` and `userInputCode`. After 5 wrong attempts (`PASSWORDLESS_MAX_CODE_INPUT_ATTEMPTS=5`) the code is void and the person must request a new one. The per-phone hourly limit means that is effectively a lock-out.
5. On success SuperTokens starts a session. The first API request creates a local `subscriber` profile with no email. The phone number stays in the SuperTokens database and is not copied into `user_profiles`.
6. `POST /auth/signinup/code/resend` resends a code for the same device.

Abuse controls (Redis, `app/auth/otp.py`). They fail closed: no Redis means no codes.
- Per phone: `OTP_PER_PHONE_PER_HOUR` (3). The key is an HMAC of the number, never the number itself.
- Per IP: `OTP_PER_IP_PER_HOUR` (10), also applied to resends.
- Daily budget across all numbers: `OTP_DAILY_LIMIT` (500), with a warning log when reached.
- Country allow-list blocks premium and unexpected prefixes.
- Not yet: Cloudflare Turnstile on the request endpoint.

Development without EgoSMS: set `SUPERTOKENS_DEV_FIXED_OTP=246810` (any value). Every code then equals it and no SMS is sent. Production refuses to start with it set.

Known trade-off: AUTH § 7 asks for encrypted phone numbers. SuperTokens stores the login phone number in its own database (`supertokens`), protected by database access and disk encryption, not application-level encryption.

## 4. Staff login flow

1. Staff accounts are invited by an admin or org_admin. No public sign-up.
2. Password rules: at least 12 characters, checked against a breached-password list.
3. TOTP setup required at first login. Show recovery codes once.
4. Failed logins: progressive delay, lock after 10 attempts, notify the user.
5. Step-up: re-enter TOTP to approve alerts and to change permissions.

## 5. Token handling

- SuperTokens issues and rotates the session tokens. A reused (stolen) refresh token revokes the session family and forces login.
- Web: tokens live in httpOnly cookies set by the API. The frontend never reads them and never stores tokens in localStorage.
- Native or server clients: send `st-auth-mode: header` at sign-in. Tokens then come back in the `st-access-token` and `st-refresh-token` response headers, and the client sends `Authorization: Bearer <access token>`.
- Roles and area scope come from `user_profiles`, not from token claims. Role changes take effect on the next request.
- WebSocket (planned): connect with a short-lived (60 seconds) token from `POST /v1/auth/ws-token`.
- CORS allow-list for the web origins (`ALLOWED_ORIGINS`). SuperTokens applies its anti-CSRF protection automatically when the site and API are on different domains.

## 6. API keys

- Format `afd_live_<random 32 bytes base64url>`. Shown once. Stored as hash.
- Scopes such as `read:disasters`, `read:events`, `webhooks:manage`.
- Per-key rate limit and monthly quota from the plan.
- Revocation takes effect immediately. Keys can expire.
- Webhooks signed with HMAC and a timestamp to prevent replay.

## 7. Data protection

- Phone numbers: encrypted at rest (application-level key from environment secrets) plus HMAC hash for lookup. Never log phone numbers in plain text.
- Subscriber locations stored at parish or subcounty level by default. Exact points only if the user chooses and consents.
- Consent captured with timestamp and text version. Unsubscribe deletes data.
- Minimize: do not collect names or national IDs for public users.
- Photos: strip EXIF location before public display unless the verifier needs it, and keep originals private.
- Show reporter identity to staff only when needed. Never public.
- Legal: review applicable privacy and data-protection requirements in each launch jurisdiction before launch, including registration, consent, retention, and data-subject rights. Start with Uganda for the pilot.

## 8. Application security checklist

- HTTPS only, HSTS, secure headers (CSP, X-Content-Type-Options, frame protections).
- Input validation with Pydantic. Parameterized queries only.
- File uploads: type and size limits, virus and content scan where available, random storage keys, private bucket with signed URLs.
- Rate limiting at Cloudflare and in the API (Redis).
- Secrets only in platform environment variables. Never in the repo. Rotate quarterly or after any suspected leak.
- Dependabot and weekly dependency updates.
- Audit log for logins (success and failure), role changes, figure edits, status changes, alert approvals, API key events.
- AI safety: report text is untrusted input. Never executed or used as instructions.
- Admin actions require TOTP step-up.

## 9. Permission matrix (summary)

| Action | public | subscriber | reporter | verifier | editor | approver | admin |
|---|---|---|---|---|---|---|---|
| View public map and pages | yes | yes | yes | yes | yes | yes | yes |
| Submit report | yes | yes | yes | yes | yes | yes | yes |
| Manage own subscription | no | yes | yes | yes | yes | yes | yes |
| Review reports | no | no | no | yes | no | no | yes |
| Enter figures | no | no | no | yes | no | no | yes |
| Edit disaster page and media | no | no | no | no | yes | no | yes |
| Draft alert | no | no | no | yes | yes | yes | yes |
| Approve and send alert | no | no | no | no | no | yes | yes |
| Manage users and sources | no | no | no | no | no | no | yes |

## 10. Incident handling for auth

- Suspected account takeover: revoke all refresh tokens for the user, force password reset and TOTP re-enrol, review audit log.
- Leaked API key: revoke, rotate, check usage logs.
- OTP abuse spike: lower budget cap, tighten limits, block prefixes, contact SMS provider.

## 11. Using SuperTokens

### Pieces

| Piece | Where | Role |
|---|---|---|
| `supertokens-python` SDK (`emailpassword`, `session` recipes) | `backend/app/auth/supertokens.py`, wired in `backend/app/main.py` | Serves the auth API under `/auth/*`, verifies sessions |
| SuperTokens core | Compose service `supertokens`, image `supertokens/supertokens-postgresql:12.5.0`, port 3567 | Stores users and sessions in the `supertokens` database |
| Local profile | `user_profiles` (`auth_provider='supertokens'`, `auth_subject=<SuperTokens user ID>`) | Roles, organization, area scope, active flag |

The SDK cannot run without a core. For managed hosting, point `SUPERTOKENS_CONNECTION_URI` and `SUPERTOKENS_API_KEY` at a SuperTokens managed core. Nothing else changes.

### Local setup

PostgreSQL runs on the host (the local install), not in Docker. Containers reach it through `host.docker.internal`.

1. Create the role and databases once, as a PostgreSQL superuser:

   ```sql
   CREATE ROLE disastermap LOGIN PASSWORD 'disastermap_dev_password';
   CREATE DATABASE disastermap OWNER disastermap;
   CREATE DATABASE supertokens OWNER disastermap;
   \c disastermap
   CREATE EXTENSION IF NOT EXISTS postgis;
   CREATE EXTENSION IF NOT EXISTS vector;
   ```

   The app database needs the PostGIS and pgvector extensions installed in the local PostgreSQL. SuperTokens creates its own tables in `supertokens` on first start.
2. Copy `.env.example` to `.env` and `backend/.env.example` to `backend/.env`. Set `DATABASE_URL` (app) and `SUPERTOKENS_DATABASE_URI` (core) when your credentials differ from the defaults. Keep `SUPERTOKENS_API_KEY` the same for the core and the API.
3. Start the core and the backend: `docker compose up --build` from the repository root, or `docker compose up supertokens` and run the API from `backend/.venv` (`uvicorn app.main:app --reload`).
4. Check the core: `curl http://localhost:3567/hello` should return `Hello`.

Settings are listed in `backend/.env.example`. The important ones:

| Setting | Meaning |
|---|---|
| `SUPERTOKENS_CONNECTION_URI` | Core URL. Compose sets `http://supertokens:3567` |
| `SUPERTOKENS_API_KEY` | Shared secret between the API and the core (`API_KEYS` on the core). Required in production |
| `SUPERTOKENS_API_DOMAIN` / `SUPERTOKENS_WEBSITE_DOMAIN` | Public API and website URLs. Must be HTTPS in production |
| `SUPERTOKENS_API_BASE_PATH` | Where the auth routes live on the API (default `/auth`) |
| `SUPERTOKENS_COOKIE_DOMAIN` | Set (for example `.example.org`) only when the API and site are on different subdomains |
| `SUPERTOKENS_ALLOW_SIGN_UP` | `false` makes staff accounts invite-only (public `POST /auth/signup` is disabled) |
| `SUPERTOKENS_AUTO_PROVISION_USERS` | Create a profile on the first authenticated request: `viewer` for email accounts, `subscriber` for phone accounts |
| `SUPERTOKENS_PHONE_LOGIN_ENABLED` | Turn phone one-time-code login on or off |
| `SUPERTOKENS_DEV_FIXED_OTP` | Development only: fixed login code when no SMS provider is configured |
| `OTP_ALLOWED_COUNTRY_CODES`, `OTP_PER_PHONE_PER_HOUR`, `OTP_PER_IP_PER_HOUR`, `OTP_DAILY_LIMIT` | Phone-code abuse controls (§ 3) |

### Auth endpoints (served by the SDK)

| Method | Path | Purpose |
|---|---|---|
| POST | `/auth/signup` | Create an email and password account |
| POST | `/auth/signin` | Sign in and start a session |
| POST | `/auth/signout` | End the session |
| POST | `/auth/session/refresh` | Get a new access token (the frontend SDK does this automatically) |
| GET | `/auth/emailpassword/email/exists?email=` | Check whether an email is registered |
| POST | `/auth/user/password/reset/token` | Request a password reset email |
| POST | `/auth/user/password/reset` | Set a new password with the reset token |
| POST | `/auth/signinup/code` | Phone login: send a code |
| POST | `/auth/signinup/code/resend` | Phone login: resend the code |
| POST | `/auth/signinup/code/consume` | Phone login: check the code and start a session |
| GET | `/v1/auth/me` | App endpoint: local profile and session identity |

Sign-up and sign-in bodies use the SuperTokens form format:

```bash
curl -i -X POST http://localhost:8000/auth/signin \
  -H "Content-Type: application/json" -H "st-auth-mode: header" \
  -d '{"formFields":[{"id":"email","value":"staff@example.org"},{"id":"password","value":"a-long-password-1"}]}'

curl http://localhost:8000/v1/auth/me -H "Authorization: Bearer <st-access-token header value>"
```

Phone login:

```bash
curl -X POST http://localhost:8000/auth/signinup/code -H "Content-Type: application/json" \n  -d '{"phoneNumber":"+256772000111"}'          # returns deviceId and preAuthSessionId
curl -i -X POST http://localhost:8000/auth/signinup/code/consume -H "Content-Type: application/json" \n  -H "st-auth-mode: header" \n  -d '{"deviceId":"...","preAuthSessionId":"...","userInputCode":"123456"}'
```

Responses: `401 {"message":"unauthorised"}` for no session; `401 {"message":"try refresh token"}` for an expired access token (call `/auth/session/refresh`); `403` when the local profile is inactive or cannot be linked.

### Protecting a backend route

Use the existing dependencies in `backend/app/dependencies.py`. They verify the SuperTokens session and load the local profile:

```python
from app.dependencies import AdminUser, CurrentUser

@router.get("/v1/me/places")
async def my_places(user: CurrentUser): ...      # any signed-in, active user

@router.post("/v1/sources")
async def add_source(user: AdminUser): ...       # local role must be admin
```

For an optional session (public page with extra data for signed-in users), use `Depends(verify_session(session_required=False))` from `supertokens_python.recipe.session.framework.fastapi`. Always authorize with the local `user.role` and area scope, never with client-supplied values.

### Frontend (Next.js)

Public pages (the entry page, map and disaster pages) never require a session. Only staff, reporter and account areas check one.


The web app uses `supertokens-web-js` (custom UI, `emailpassword` and `session` recipes), started once in `frontend/features/auth/supertokens.js` with `apiDomain` = `NEXT_PUBLIC_API_URL` and `apiBasePath` = `/auth`. The SDK keeps the session in httpOnly cookies, adds anti-CSRF headers and refreshes sessions for every call to the API domain. Nothing is stored in localStorage.

- `features/auth/AuthContext.jsx`: `login` (email sign-in), `register` (email sign-up, then saves the full name with `PATCH /v1/auth/me`), `logout({ redirectTo })`, `refresh`, and `user`, `isStaff`, `isAdmin` from `GET /v1/auth/me`.
- `/login` and `/register`: email sign-in and sign-up forms. Errors show inline. A wrong password and an unknown email get the same message. After sign-in the person goes to `?next=` (same-site paths only) or to their home: `/admin` for staff, `/reporter` for reporters, `/dashboard` for everyone else.
- The header hides what needs an account when signed out (Dashboard tab and palette entry). The sign-in pages also hide the account menu.
- `ProtectedRoute` sends signed-out people to `/login?next=<page>` and shows a refusal to people without the role. The API enforces the same rules.

Development: the API's defaults allow `http://localhost:3000` and `http://localhost:3001` (`ALLOWED_ORIGINS`), and `SUPERTOKENS_WEBSITE_DOMAIN` defaults to `http://localhost:3001`, where Compose serves the web app.

### Record management (create, read, update, delete)

Roles map to the local `user_profiles.role` values: staff are `admin` and `moderator`. The checks live in `backend/app/dependencies.py` (`StaffUser`, `AdminUser`). The staff console at `/admin` uses these routes, and the profile page at `/profile` uses the `me` routes.

| Resource | Read | Create | Update | Delete |
|---|---|---|---|---|
| Events `/v1/events` | public (active only); staff: `GET /v1/staff/events` (all) | staff | staff | admin: archives (`status=archived`, hidden) |
| Event responders `/v1/events/{id}/assignments`, `/v1/assignments/{id}` | staff; assignees see their own | staff | staff; assignees change only `status` and `completion_notes` | staff |
| Field reports `/v1/field-reports` | staff | public | staff (+ `/moderation`) | admin: erases the report and reporter details |
| Districts `/v1/districts` | public | admin | admin | admin: deactivates |
| Categories `/v1/categories` | public | admin | admin | admin: only when no event uses it (409 otherwise) |
| Users `/v1/admin/users` | admin | via sign-up | admin: role, active, name | admin: deactivates. Admins cannot demote or deactivate themselves |
| Own profile `/v1/auth/me` | self | | self: name, organization, locale, timezone. Never role or status | |
| API keys `/v1/me/api-keys` | self (prefix only) | self: the raw key is returned once; at most 5 active | | self: revokes |
| Alert subscription `/v1/me/subscription` | self | self | self | self: deletes it and its contact details (payments keep their record) |

Rules: saving an event never broadcasts it; `POST /v1/events/{id}/broadcast` stays a separate admin action. Server-owned fields (verification counts, codes, AI output) are rejected in request bodies. Area scope is not yet enforced: `user_profiles` has no area column, so it needs a migration first.

### Staff accounts and administration

- Invite-only production: set `SUPERTOKENS_ALLOW_SIGN_UP=false`, create accounts with the core API or the SuperTokens dashboard recipe, and set the local `role` in `user_profiles`.
- Disable a person: set `user_profiles.is_active=false` (blocks API access at once) and revoke their sessions in SuperTokens.
- An existing local profile with the same email is never linked automatically. An administrator sets its `auth_provider` and `auth_subject`.

