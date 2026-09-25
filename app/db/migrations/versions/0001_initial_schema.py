"""Create the complete DisasterMap PostgreSQL/PostGIS schema.

Revision ID: 0001_initial_schema
Revises: None
Create Date: 2026-09-25
"""

from __future__ import annotations

from collections.abc import Sequence
from uuid import UUID as PythonUUID

from alembic import op
import sqlalchemy as sa
from geoalchemy2 import Geometry
from pgvector.sqlalchemy import Vector
from sqlalchemy.dialects import postgresql

revision: str = "0001_initial_schema"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS postgis")
    op.execute("CREATE EXTENSION IF NOT EXISTS vector")

    op.create_table(
        "user_profiles",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("email", sa.String(length=320), nullable=False),
        sa.Column("full_name", sa.String(length=255), nullable=True),
        sa.Column("role", sa.String(length=30), server_default=sa.text("'viewer'"), nullable=False),
        sa.Column("phone", sa.String(length=32), nullable=True),
        sa.Column("organization", sa.String(length=255), nullable=True),
        sa.Column("avatar_url", sa.String(length=1000), nullable=True),
        sa.Column("bio", sa.Text(), nullable=True),
        sa.Column("password_hash", sa.String(length=512), nullable=True),
        sa.Column("auth_provider", sa.String(length=50), nullable=True),
        sa.Column("auth_subject", sa.String(length=255), nullable=True),
        sa.Column("locale", sa.String(length=20), server_default=sa.text("'en'"), nullable=False),
        sa.Column("timezone", sa.String(length=64), server_default=sa.text("'UTC'"), nullable=False),
        sa.Column(
            "notification_preferences",
            postgresql.JSONB(astext_type=sa.Text()),
            server_default=sa.text("'{}'::jsonb"),
            nullable=False,
        ),
        sa.Column("is_active", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        sa.Column("email_verified", sa.Boolean(), server_default=sa.text("false"), nullable=False),
        sa.Column("email_verified_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("last_login_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("disabled_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint(
            "role IN ('admin', 'responder', 'reporter', 'viewer', 'subscriber', 'analyst', 'moderator', 'user')",
            name="ck_user_profiles_user_role",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_user_profiles"),
        sa.UniqueConstraint("email", name="uq_user_profiles_email"),
        sa.UniqueConstraint(
            "auth_provider", "auth_subject", name="uq_user_profiles_external_identity"
        ),
    )
    op.create_index("ix_user_profiles_role_active", "user_profiles", ["role", "is_active"])
    op.create_index("ix_user_profiles_last_login_at", "user_profiles", ["last_login_at"])

    op.create_table(
        "event_categories",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("slug", sa.String(length=140), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("icon", sa.String(length=100), nullable=True),
        sa.Column("color", sa.String(length=20), nullable=True),
        sa.Column("parent_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("is_active", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(
            ["parent_id"],
            ["event_categories.id"],
            name="fk_event_categories_parent_id_event_categories",
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_event_categories"),
        sa.UniqueConstraint("name", name="uq_event_categories_name"),
        sa.UniqueConstraint("slug", name="uq_event_categories_slug"),
    )
    op.create_index("ix_event_categories_parent_id", "event_categories", ["parent_id"])
    op.create_index(
        "ix_event_categories_active_name", "event_categories", ["is_active", "name"]
    )

    op.create_table(
        "districts",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("slug", sa.String(length=140), nullable=False),
        sa.Column("code", sa.String(length=32), nullable=True),
        sa.Column("region", sa.String(length=120), nullable=True),
        sa.Column("country_code", sa.String(length=2), server_default=sa.text("'UG'"), nullable=False),
        sa.Column(
            "center_location",
            Geometry(geometry_type="POINT", srid=4326, spatial_index=False),
            nullable=True,
        ),
        sa.Column(
            "boundary",
            Geometry(geometry_type="MULTIPOLYGON", srid=4326, spatial_index=False),
            nullable=True,
        ),
        sa.Column("population", sa.Integer(), nullable=True),
        sa.Column("area_sq_km", sa.Numeric(precision=12, scale=2), nullable=True),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("is_active", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint(
            "population IS NULL OR population >= 0", name="ck_districts_population_nonnegative"
        ),
        sa.CheckConstraint(
            "area_sq_km IS NULL OR area_sq_km >= 0", name="ck_districts_area_sq_km_nonnegative"
        ),
        sa.CheckConstraint(
            "country_code ~ '^[A-Z]{2}$'", name="ck_districts_country_code_length"
        ),
        sa.PrimaryKeyConstraint("id", name="pk_districts"),
        sa.UniqueConstraint("slug", name="uq_districts_slug"),
        sa.UniqueConstraint("code", name="uq_districts_code"),
    )
    op.create_index("ix_districts_region", "districts", ["region"])
    op.create_index(
        "ix_districts_center_location_gist",
        "districts",
        ["center_location"],
        postgresql_using="gist",
    )
    op.create_index(
        "ix_districts_boundary_gist", "districts", ["boundary"], postgresql_using="gist"
    )

    op.create_table(
        "data_sources",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("slug", sa.String(length=140), nullable=False),
        sa.Column("source_type", sa.String(length=50), nullable=False),
        sa.Column("provider", sa.String(length=100), nullable=True),
        sa.Column("base_url", sa.String(length=500), nullable=True),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column(
            "config",
            postgresql.JSONB(astext_type=sa.Text()),
            server_default=sa.text("'{}'::jsonb"),
            nullable=False,
        ),
        sa.Column("is_active", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        sa.Column("last_fetched_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("last_success_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("last_error", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_data_sources"),
        sa.UniqueConstraint("name", name="uq_data_sources_name"),
        sa.UniqueConstraint("slug", name="uq_data_sources_slug"),
    )
    op.create_index(
        "ix_data_sources_type_active", "data_sources", ["source_type", "is_active"]
    )

    op.create_table(
        "raw_events",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("data_source_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("external_id", sa.String(length=255), nullable=True),
        sa.Column(
            "payload",
            postgresql.JSONB(astext_type=sa.Text()),
            server_default=sa.text("'{}'::jsonb"),
            nullable=False,
        ),
        sa.Column("content_hash", sa.String(length=128), nullable=True),
        sa.Column("occurred_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("received_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column(
            "processing_status",
            sa.String(length=30),
            server_default=sa.text("'pending'"),
            nullable=False,
        ),
        sa.Column("processed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("error_message", sa.Text(), nullable=True),
        sa.Column("retry_count", sa.Integer(), server_default=sa.text("0"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint("retry_count >= 0", name="ck_raw_events_retry_count_nonnegative"),
        sa.CheckConstraint(
            "processing_status IN ('pending', 'processing', 'processed', 'failed', 'ignored')",
            name="ck_raw_events_processing_status",
        ),
        sa.ForeignKeyConstraint(
            ["data_source_id"],
            ["data_sources.id"],
            name="fk_raw_events_data_source_id_data_sources",
            ondelete="RESTRICT",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_raw_events"),
        sa.UniqueConstraint(
            "data_source_id", "external_id", name="uq_raw_events_data_source_external_id"
        ),
    )
    op.create_index(
        "ix_raw_events_status_received", "raw_events", ["processing_status", "received_at"]
    )
    op.create_index(
        "ix_raw_events_external_id", "raw_events", ["data_source_id", "external_id"]
    )

    op.create_table(
        "disaster_events",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("category_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("source_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("raw_event_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("district_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("title", sa.Text(), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("severity", sa.SmallInteger(), server_default=sa.text("1"), nullable=False),
        sa.Column(
            "location",
            Geometry(geometry_type="POINT", srid=4326, spatial_index=False),
            nullable=True,
        ),
        sa.Column(
            "affected_area",
            Geometry(geometry_type="POLYGON", srid=4326, spatial_index=False),
            nullable=True,
        ),
        sa.Column("location_name", sa.Text(), nullable=True),
        sa.Column("event_date", sa.Date(), nullable=False),
        sa.Column("event_start", sa.DateTime(timezone=True), nullable=True),
        sa.Column("event_end", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "confidence_score",
            sa.Numeric(precision=3, scale=2),
            server_default=sa.text("0.50"),
            nullable=True,
        ),
        sa.Column("verification_count", sa.Integer(), server_default=sa.text("0"), nullable=False),
        sa.Column("dispute_count", sa.Integer(), server_default=sa.text("0"), nullable=False),
        sa.Column(
            "status",
            sa.String(length=20),
            server_default=sa.text("'unverified'"),
            nullable=False,
        ),
        sa.Column("source_external_id", sa.String(length=255), nullable=True),
        sa.Column("verification_code", sa.String(length=32), nullable=False),
        sa.Column(
            "response_status",
            sa.String(length=30),
            server_default=sa.text("'unassigned'"),
            nullable=False,
        ),
        sa.Column("ai_summary", sa.Text(), nullable=True),
        sa.Column("ai_embedding", Vector(dim=1536), nullable=True),
        sa.Column("is_active", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint(
            "severity >= 1 AND severity <= 4",
            name="ck_disaster_events_disaster_event_severity_range",
        ),
        sa.CheckConstraint(
            "status IN ('unverified', 'active', 'warning', 'monitoring', 'resolved', 'closed', 'false_alarm', 'archived')",
            name="ck_disaster_events_disaster_event_status",
        ),
        sa.CheckConstraint(
            "response_status IN ('unassigned', 'assigned', 'acknowledged', 'in_progress', 'resolved', 'closed', 'cancelled')",
            name="ck_disaster_events_disaster_event_response_status",
        ),
        sa.CheckConstraint(
            "confidence_score IS NULL OR (confidence_score >= 0 AND confidence_score <= 1)",
            name="ck_disaster_events_disaster_event_confidence_range",
        ),
        sa.CheckConstraint(
            "verification_count >= 0",
            name="ck_disaster_events_verification_count_nonnegative",
        ),
        sa.CheckConstraint(
            "dispute_count >= 0", name="ck_disaster_events_dispute_count_nonnegative"
        ),
        sa.CheckConstraint(
            "event_end IS NULL OR event_start IS NULL OR event_end >= event_start",
            name="ck_disaster_events_event_time_order",
        ),
        sa.ForeignKeyConstraint(
            ["category_id"],
            ["event_categories.id"],
            name="fk_disaster_events_category_id_event_categories",
            ondelete="RESTRICT",
        ),
        sa.ForeignKeyConstraint(
            ["source_id"],
            ["data_sources.id"],
            name="fk_disaster_events_source_id_data_sources",
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["raw_event_id"],
            ["raw_events.id"],
            name="fk_disaster_events_raw_event_id_raw_events",
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["district_id"],
            ["districts.id"],
            name="fk_disaster_events_district_id_districts",
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_disaster_events"),
        sa.UniqueConstraint("raw_event_id", name="uq_disaster_events_raw_event_id"),
        sa.UniqueConstraint("verification_code", name="uq_disaster_events_verification_code"),
        sa.UniqueConstraint(
            "source_id", "source_external_id", name="uq_disaster_events_source_external_id"
        ),
    )
    op.create_index("ix_disaster_events_category_id", "disaster_events", ["category_id"])
    op.create_index("ix_disaster_events_district_id", "disaster_events", ["district_id"])
    op.create_index("ix_disaster_events_source_id", "disaster_events", ["source_id"])
    op.create_index("ix_disaster_events_raw_event_id", "disaster_events", ["raw_event_id"])
    op.create_index(
        "ix_disaster_events_verification_code", "disaster_events", ["verification_code"]
    )
    op.create_index(
        "ix_disaster_events_source_external_id", "disaster_events", ["source_external_id"]
    )
    op.create_index(
        "ix_disaster_events_active_status_date",
        "disaster_events",
        ["is_active", "status", "event_date"],
    )
    op.create_index("ix_disaster_events_event_start", "disaster_events", ["event_start"])
    op.create_index(
        "ix_disaster_events_location_gist",
        "disaster_events",
        ["location"],
        postgresql_using="gist",
    )
    op.create_index(
        "ix_disaster_events_affected_area_gist",
        "disaster_events",
        ["affected_area"],
        postgresql_using="gist",
    )
    op.create_index(
        "ix_disaster_events_embedding_hnsw",
        "disaster_events",
        ["ai_embedding"],
        postgresql_using="hnsw",
        postgresql_ops={"ai_embedding": "vector_cosine_ops"},
    )

    op.create_table(
        "event_verifications",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("event_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("verifier_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("verifier_key", sa.String(length=128), nullable=True),
        sa.Column("verifier_name", sa.String(length=150), nullable=True),
        sa.Column(
            "status",
            sa.String(length=30),
            server_default=sa.text("'pending'"),
            nullable=False,
        ),
        sa.Column("confidence", sa.Numeric(precision=5, scale=4), nullable=True),
        sa.Column("method", sa.String(length=50), nullable=True),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("evidence_url", sa.String(length=1000), nullable=True),
        sa.Column(
            "evidence",
            postgresql.JSONB(astext_type=sa.Text()),
            server_default=sa.text("'{}'::jsonb"),
            nullable=False,
        ),
        sa.Column("is_primary", sa.Boolean(), server_default=sa.text("false"), nullable=False),
        sa.Column("verified_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint(
            "status IN ('pending', 'verified', 'rejected', 'needs_review', 'expired')",
            name="ck_event_verifications_status",
        ),
        sa.CheckConstraint(
            "confidence IS NULL OR (confidence >= 0 AND confidence <= 1)",
            name="ck_event_verifications_confidence_range",
        ),
        sa.ForeignKeyConstraint(
            ["event_id"],
            ["disaster_events.id"],
            name="fk_event_verifications_event_id_disaster_events",
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["verifier_id"],
            ["user_profiles.id"],
            name="fk_event_verifications_verifier_id_user_profiles",
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_event_verifications"),
        sa.UniqueConstraint(
            "event_id", "verifier_key", name="uq_event_verifications_event_verifier"
        ),
    )
    op.create_index(
        "ix_event_verifications_event_status", "event_verifications", ["event_id", "status"]
    )
    op.create_index(
        "ix_event_verifications_verifier_id", "event_verifications", ["verifier_id"]
    )
    op.create_index(
        "ix_event_verifications_verifier_key", "event_verifications", ["verifier_key"]
    )

    op.create_table(
        "subscriptions",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("phone", sa.String(length=20), nullable=True),
        sa.Column("plan", sa.String(length=20), server_default=sa.text("'free'"), nullable=False),
        sa.Column(
            "district_ids",
            postgresql.ARRAY(postgresql.UUID(as_uuid=True)),
            server_default=sa.text("'{}'::uuid[]"),
            nullable=False,
        ),
        sa.Column(
            "categories",
            postgresql.ARRAY(sa.Text()),
            server_default=sa.text("'{}'::text[]"),
            nullable=False,
        ),
        sa.Column(
            "channels",
            postgresql.ARRAY(sa.Text()),
            server_default=sa.text("ARRAY['sms']::text[]"),
            nullable=False,
        ),
        sa.Column("telegram_chat_id", sa.Text(), nullable=True),
        sa.Column("whatsapp_phone", sa.String(length=20), nullable=True),
        sa.Column(
            "channel_ids",
            postgresql.ARRAY(postgresql.UUID(as_uuid=True)),
            server_default=sa.text("'{}'::uuid[]"),
            nullable=False,
        ),
        sa.Column(
            "channel_preferences",
            postgresql.JSONB(astext_type=sa.Text()),
            server_default=sa.text("'{}'::jsonb"),
            nullable=False,
        ),
        sa.Column("email", sa.String(length=320), nullable=True),
        sa.Column("phone_number", sa.String(length=32), nullable=True),
        sa.Column("telegram_user_id", sa.String(length=128), nullable=True),
        sa.Column("whatsapp_number", sa.String(length=32), nullable=True),
        sa.Column("push_token", sa.String(length=1000), nullable=True),
        sa.Column(
            "preferred_language", sa.String(length=20), server_default=sa.text("'en'"), nullable=False
        ),
        sa.Column("min_severity", sa.String(length=20), server_default=sa.text("'2'"), nullable=False),
        sa.Column(
            "status", sa.String(length=30), server_default=sa.text("'pending'"), nullable=False
        ),
        sa.Column("is_active", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        sa.Column("external_reference", sa.String(length=255), nullable=True),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("last_notified_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("unsubscribed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint(
            "plan IN ('free', 'basic', 'pro', 'enterprise')",
            name="ck_subscriptions_subscription_plan",
        ),
        sa.CheckConstraint(
            "status IN ('pending', 'active', 'paused', 'cancelled', 'expired', 'suspended')",
            name="ck_subscriptions_subscription_status",
        ),
        sa.CheckConstraint(
            "min_severity IN ('1', '2', '3', '4', 'low', 'medium', 'high', 'critical')",
            name="ck_subscriptions_subscription_min_severity",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["user_profiles.id"],
            name="fk_subscriptions_user_id_user_profiles",
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_subscriptions"),
    )
    op.create_index("ix_subscriptions_user_status", "subscriptions", ["user_id", "status"])
    op.create_index("ix_subscriptions_expires_at", "subscriptions", ["expires_at"])

    op.create_table(
        "payments",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("subscription_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("phone", sa.String(length=20), nullable=True),
        sa.Column("tx_ref", sa.String(length=64), nullable=False),
        sa.Column("flw_ref", sa.String(length=128), nullable=True),
        sa.Column("flw_transaction_id", sa.Integer(), nullable=True),
        sa.Column("payment_link", sa.String(length=1000), nullable=True),
        sa.Column("amount_ugx", sa.Integer(), nullable=False),
        sa.Column("currency", sa.String(length=3), server_default=sa.text("'UGX'"), nullable=False),
        sa.Column(
            "payment_type",
            sa.String(length=40),
            server_default=sa.text("'mobile_money_uganda'"),
            nullable=False,
        ),
        sa.Column(
            "status", sa.String(length=30), server_default=sa.text("'pending'"), nullable=False
        ),
        sa.Column("plan", sa.String(length=20), nullable=False),
        sa.Column(
            "billing_period", sa.String(length=10), server_default=sa.text("'monthly'"), nullable=False
        ),
        sa.Column("period_start", sa.Date(), nullable=True),
        sa.Column("period_end", sa.Date(), nullable=True),
        sa.Column("webhook_payload", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column("idempotency_key", sa.String(length=128), nullable=True),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "provider",
            sa.String(length=50),
            server_default=sa.text("'flutterwave'"),
            nullable=False,
        ),
        sa.Column("provider_reference", sa.String(length=255), nullable=True),
        sa.Column(
            "amount",
            sa.Numeric(precision=12, scale=2),
            server_default=sa.text("0.00"),
            nullable=False,
        ),
        sa.Column("payment_method", sa.String(length=50), nullable=True),
        sa.Column("invoice_number", sa.String(length=100), nullable=True),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("failure_reason", sa.Text(), nullable=True),
        sa.Column(
            "metadata",
            postgresql.JSONB(astext_type=sa.Text()),
            server_default=sa.text("'{}'::jsonb"),
            nullable=False,
        ),
        sa.Column("amount_paid", sa.Numeric(precision=12, scale=2), nullable=True),
        sa.Column(
            "refunded_amount",
            sa.Numeric(precision=12, scale=2),
            server_default=sa.text("0.00"),
            nullable=False,
        ),
        sa.Column("paid_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("refunded_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("next_payment_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint("amount_ugx >= 0", name="ck_payments_amount_ugx_nonnegative"),
        sa.CheckConstraint("amount IS NULL OR amount >= 0", name="ck_payments_amount_nonnegative"),
        sa.CheckConstraint("currency ~ '^[A-Z]{3}$'", name="ck_payments_currency_format"),
        sa.CheckConstraint(
            "billing_period IN ('monthly', 'quarterly', 'annual', 'yearly')",
            name="ck_payments_billing_period_value",
        ),
        sa.CheckConstraint(
            "period_end IS NULL OR period_start IS NULL OR period_end >= period_start",
            name="ck_payments_billing_period_order",
        ),
        sa.CheckConstraint(
            "refunded_amount >= 0 AND refunded_amount <= amount_ugx",
            name="ck_payments_refunded_amount_range",
        ),
        sa.CheckConstraint(
            "status IN ('pending', 'processing', 'completed', 'paid', 'failed', 'cancelled', 'refunded', 'partially_refunded')",
            name="ck_payments_payment_status",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["user_profiles.id"],
            name="fk_payments_user_id_user_profiles",
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["subscription_id"],
            ["subscriptions.id"],
            name="fk_payments_subscription_id_subscriptions",
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_payments"),
        sa.UniqueConstraint("tx_ref", name="uq_payments_tx_ref"),
        sa.UniqueConstraint("flw_ref", name="uq_payments_flw_ref"),
        sa.UniqueConstraint("idempotency_key", name="uq_payments_idempotency_key"),
        sa.UniqueConstraint("invoice_number", name="uq_payments_invoice_number"),
    )
    op.create_index("ix_payments_user_status", "payments", ["user_id", "status"])
    op.create_index("ix_payments_subscription_id", "payments", ["subscription_id"])
    op.create_index(
        "ix_payments_provider_reference", "payments", ["provider", "provider_reference"]
    )
    op.create_index("ix_payments_paid_at", "payments", ["paid_at"])
    op.create_index("ix_payments_created_at", "payments", ["created_at"])

    op.create_table(
        "field_reports",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("event_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("district_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("category_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("reporter_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("moderated_by_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column(
            "severity", sa.String(length=20), server_default=sa.text("'medium'"), nullable=False
        ),
        sa.Column(
            "confidence",
            sa.Numeric(precision=5, scale=4),
            server_default=sa.text("1.0"),
            nullable=True,
        ),
        sa.Column(
            "status", sa.String(length=30), server_default=sa.text("'pending'"), nullable=False
        ),
        sa.Column("source", sa.String(length=30), server_default=sa.text("'web'"), nullable=False),
        sa.Column("source_external_id", sa.String(length=255), nullable=True),
        sa.Column(
            "location",
            Geometry(geometry_type="POINT", srid=4326, spatial_index=False),
            nullable=True,
        ),
        sa.Column("latitude", sa.Numeric(precision=10, scale=7), nullable=True),
        sa.Column("longitude", sa.Numeric(precision=10, scale=7), nullable=True),
        sa.Column("location_name", sa.String(length=255), nullable=True),
        sa.Column(
            "media_urls",
            postgresql.ARRAY(sa.Text()),
            server_default=sa.text("'{}'::text[]"),
            nullable=False,
        ),
        sa.Column(
            "attachments",
            postgresql.JSONB(astext_type=sa.Text()),
            server_default=sa.text("'{}'::jsonb"),
            nullable=False,
        ),
        sa.Column(
            "metadata",
            postgresql.JSONB(astext_type=sa.Text()),
            server_default=sa.text("'{}'::jsonb"),
            nullable=False,
        ),
        sa.Column("is_anonymous", sa.Boolean(), server_default=sa.text("false"), nullable=False),
        sa.Column("is_public", sa.Boolean(), server_default=sa.text("false"), nullable=False),
        sa.Column("reporter_name", sa.String(length=150), nullable=True),
        sa.Column("reporter_email", sa.String(length=320), nullable=True),
        sa.Column("reporter_phone", sa.String(length=32), nullable=True),
        sa.Column("submitted_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("moderated_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("moderation_notes", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint(
            "severity IN ('low', 'medium', 'high', 'critical')",
            name="ck_field_reports_severity",
        ),
        sa.CheckConstraint(
            "status IN ('pending', 'approved', 'rejected', 'flagged', 'published', 'withdrawn')",
            name="ck_field_reports_status",
        ),
        sa.CheckConstraint(
            "source IN ('web', 'mobile', 'telegram', 'sms', 'whatsapp', 'api', 'other')",
            name="ck_field_reports_source",
        ),
        sa.CheckConstraint(
            "confidence IS NULL OR (confidence >= 0 AND confidence <= 1)",
            name="ck_field_reports_confidence_range",
        ),
        sa.CheckConstraint(
            "latitude IS NULL OR (latitude >= -90 AND latitude <= 90)",
            name="ck_field_reports_latitude_range",
        ),
        sa.CheckConstraint(
            "longitude IS NULL OR (longitude >= -180 AND longitude <= 180)",
            name="ck_field_reports_longitude_range",
        ),
        sa.CheckConstraint(
            "(latitude IS NULL) = (longitude IS NULL)",
            name="ck_field_reports_coordinates_complete",
        ),
        sa.ForeignKeyConstraint(
            ["event_id"],
            ["disaster_events.id"],
            name="fk_field_reports_event_id_disaster_events",
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["district_id"],
            ["districts.id"],
            name="fk_field_reports_district_id_districts",
            ondelete="RESTRICT",
        ),
        sa.ForeignKeyConstraint(
            ["category_id"],
            ["event_categories.id"],
            name="fk_field_reports_category_id_event_categories",
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["reporter_id"],
            ["user_profiles.id"],
            name="fk_field_reports_reporter_id_user_profiles",
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["moderated_by_id"],
            ["user_profiles.id"],
            name="fk_field_reports_moderated_by_id_user_profiles",
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_field_reports"),
    )
    op.create_index("ix_field_reports_event_id", "field_reports", ["event_id"])
    op.create_index(
        "ix_field_reports_district_status", "field_reports", ["district_id", "status"]
    )
    op.create_index("ix_field_reports_reporter_id", "field_reports", ["reporter_id"])
    op.create_index("ix_field_reports_moderator_id", "field_reports", ["moderated_by_id"])
    op.create_index("ix_field_reports_submitted_at", "field_reports", ["submitted_at"])
    op.create_index(
        "ix_field_reports_location_gist", "field_reports", ["location"], postgresql_using="gist"
    )

    op.create_table(
        "weather_snapshots",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("district_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("data_source_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("observed_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("forecast_for", sa.DateTime(timezone=True), nullable=True),
        sa.Column("temperature_c", sa.Numeric(precision=6, scale=2), nullable=True),
        sa.Column("feels_like_c", sa.Numeric(precision=6, scale=2), nullable=True),
        sa.Column("temperature_min_c", sa.Numeric(precision=6, scale=2), nullable=True),
        sa.Column("temperature_max_c", sa.Numeric(precision=6, scale=2), nullable=True),
        sa.Column("humidity_percent", sa.Numeric(precision=5, scale=2), nullable=True),
        sa.Column("precipitation_mm", sa.Numeric(precision=8, scale=2), nullable=True),
        sa.Column("rain_mm", sa.Numeric(precision=8, scale=2), nullable=True),
        sa.Column("snowfall_mm", sa.Numeric(precision=8, scale=2), nullable=True),
        sa.Column("wind_speed_kmh", sa.Numeric(precision=7, scale=2), nullable=True),
        sa.Column("wind_direction_degrees", sa.Numeric(precision=6, scale=2), nullable=True),
        sa.Column("pressure_hpa", sa.Numeric(precision=7, scale=2), nullable=True),
        sa.Column("visibility_km", sa.Numeric(precision=7, scale=2), nullable=True),
        sa.Column("cloud_cover_percent", sa.Numeric(precision=5, scale=2), nullable=True),
        sa.Column("condition", sa.String(length=100), nullable=True),
        sa.Column("weather_code", sa.String(length=50), nullable=True),
        sa.Column(
            "source", sa.String(length=50), server_default=sa.text("'open-meteo'"), nullable=False
        ),
        sa.Column("model", sa.String(length=100), nullable=True),
        sa.Column(
            "location",
            Geometry(geometry_type="POINT", srid=4326, spatial_index=False),
            nullable=True,
        ),
        sa.Column(
            "raw_data",
            postgresql.JSONB(astext_type=sa.Text()),
            server_default=sa.text("'{}'::jsonb"),
            nullable=False,
        ),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint(
            "temperature_c IS NULL OR (temperature_c >= -100 AND temperature_c <= 80)",
            name="ck_weather_snapshots_temperature_range",
        ),
        sa.CheckConstraint(
            "humidity_percent IS NULL OR (humidity_percent >= 0 AND humidity_percent <= 100)",
            name="ck_weather_snapshots_humidity_range",
        ),
        sa.CheckConstraint(
            "precipitation_mm IS NULL OR precipitation_mm >= 0",
            name="ck_weather_snapshots_precipitation_nonnegative",
        ),
        sa.CheckConstraint(
            "wind_speed_kmh IS NULL OR wind_speed_kmh >= 0",
            name="ck_weather_snapshots_wind_speed_nonnegative",
        ),
        sa.CheckConstraint(
            "wind_direction_degrees IS NULL OR (wind_direction_degrees >= 0 AND wind_direction_degrees <= 360)",
            name="ck_weather_snapshots_wind_direction_range",
        ),
        sa.CheckConstraint(
            "cloud_cover_percent IS NULL OR (cloud_cover_percent >= 0 AND cloud_cover_percent <= 100)",
            name="ck_weather_snapshots_cloud_cover_range",
        ),
        sa.ForeignKeyConstraint(
            ["district_id"],
            ["districts.id"],
            name="fk_weather_snapshots_district_id_districts",
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["data_source_id"],
            ["data_sources.id"],
            name="fk_weather_snapshots_data_source_id_data_sources",
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_weather_snapshots"),
        sa.UniqueConstraint(
            "district_id", "observed_at", "source", name="uq_weather_snapshots_observation"
        ),
    )
    op.create_index(
        "ix_weather_snapshots_district_observed", "weather_snapshots", ["district_id", "observed_at"]
    )
    op.create_index("ix_weather_snapshots_observed_at", "weather_snapshots", ["observed_at"])
    op.create_index(
        "ix_weather_snapshots_location_gist",
        "weather_snapshots",
        ["location"],
        postgresql_using="gist",
    )

    op.create_table(
        "district_forecasts",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("district_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("forecast_date", sa.Date(), nullable=False),
        sa.Column("generated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("valid_from", sa.DateTime(timezone=True), nullable=True),
        sa.Column("valid_until", sa.DateTime(timezone=True), nullable=True),
        sa.Column("severity", sa.String(length=20), server_default=sa.text("'low'"), nullable=False),
        sa.Column("risk_level", sa.String(length=20), server_default=sa.text("'low'"), nullable=False),
        sa.Column("confidence", sa.Numeric(precision=5, scale=4), nullable=True),
        sa.Column("temperature_min_c", sa.Numeric(precision=6, scale=2), nullable=True),
        sa.Column("temperature_max_c", sa.Numeric(precision=6, scale=2), nullable=True),
        sa.Column("precipitation_mm", sa.Numeric(precision=8, scale=2), nullable=True),
        sa.Column("precipitation_probability", sa.Numeric(precision=5, scale=2), nullable=True),
        sa.Column("wind_speed_kmh", sa.Numeric(precision=7, scale=2), nullable=True),
        sa.Column("flood_probability", sa.Numeric(precision=5, scale=2), nullable=True),
        sa.Column("landslide_probability", sa.Numeric(precision=5, scale=2), nullable=True),
        sa.Column("condition", sa.String(length=100), nullable=True),
        sa.Column("summary", sa.Text(), nullable=True),
        sa.Column(
            "source", sa.String(length=50), server_default=sa.text("'open-meteo'"), nullable=False
        ),
        sa.Column(
            "model", sa.String(length=100), server_default=sa.text("'default'"), nullable=False
        ),
        sa.Column(
            "forecast_data",
            postgresql.JSONB(astext_type=sa.Text()),
            server_default=sa.text("'{}'::jsonb"),
            nullable=False,
        ),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint(
            "severity IN ('low', 'medium', 'high', 'critical')",
            name="ck_district_forecasts_severity",
        ),
        sa.CheckConstraint(
            "risk_level IN ('low', 'moderate', 'elevated', 'high', 'critical')",
            name="ck_district_forecasts_risk_level",
        ),
        sa.CheckConstraint(
            "confidence IS NULL OR (confidence >= 0 AND confidence <= 1)",
            name="ck_district_forecasts_confidence_range",
        ),
        sa.CheckConstraint(
            "precipitation_mm IS NULL OR precipitation_mm >= 0",
            name="ck_district_forecasts_precipitation_nonnegative",
        ),
        sa.CheckConstraint(
            "precipitation_probability IS NULL OR (precipitation_probability >= 0 AND precipitation_probability <= 100)",
            name="ck_district_forecasts_precipitation_probability_range",
        ),
        sa.CheckConstraint(
            "flood_probability IS NULL OR (flood_probability >= 0 AND flood_probability <= 100)",
            name="ck_district_forecasts_flood_probability_range",
        ),
        sa.CheckConstraint(
            "landslide_probability IS NULL OR (landslide_probability >= 0 AND landslide_probability <= 100)",
            name="ck_district_forecasts_landslide_probability_range",
        ),
        sa.CheckConstraint(
            "temperature_min_c IS NULL OR temperature_max_c IS NULL OR temperature_min_c <= temperature_max_c",
            name="ck_district_forecasts_temperature_order",
        ),
        sa.CheckConstraint(
            "valid_until IS NULL OR valid_from IS NULL OR valid_until >= valid_from",
            name="ck_district_forecasts_validity_order",
        ),
        sa.ForeignKeyConstraint(
            ["district_id"],
            ["districts.id"],
            name="fk_district_forecasts_district_id_districts",
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_district_forecasts"),
        sa.UniqueConstraint(
            "district_id", "forecast_date", "model", name="uq_district_forecasts_day_model"
        ),
    )
    op.create_index(
        "ix_district_forecasts_district_date", "district_forecasts", ["district_id", "forecast_date"]
    )
    op.create_index("ix_district_forecasts_generated_at", "district_forecasts", ["generated_at"])

    op.create_table(
        "district_risk_scores",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("district_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column(
            "risk_score", sa.Numeric(precision=5, scale=2), server_default=sa.text("0.0"), nullable=False
        ),
        sa.Column("risk_level", sa.String(length=20), server_default=sa.text("'low'"), nullable=False),
        sa.Column("confidence", sa.Numeric(precision=5, scale=4), nullable=True),
        sa.Column("calculated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("valid_until", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "source", sa.String(length=50), server_default=sa.text("'risk-engine'"), nullable=False
        ),
        sa.Column("model", sa.String(length=100), nullable=True),
        sa.Column(
            "factors",
            postgresql.JSONB(astext_type=sa.Text()),
            server_default=sa.text("'{}'::jsonb"),
            nullable=False,
        ),
        sa.Column("explanation", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint(
            "risk_score >= 0 AND risk_score <= 100", name="ck_district_risk_scores_risk_score_range"
        ),
        sa.CheckConstraint(
            "risk_level IN ('low', 'moderate', 'elevated', 'high', 'critical')",
            name="ck_district_risk_scores_risk_level",
        ),
        sa.CheckConstraint(
            "confidence IS NULL OR (confidence >= 0 AND confidence <= 1)",
            name="ck_district_risk_scores_confidence_range",
        ),
        sa.ForeignKeyConstraint(
            ["district_id"],
            ["districts.id"],
            name="fk_district_risk_scores_district_id_districts",
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_district_risk_scores"),
        sa.UniqueConstraint(
            "district_id", "calculated_at", name="uq_district_risk_scores_calculated_at"
        ),
    )
    op.create_index(
        "ix_district_risk_scores_district_calculated",
        "district_risk_scores",
        ["district_id", "calculated_at"],
    )
    op.create_index("ix_district_risk_scores_level", "district_risk_scores", ["risk_level"])

    op.create_table(
        "notification_queue",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("event_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("subscription_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("channel", sa.String(length=30), nullable=False),
        sa.Column("recipient", sa.String(length=320), nullable=False),
        sa.Column("dedupe_key", sa.String(length=255), nullable=False),
        sa.Column(
            "payload",
            postgresql.JSONB(astext_type=sa.Text()),
            server_default=sa.text("'{}'::jsonb"),
            nullable=False,
        ),
        sa.Column(
            "status", sa.String(length=30), server_default=sa.text("'pending'"), nullable=False
        ),
        sa.Column("priority", sa.Integer(), server_default=sa.text("0"), nullable=False),
        sa.Column("attempts", sa.Integer(), server_default=sa.text("0"), nullable=False),
        sa.Column("max_attempts", sa.Integer(), server_default=sa.text("3"), nullable=False),
        sa.Column("available_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("locked_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("locked_by", sa.String(length=255), nullable=True),
        sa.Column("sent_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("failed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("provider_message_id", sa.String(length=255), nullable=True),
        sa.Column("last_error", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint(
            "channel IN ('email', 'sms', 'whatsapp', 'telegram', 'push', 'webhook', 'in_app')",
            name="ck_notification_queue_channel",
        ),
        sa.CheckConstraint(
            "status IN ('pending', 'processing', 'sent', 'delivered', 'failed', 'cancelled', 'dead_letter')",
            name="ck_notification_queue_status",
        ),
        sa.CheckConstraint(
            "priority >= -10 AND priority <= 10", name="ck_notification_queue_priority_range"
        ),
        sa.CheckConstraint("attempts >= 0", name="ck_notification_queue_attempts_nonnegative"),
        sa.CheckConstraint("max_attempts > 0", name="ck_notification_queue_max_attempts_positive"),
        sa.CheckConstraint(
            "attempts <= max_attempts", name="ck_notification_queue_attempts_within_max"
        ),
        sa.ForeignKeyConstraint(
            ["event_id"],
            ["disaster_events.id"],
            name="fk_notification_queue_event_id_disaster_events",
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["subscription_id"],
            ["subscriptions.id"],
            name="fk_notification_queue_subscription_id_subscriptions",
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["user_profiles.id"],
            name="fk_notification_queue_user_id_user_profiles",
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_notification_queue"),
        sa.UniqueConstraint("dedupe_key", name="uq_notification_queue_dedupe_key"),
        sa.UniqueConstraint(
            "event_id",
            "subscription_id",
            "channel",
            "recipient",
            name="uq_notification_queue_fanout",
        ),
    )
    op.create_index(
        "ix_notification_queue_pending", "notification_queue", ["status", "available_at"]
    )
    op.create_index("ix_notification_queue_event_id", "notification_queue", ["event_id"])
    op.create_index(
        "ix_notification_queue_subscription_id", "notification_queue", ["subscription_id"]
    )
    op.create_index("ix_notification_queue_user_id", "notification_queue", ["user_id"])

    op.create_table(
        "notification_logs",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("queue_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("event_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("subscription_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("channel", sa.String(length=30), nullable=False),
        sa.Column("recipient", sa.String(length=320), nullable=False),
        sa.Column("dedupe_key", sa.String(length=255), nullable=False),
        sa.Column(
            "status", sa.String(length=30), server_default=sa.text("'queued'"), nullable=False
        ),
        sa.Column("attempt", sa.Integer(), server_default=sa.text("1"), nullable=False),
        sa.Column("payload_hash", sa.String(length=128), nullable=True),
        sa.Column("provider_message_id", sa.String(length=255), nullable=True),
        sa.Column(
            "provider_response",
            postgresql.JSONB(astext_type=sa.Text()),
            server_default=sa.text("'{}'::jsonb"),
            nullable=False,
        ),
        sa.Column("error_message", sa.Text(), nullable=True),
        sa.Column("sent_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("delivered_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("read_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint(
            "channel IN ('email', 'sms', 'whatsapp', 'telegram', 'push', 'webhook', 'in_app')",
            name="ck_notification_logs_channel",
        ),
        sa.CheckConstraint(
            "status IN ('queued', 'sending', 'sent', 'delivered', 'failed', 'skipped', 'bounced')",
            name="ck_notification_logs_status",
        ),
        sa.CheckConstraint("attempt >= 1", name="ck_notification_logs_attempt_positive"),
        sa.ForeignKeyConstraint(
            ["queue_id"],
            ["notification_queue.id"],
            name="fk_notification_logs_queue_id_notification_queue",
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["event_id"],
            ["disaster_events.id"],
            name="fk_notification_logs_event_id_disaster_events",
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["subscription_id"],
            ["subscriptions.id"],
            name="fk_notification_logs_subscription_id_subscriptions",
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["user_profiles.id"],
            name="fk_notification_logs_user_id_user_profiles",
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_notification_logs"),
        sa.UniqueConstraint("dedupe_key", name="uq_notification_logs_dedupe_key"),
    )
    op.create_index("ix_notification_logs_event_id", "notification_logs", ["event_id"])
    op.create_index(
        "ix_notification_logs_subscription_id", "notification_logs", ["subscription_id"]
    )
    op.create_index("ix_notification_logs_user_id", "notification_logs", ["user_id"])
    op.create_index(
        "ix_notification_logs_status_created", "notification_logs", ["status", "created_at"]
    )
    op.create_index("ix_notification_logs_sent_at", "notification_logs", ["sent_at"])

    op.create_table(
        "response_assignments",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("event_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("assignee_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("assigned_by_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("team", sa.String(length=150), nullable=True),
        sa.Column("organization", sa.String(length=255), nullable=True),
        sa.Column(
            "status", sa.String(length=30), server_default=sa.text("'assigned'"), nullable=False
        ),
        sa.Column("priority", sa.Integer(), server_default=sa.text("0"), nullable=False),
        sa.Column("assigned_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("acknowledged_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("due_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("completion_notes", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint(
            "status IN ('assigned', 'acknowledged', 'in_progress', 'on_hold', 'completed', 'cancelled')",
            name="ck_response_assignments_status",
        ),
        sa.CheckConstraint(
            "priority >= 0 AND priority <= 10", name="ck_response_assignments_priority_range"
        ),
        sa.ForeignKeyConstraint(
            ["event_id"],
            ["disaster_events.id"],
            name="fk_response_assignments_event_id_disaster_events",
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["assignee_id"],
            ["user_profiles.id"],
            name="fk_response_assignments_assignee_id_user_profiles",
            ondelete="RESTRICT",
        ),
        sa.ForeignKeyConstraint(
            ["assigned_by_id"],
            ["user_profiles.id"],
            name="fk_response_assignments_assigned_by_id_user_profiles",
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_response_assignments"),
        sa.UniqueConstraint(
            "event_id", "assignee_id", name="uq_response_assignments_event_assignee"
        ),
    )
    op.create_index(
        "ix_response_assignments_assignee_status",
        "response_assignments",
        ["assignee_id", "status"],
    )
    op.create_index(
        "ix_response_assignments_event_status", "response_assignments", ["event_id", "status"]
    )
    op.create_index("ix_response_assignments_due_at", "response_assignments", ["due_at"])

    op.create_table(
        "api_keys",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("key_id", sa.String(length=64), nullable=False),
        sa.Column("name", sa.String(length=150), nullable=False),
        sa.Column("key_prefix", sa.String(length=32), nullable=False),
        sa.Column("key_hash", sa.String(length=255), nullable=False),
        sa.Column("tier", sa.String(length=30), server_default=sa.text("'free'"), nullable=False),
        sa.Column(
            "scopes",
            postgresql.ARRAY(sa.String(length=100)),
            server_default=sa.text("'{}'::varchar[]"),
            nullable=False,
        ),
        sa.Column(
            "limits",
            postgresql.JSONB(astext_type=sa.Text()),
            server_default=sa.text("'{}'::jsonb"),
            nullable=False,
        ),
        sa.Column(
            "rate_limit_per_minute", sa.Integer(), server_default=sa.text("60"), nullable=False
        ),
        sa.Column("rate_limit_per_day", sa.Integer(), nullable=True),
        sa.Column("monthly_quota", sa.Integer(), nullable=True),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("last_used_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("last_used_ip", sa.String(length=64), nullable=True),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("is_active", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint(
            "tier IN ('free', 'basic', 'pro', 'professional', 'enterprise', 'admin')",
            name="ck_api_keys_tier",
        ),
        sa.CheckConstraint(
            "rate_limit_per_minute > 0", name="ck_api_keys_rate_limit_positive"
        ),
        sa.CheckConstraint(
            "rate_limit_per_day IS NULL OR rate_limit_per_day > 0",
            name="ck_api_keys_daily_rate_limit_positive",
        ),
        sa.CheckConstraint(
            "monthly_quota IS NULL OR monthly_quota > 0",
            name="ck_api_keys_monthly_quota_positive",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["user_profiles.id"],
            name="fk_api_keys_user_id_user_profiles",
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_api_keys"),
        sa.UniqueConstraint("key_id", name="uq_api_keys_key_id"),
        sa.UniqueConstraint("key_hash", name="uq_api_keys_key_hash"),
    )
    op.create_index("ix_api_keys_user_active", "api_keys", ["user_id", "is_active"])
    op.create_index("ix_api_keys_prefix", "api_keys", ["key_prefix"])
    op.create_index("ix_api_keys_expires_at", "api_keys", ["expires_at"])

    event_categories = sa.table(
        "event_categories",
        sa.column("id", postgresql.UUID(as_uuid=True)),
        sa.column("name", sa.String()),
        sa.column("slug", sa.String()),
        sa.column("description", sa.Text()),
        sa.column("color", sa.String()),
    )
    op.bulk_insert(
        event_categories,
        [
            {
                "id": PythonUUID("10000000-0000-0000-0000-000000000001"),
                "name": "Flood",
                "slug": "flood",
                "description": "Water overflowing",
                "color": "#2563eb",
            },
            {
                "id": PythonUUID("10000000-0000-0000-0000-000000000002"),
                "name": "Landslide",
                "slug": "landslide",
                "description": "Slope failure or mass movement",
                "color": "#a16207",
            },
            {
                "id": PythonUUID("10000000-0000-0000-0000-000000000003"),
                "name": "Storm",
                "slug": "storm",
                "description": "Severe wind, rain, or lightning",
                "color": "#7c3aed",
            },
            {
                "id": PythonUUID("10000000-0000-0000-0000-000000000004"),
                "name": "Drought",
                "slug": "drought",
                "description": "Extended water or food insecurity",
                "color": "#ea580c",
            },
            {
                "id": PythonUUID("10000000-0000-0000-0000-000000000005"),
                "name": "Wildfire",
                "slug": "wildfire",
                "description": "Uncontrolled fire",
                "color": "#dc2626",
            },
            {
                "id": PythonUUID("10000000-0000-0000-0000-000000000006"),
                "name": "Disease outbreak",
                "slug": "disease_outbreak",
                "description": "Public-health emergency",
                "color": "#059669",
            },
            {
                "id": PythonUUID("10000000-0000-0000-0000-000000000007"),
                "name": "Food insecurity",
                "slug": "food_insecurity",
                "description": "Food access or supply emergency",
                "color": "#ca8a04",
            },
            {
                "id": PythonUUID("10000000-0000-0000-0000-000000000008"),
                "name": "Infrastructure failure",
                "slug": "infrastructure_failure",
                "description": "Critical public infrastructure disruption",
                "color": "#475569",
            },
            {
                "id": PythonUUID("10000000-0000-0000-0000-000000000009"),
                "name": "Other",
                "slug": "other",
                "description": "Other verified incident",
                "color": "#64748b",
            },
        ],
    )


def downgrade() -> None:
    op.drop_table("api_keys")
    op.drop_table("response_assignments")
    op.drop_table("notification_logs")
    op.drop_table("notification_queue")
    op.drop_table("district_risk_scores")
    op.drop_table("district_forecasts")
    op.drop_table("weather_snapshots")
    op.drop_table("field_reports")
    op.drop_table("payments")
    op.drop_table("subscriptions")
    op.drop_table("event_verifications")
    op.drop_table("disaster_events")
    op.drop_table("raw_events")
    op.drop_table("data_sources")
    op.drop_table("districts")
    op.drop_table("event_categories")
    op.drop_table("user_profiles")
    # Extensions are intentionally retained because they may be shared by
    # other applications in the same PostgreSQL database.
