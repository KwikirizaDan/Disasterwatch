"""Notification subscriptions and per-channel delivery preferences."""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Any
import uuid

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    String,
    Text,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import ARRAY, JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship, synonym

from app.db.base import Base
from app.models._common import new_uuid, utcnow

if TYPE_CHECKING:
    from app.models.notification_log import NotificationLog
    from app.models.notification_queue import NotificationQueue
    from app.models.payment import Payment
    from app.models.user_profile import UserProfile


class Subscription(Base):
    """A user's district/category/channel alert subscription."""

    __tablename__ = "subscriptions"
    __table_args__ = (
        CheckConstraint(
            "plan IN ('free', 'basic', 'pro', 'enterprise')", name="subscription_plan"
        ),
        CheckConstraint(
            "status IN ('pending', 'active', 'paused', 'cancelled', 'expired', 'suspended')",
            name="subscription_status",
        ),
        CheckConstraint(
            "min_severity IN ('1', '2', '3', '4', 'low', 'medium', 'high', 'critical')",
            name="subscription_min_severity",
        ),
        Index("ix_subscriptions_user_status", "user_id", "status"),
        Index("ix_subscriptions_expires_at", "expires_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=new_uuid
    )
    user_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("user_profiles.id", ondelete="SET NULL"),
        nullable=True,
    )
    phone: Mapped[str | None] = mapped_column(String(20), nullable=True)
    plan: Mapped[str] = mapped_column(
        String(20), nullable=False, default="free", server_default=text("'free'")
    )
    district_ids: Mapped[list[uuid.UUID]] = mapped_column(
        ARRAY(UUID(as_uuid=True)),
        nullable=False,
        default=list,
        server_default=text("'{}'::uuid[]"),
    )
    categories: Mapped[list[str]] = mapped_column(
        ARRAY(Text), nullable=False, default=list, server_default=text("'{}'::text[]")
    )
    channels: Mapped[list[str]] = mapped_column(
        ARRAY(Text),
        nullable=False,
        default=lambda: ["sms"],
        server_default=text("ARRAY['sms']::text[]"),
    )
    telegram_chat_id: Mapped[str | None] = mapped_column(Text, nullable=True)
    whatsapp_phone: Mapped[str | None] = mapped_column(String(20), nullable=True)

    # Additional delivery endpoints and provider metadata.
    channel_ids: Mapped[list[uuid.UUID]] = mapped_column(
        ARRAY(UUID(as_uuid=True)),
        nullable=False,
        default=list,
        server_default=text("'{}'::uuid[]"),
    )
    channel_preferences: Mapped[dict[str, Any]] = mapped_column(
        JSONB, nullable=False, default=dict, server_default=text("'{}'::jsonb")
    )
    email: Mapped[str | None] = mapped_column(String(320), nullable=True)
    phone_number: Mapped[str | None] = mapped_column(String(32), nullable=True)
    telegram_user_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    whatsapp_number: Mapped[str | None] = mapped_column(String(32), nullable=True)
    push_token: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    preferred_language: Mapped[str] = mapped_column(
        String(20), nullable=False, default="en", server_default=text("'en'")
    )
    min_severity: Mapped[str] = mapped_column(
        String(20), nullable=False, default="2", server_default=text("'2'")
    )
    status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="pending", server_default=text("'pending'")
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default=text("true")
    )
    external_reference: Mapped[str | None] = mapped_column(String(255), nullable=True)
    expires_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    last_notified_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    unsubscribed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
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

    user: Mapped["UserProfile | None"] = relationship(
        "UserProfile",
        back_populates="subscriptions",
        foreign_keys=[user_id],
        lazy="raise",
    )
    payments: Mapped[list["Payment"]] = relationship(
        "Payment",
        back_populates="subscription",
        foreign_keys="Payment.subscription_id",
        lazy="raise",
    )
    notification_queue: Mapped[list["NotificationQueue"]] = relationship(
        "NotificationQueue",
        back_populates="subscription",
        foreign_keys="NotificationQueue.subscription_id",
        lazy="raise",
    )
    notification_logs: Mapped[list["NotificationLog"]] = relationship(
        "NotificationLog",
        back_populates="subscription",
        foreign_keys="NotificationLog.subscription_id",
        lazy="raise",
    )

    category_ids = synonym("categories")
    district_uuids = synonym("district_ids")
    channel_names = synonym("channels")
    active = synonym("is_active")

    def __repr__(self) -> str:
        return f"<Subscription {self.id}:{self.status}>"
