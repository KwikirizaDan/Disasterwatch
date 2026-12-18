"""Allow phone-only (SuperTokens passwordless) user profiles without an email.

Revision ID: 0002_phone_login_profiles
Revises: 0001_initial_schema
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0002_phone_login_profiles"
down_revision: str | None = "0001_initial_schema"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.alter_column("user_profiles", "email", existing_type=sa.String(320), nullable=True)
    # Every profile must still be identifiable: by email or by an external login.
    op.create_check_constraint(
        op.f("ck_user_profiles_email_or_identity"),
        "user_profiles",
        "email IS NOT NULL OR (auth_provider IS NOT NULL AND auth_subject IS NOT NULL)",
    )


def downgrade() -> None:
    # Fails if phone-only profiles exist; remove or give them emails first.
    op.drop_constraint(op.f("ck_user_profiles_email_or_identity"), "user_profiles", type_="check")
    op.alter_column("user_profiles", "email", existing_type=sa.String(320), nullable=False)
