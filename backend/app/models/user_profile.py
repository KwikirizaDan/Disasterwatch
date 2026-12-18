"""Application user profiles and authorization relationships."""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Any
import uuid

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    Index,
    String,
    Text,
    UniqueConstraint,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship, synonym

from app.db.base import Base
from app.models._common import new_uuid, utcnow

if TYPE_CHECKING:
    from app.models.api_key import APIKey
    from app.models.event_verification import EventVerification
    from app.models.field_report import FieldReport
    from app.models.notification_log import NotificationLog
    from app.models.notification_queue import NotificationQueue
    from app.models.payment import Payment
    from app.models.response_assignment import ResponseAssignment
    from app.models.subscription import Subscription


class UserProfile(Base):
    """A user record keyed by a UUID and optional external identity."""

    __tablename__ = "user_profiles"
    __table_args__ = (
        CheckConstraint(
            "role IN ('admin', 'responder', 'reporter', 'viewer', 'subscriber', "
            "'analyst', 'moderator', 'user')",
            name="ck_user_profiles_user_role",
        ),
        UniqueConstraint(
            "auth_provider", "auth_subject", name="uq_user_profiles_external_identity"
        ),
        CheckConstraint(
            "email IS NOT NULL OR (auth_provider IS NOT NULL AND auth_subject IS NOT NULL)",
            name="email_or_identity",
        ),
        Index("ix_user_profiles_role_active", "role", "is_active"),
        Index("ix_user_profiles_last_login_at", "last_login_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=new_uuid
    )
    # NULL for phone-only (passwordless) users; the phone stays in SuperTokens.
    email: Mapped[str | None] = mapped_column(String(320), nullable=True, unique=True)
    full_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    role: Mapped[str] = mapped_column(
        String(30), nullable=False, default="viewer", server_default=text("'viewer'")
    )
    phone: Mapped[str | None] = mapped_column(String(32), nullable=True)
    organization: Mapped[str | None] = mapped_column(String(255), nullable=True)
    avatar_url: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    bio: Mapped[str | None] = mapped_column(Text, nullable=True)
    password_hash: Mapped[str | None] = mapped_column(String(512), nullable=True)
    auth_provider: Mapped[str | None] = mapped_column(String(50), nullable=True)
    auth_subject: Mapped[str | None] = mapped_column(String(255), nullable=True)
    locale: Mapped[str] = mapped_column(
        String(20), nullable=False, default="en", server_default=text("'en'")
    )
    timezone: Mapped[str] = mapped_column(
        String(64), nullable=False, default="UTC", server_default=text("'UTC'")
    )
    notification_preferences: Mapped[dict[str, Any]] = mapped_column(
        JSONB, nullable=False, default=dict, server_default=text("'{}'::jsonb")
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default=text("true")
    )
    email_verified: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, server_default=text("false")
    )
    email_verified_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    last_login_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    disabled_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=utcnow,
        server_default=func.now(),
        onupdate=func.now(),
    )

    verifications: Mapped[list["EventVerification"]] = relationship(
        "EventVerification",
        back_populates="verifier",
        foreign_keys="EventVerification.verifier_id",
        lazy="raise",
    )
    field_reports: Mapped[list["FieldReport"]] = relationship(
        "FieldReport",
        back_populates="reporter",
        foreign_keys="FieldReport.reporter_id",
        lazy="raise",
    )
    moderated_reports: Mapped[list["FieldReport"]] = relationship(
        "FieldReport",
        back_populates="moderator",
        foreign_keys="FieldReport.moderated_by_id",
        lazy="raise",
    )
    response_assignments: Mapped[list["ResponseAssignment"]] = relationship(
        "ResponseAssignment",
        back_populates="assignee",
        foreign_keys="ResponseAssignment.assignee_id",
        lazy="raise",
    )
    assigned_responses: Mapped[list["ResponseAssignment"]] = relationship(
        "ResponseAssignment",
        back_populates="assigned_by",
        foreign_keys="ResponseAssignment.assigned_by_id",
        lazy="raise",
    )
    subscriptions: Mapped[list["Subscription"]] = relationship(
        "Subscription",
        back_populates="user",
        foreign_keys="Subscription.user_id",
        lazy="raise",
    )
    payments: Mapped[list["Payment"]] = relationship(
        "Payment",
        back_populates="user",
        foreign_keys="Payment.user_id",
        lazy="raise",
    )
    queued_notifications: Mapped[list["NotificationQueue"]] = relationship(
        "NotificationQueue",
        back_populates="user",
        foreign_keys="NotificationQueue.user_id",
        lazy="raise",
    )
    notification_logs: Mapped[list["NotificationLog"]] = relationship(
        "NotificationLog",
        back_populates="user",
        foreign_keys="NotificationLog.user_id",
        lazy="raise",
    )
    api_keys: Mapped[list["APIKey"]] = relationship(
        "APIKey",
        back_populates="user",
        foreign_keys="APIKey.user_id",
        lazy="raise",
    )

    name = synonym("full_name")
    is_verified = synonym("email_verified")

    def __repr__(self) -> str:
        return f"<UserProfile {self.id}:{self.email}>"
