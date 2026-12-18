"""Immutable-ish delivery attempts and notification audit records."""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Any
import uuid

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Integer,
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
    from app.models.disaster_event import DisasterEvent
    from app.models.notification_queue import NotificationQueue
    from app.models.subscription import Subscription
    from app.models.user_profile import UserProfile


class NotificationLog(Base):
    """An auditable attempt to deliver a queued notification."""

    __tablename__ = "notification_logs"
    __table_args__ = (
        UniqueConstraint("dedupe_key", name="uq_notification_logs_dedupe_key"),
        CheckConstraint(
            "channel IN ('email', 'sms', 'whatsapp', 'telegram', 'push', 'webhook', 'in_app')",
            name="channel",
        ),
        CheckConstraint(
            "status IN ('queued', 'sending', 'sent', 'delivered', 'failed', 'skipped', 'bounced')",
            name="status",
        ),
        CheckConstraint("attempt >= 1", name="attempt_positive"),
        Index("ix_notification_logs_event_id", "event_id"),
        Index("ix_notification_logs_subscription_id", "subscription_id"),
        Index("ix_notification_logs_user_id", "user_id"),
        Index("ix_notification_logs_status_created", "status", "created_at"),
        Index("ix_notification_logs_sent_at", "sent_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=new_uuid
    )
    queue_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("notification_queue.id", ondelete="CASCADE"),
        nullable=False,
    )
    event_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("disaster_events.id", ondelete="CASCADE"),
        nullable=True,
    )
    subscription_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("subscriptions.id", ondelete="CASCADE"),
        nullable=False,
    )
    user_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("user_profiles.id", ondelete="CASCADE"),
        nullable=True,
    )
    channel: Mapped[str] = mapped_column(String(30), nullable=False)
    recipient: Mapped[str] = mapped_column(String(320), nullable=False)
    dedupe_key: Mapped[str] = mapped_column(String(255), nullable=False)
    status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="queued", server_default=text("'queued'")
    )
    attempt: Mapped[int] = mapped_column(
        Integer, nullable=False, default=1, server_default=text("1")
    )
    payload_hash: Mapped[str | None] = mapped_column(String(128), nullable=True)
    provider_message_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    provider_response: Mapped[dict[str, Any]] = mapped_column(
        JSONB, nullable=False, default=dict, server_default=text("'{}'::jsonb")
    )
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    sent_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    delivered_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    read_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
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

    queue: Mapped["NotificationQueue"] = relationship(
        "NotificationQueue",
        back_populates="logs",
        foreign_keys=[queue_id],
        lazy="raise",
    )
    event: Mapped["DisasterEvent | None"] = relationship(
        "DisasterEvent", back_populates="notification_logs", foreign_keys=[event_id], lazy="selectin"
    )
    subscription: Mapped["Subscription"] = relationship(
        "Subscription", back_populates="notification_logs", foreign_keys=[subscription_id], lazy="selectin"
    )
    user: Mapped["UserProfile | None"] = relationship(
        "UserProfile", back_populates="notification_logs", foreign_keys=[user_id], lazy="selectin"
    )

    delivery_status = synonym("status")
    idempotency_key = synonym("dedupe_key")

    def __repr__(self) -> str:
        return f"<NotificationLog {self.channel}:{self.status}>"
