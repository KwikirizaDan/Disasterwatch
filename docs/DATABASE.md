# DATABASE.md

## 1. Decisions

- **PostgreSQL** (Railway) with **PostGIS**, **pgvector**, **pgcrypto**, **citext**. Source of truth.
- **Neo4j AuraDB** for relationships only. Rebuildable from Postgres.
- **SQLAlchemy 2 and Alembic** for models and migrations. Every schema change is a migration.
- UUID primary keys (`gen_random_uuid()`), `timestamptz` everywhere, UTC.
- Geometry in SRS 4326. Use `geography` for distance and buffer math, `geometry` for polygons and joins.
- Append-only tables for figures, audit and AI runs. Never update in place.
- Soft delete only where legally needed. Subscriber deletion is a hard delete.

## 2. Postgres schema (core)

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS citext;

CREATE TYPE hazard_type AS ENUM
  ('flood','fire','drought','landslide','earthquake','storm','epidemic','other');
CREATE TYPE disaster_status AS ENUM
  ('unverified','active','contained','recovery','closed','rejected');
CREATE TYPE severity_level AS ENUM ('watch','warning','critical');
CREATE TYPE verification_level AS ENUM ('unverified','estimated','confirmed');
CREATE TYPE report_status AS ENUM
  ('pending','processing','needs_review','linked','rejected','duplicate');
CREATE TYPE alert_status AS ENUM ('draft','approved','sending','sent','cancelled');
CREATE TYPE channel AS ENUM ('web','push','sms','whatsapp','ussd','email');
CREATE TYPE figure_metric AS ENUM
  ('deaths','missing','injured','displaced','homeless','houses_damaged');

CREATE TABLE admin_areas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  level smallint NOT NULL,              -- 1 district, 2 subcounty, 3 parish, 4 village
  name text NOT NULL,
  parent_id uuid REFERENCES admin_areas(id),
  geom geometry(MultiPolygon,4326) NOT NULL,
  population integer
);
CREATE INDEX admin_areas_geom_gix ON admin_areas USING gist (geom);
CREATE INDEX admin_areas_name_idx ON admin_areas (lower(name));

CREATE TABLE organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL,                   -- government, ngo, un, telco, insurer, media, other
  plan text NOT NULL DEFAULT 'free',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email citext UNIQUE,
  phone_hash bytea UNIQUE,              -- HMAC of normalized phone for lookup
  phone_enc bytea,                      -- encrypted phone for sending
  password_hash text,                   -- Argon2id, staff only
  totp_secret_enc bytea,
  role text NOT NULL DEFAULT 'subscriber',
  org_id uuid REFERENCES organizations(id),
  area_scope uuid[],                    -- districts a staff user may act on
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz
);

CREATE TABLE refresh_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  family_id uuid NOT NULL,
  token_hash bytea NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz
);

CREATE TABLE disasters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  hazard hazard_type NOT NULL,
  status disaster_status NOT NULL DEFAULT 'unverified',
  severity severity_level,
  started_at timestamptz NOT NULL,
  ended_at timestamptz,
  center geography(Point,4326) NOT NULL,
  summary text,
  cover_media_id uuid,
  created_by uuid REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX disasters_center_gix ON disasters USING gist (center);
CREATE INDEX disasters_status_idx ON disasters (status, started_at DESC);

CREATE TABLE events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL,
  source_event_id text NOT NULL,
  hazard hazard_type NOT NULL,
  geom geometry(Geometry,4326) NOT NULL,
  severity severity_level,
  observed_at timestamptz NOT NULL,
  ingested_at timestamptz NOT NULL DEFAULT now(),
  confidence numeric(3,2) NOT NULL DEFAULT 0.5,
  payload jsonb,
  raw_key text,                         -- R2 key of raw payload
  disaster_id uuid REFERENCES disasters(id),
  UNIQUE (source, source_event_id)
);
CREATE INDEX events_geom_gix ON events USING gist (geom);
CREATE INDEX events_time_idx ON events (observed_at DESC);

CREATE TABLE reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_code text UNIQUE NOT NULL,
  channel channel NOT NULL,
  reporter_user_id uuid REFERENCES users(id),
  reporter_phone_hash bytea,
  raw_text text,
  lang text,
  hazard hazard_type,
  location geography(Point,4326),
  location_text text,
  area_id uuid REFERENCES admin_areas(id),
  status report_status NOT NULL DEFAULT 'pending',
  ai_extraction jsonb,
  confidence numeric(3,2),
  disaster_id uuid REFERENCES disasters(id),
  embedding vector(1024),               -- match dimension to chosen embedding model
  idempotency_key text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX reports_status_idx ON reports (status, created_at DESC);
CREATE INDEX reports_loc_gix ON reports USING gist (location);
CREATE INDEX reports_emb_idx ON reports USING hnsw (embedding vector_cosine_ops);

CREATE TABLE media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  disaster_id uuid REFERENCES disasters(id),
  report_id uuid REFERENCES reports(id),
  storage_key text NOT NULL,
  kind text NOT NULL DEFAULT 'image',
  caption text,
  credit text,
  taken_at timestamptz,
  location geography(Point,4326),
  moderation_status text NOT NULL DEFAULT 'pending',  -- pending, approved, rejected
  moderation_flags jsonb,
  approved_by uuid REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  disaster_id uuid NOT NULL REFERENCES disasters(id) ON DELETE CASCADE,
  ts timestamptz NOT NULL,
  geom geometry(Geometry,4326) NOT NULL,      -- blast radius or flood polygon
  radius_m integer,
  severity severity_level,
  exposed_estimate integer,                   -- labeled Estimated in UI
  affected_area_ids uuid[],
  summary text,
  UNIQUE (disaster_id, ts)
);
CREATE INDEX snapshots_lookup_idx ON snapshots (disaster_id, ts DESC);

CREATE TABLE figures (                         -- append-only
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  disaster_id uuid NOT NULL REFERENCES disasters(id) ON DELETE CASCADE,
  area_id uuid REFERENCES admin_areas(id),    -- null means total
  metric figure_metric NOT NULL,
  value integer NOT NULL CHECK (value >= 0),
  level verification_level NOT NULL,
  source text NOT NULL,
  entered_by uuid NOT NULL REFERENCES users(id),
  as_of timestamptz NOT NULL,
  entered_at timestamptz NOT NULL DEFAULT now(),
  supersedes_id uuid REFERENCES figures(id)
);
CREATE INDEX figures_lookup_idx ON figures (disaster_id, metric, as_of DESC);

CREATE TABLE subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  phone_hash bytea,
  phone_enc bytea,
  lang text NOT NULL DEFAULT 'en',
  channels channel[] NOT NULL DEFAULT '{sms}',
  hazards hazard_type[] NOT NULL DEFAULT '{}',
  min_severity severity_level NOT NULL DEFAULT 'warning',
  quiet_start time, quiet_end time,
  consent_at timestamptz NOT NULL,
  consent_text_version text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE subscriber_places (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subscriber_id uuid NOT NULL REFERENCES subscribers(id) ON DELETE CASCADE,
  label text,
  area_id uuid REFERENCES admin_areas(id),    -- preferred: parish or subcounty
  center geography(Point,4326),               -- coarse, rounded
  radius_m integer
);
CREATE INDEX subscriber_places_gix ON subscriber_places USING gist (center);

CREATE TABLE alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  disaster_id uuid REFERENCES disasters(id),
  severity severity_level NOT NULL,
  target_geom geometry(Geometry,4326) NOT NULL,
  body jsonb NOT NULL,                        -- {"en": "...", "lg": "...", "sw": "..."}
  status alert_status NOT NULL DEFAULT 'draft',
  drafted_by text NOT NULL,                   -- user, ai, risk_rule
  drafted_user_id uuid REFERENCES users(id),
  approved_by uuid REFERENCES users(id),
  approved_at timestamptz,
  sent_at timestamptz,
  estimated_recipients integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE alert_deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_id uuid NOT NULL REFERENCES alerts(id),
  subscriber_id uuid NOT NULL REFERENCES subscribers(id) ON DELETE CASCADE,
  channel channel NOT NULL,
  status text NOT NULL,                       -- queued, sent, delivered, failed
  provider text,
  provider_msg_id text,
  cost_ugx numeric(10,2),
  sent_at timestamptz,
  UNIQUE (alert_id, subscriber_id, channel)
);

CREATE TABLE api_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES organizations(id),
  key_hash bytea NOT NULL UNIQUE,
  scopes text[] NOT NULL,
  rate_limit_per_min integer NOT NULL DEFAULT 60,
  expires_at timestamptz,
  revoked_at timestamptz
);

CREATE TABLE audit_log (                       -- append-only
  id bigserial PRIMARY KEY,
  actor_id uuid,
  actor_ip inet,
  action text NOT NULL,
  entity text NOT NULL,
  entity_id text,
  before jsonb,
  after jsonb,
  at timestamptz NOT NULL DEFAULT now()
);
REVOKE UPDATE, DELETE ON audit_log FROM PUBLIC;

CREATE TABLE ai_runs (                         -- append-only
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task text NOT NULL,
  model text NOT NULL,
  prompt_version text NOT NULL,
  input_ref text,
  output jsonb,
  tokens_in integer, tokens_out integer,
  accepted_by uuid REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE facilities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  osm_id bigint UNIQUE,
  kind text NOT NULL,                         -- hospital, clinic, school, shelter, police
  name text,
  geom geography(Point,4326) NOT NULL,
  area_id uuid REFERENCES admin_areas(id)
);
CREATE INDEX facilities_gix ON facilities USING gist (geom);
```

## 3. Roles for database access

| DB role | Used by | Rights |
|---|---|---|
| `afd_app` | API and workers | CRUD on app tables, INSERT only on `audit_log`, `figures`, `ai_runs` |
| `afd_migrate` | CI migrations | DDL |
| `afd_readonly` | Analytics, API read replicas later | SELECT |
| Neo4j `afd_ai_reader` | Graph Q&A | Read-only |

## 4. Neo4j model

```cypher
CREATE CONSTRAINT disaster_id IF NOT EXISTS FOR (n:Disaster) REQUIRE n.id IS UNIQUE;
CREATE CONSTRAINT report_id   IF NOT EXISTS FOR (n:Report)   REQUIRE n.id IS UNIQUE;
CREATE CONSTRAINT area_id     IF NOT EXISTS FOR (n:Area)     REQUIRE n.id IS UNIQUE;
CREATE CONSTRAINT facility_id IF NOT EXISTS FOR (n:Facility) REQUIRE n.id IS UNIQUE;
CREATE CONSTRAINT org_id      IF NOT EXISTS FOR (n:Org)      REQUIRE n.id IS UNIQUE;
CREATE CONSTRAINT source_name IF NOT EXISTS FOR (n:Source)   REQUIRE n.name IS UNIQUE;
```

Nodes: `Disaster`, `Report`, `Area`, `Facility`, `Road`, `Org`, `Resource`, `Source`.

Relationships:
- `(Report)-[:ABOUT]->(Disaster)`
- `(Report)-[:CORROBORATES]->(Report)`
- `(Report)-[:FROM]->(Source)`
- `(Disaster)-[:AFFECTS {since}]->(Area)`
- `(Area)-[:ADJACENT_TO]->(Area)`
- `(Area)-[:PART_OF]->(Area)`
- `(Disaster)-[:TRIGGERED]->(Disaster)`
- `(Facility)-[:IN]->(Area)`
- `(Road)-[:CONNECTS]->(Area)`
- `(Org)-[:RESPONDING_TO]->(Disaster)`
- `(Org)-[:HAS]->(Resource)`

Example queries:
```cypher
// Neighboring areas at risk next
MATCH (d:Disaster {id:$id})-[:AFFECTS]->(a:Area)-[:ADJACENT_TO]->(n:Area)
WHERE NOT (d)-[:AFFECTS]->(n)
RETURN n.name, count(a) AS shared_borders ORDER BY shared_borders DESC;

// Independent corroboration count
MATCH (r:Report {id:$id})-[:CORROBORATES]-(o:Report)-[:FROM]->(s:Source)
RETURN count(DISTINCT s) AS independent_sources;
```

Graph holds IDs and relationships only. No phone numbers, no raw report text, no geometry.

## 5. Indexing and performance

- GiST on all geometry columns. B-tree on `(disaster_id, ts DESC)` lookups.
- HNSW on embeddings. Keep `reports.embedding` nullable until the model is chosen.
- Partition `events` by month once it passes tens of millions of rows. Not needed for MVP.
- `snapshots`: write only when something meaningful changes (geometry, severity or figures), plus a heartbeat snapshot every 6 hours while a disaster is active.

## 6. Retention

| Data | Retention |
|---|---|
| Raw ingest payloads | 90 days in R2, then delete (normalized events kept) |
| Events, disasters, snapshots, figures | Keep, they are the historical record |
| Reports with phone data | Phone hash and number removed 12 months after the disaster closes unless consent says otherwise |
| Subscribers | Until unsubscribe, then hard delete within 30 days |
| Audit log | 3 years |
| AI runs | 12 months |
| Alert deliveries | 12 months |

Confirm retention against applicable privacy and data-protection requirements in each deployment jurisdiction, starting with Uganda.

## 7. Seed and reference data

- Administrative boundaries for each supported country, at the finest reliable level available. Confirm source, update cadence, and license before loading.
- OpenStreetMap facilities by supported administrative area.
- WorldPop population rasters processed into supported administrative areas.
- Hazard thresholds per area, tuned with locally validated data and units.

## 8. Backups and restore

See MAINTENANCE.md. Summary: nightly logical dump to R2, provider snapshots, Neo4j rebuilt from Postgres, quarterly restore drill.
