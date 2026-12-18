"""Durable notification fan-out queue."""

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
    from app.models.notification_log import NotificationLog
    from app.models.subscription import Subscription
    from app.models.user_profile import UserProfile


class NotificationQueue(Base):
    """One channel/recipient delivery item, safe to retry and deduplicate."""

    __tablename__ = "notification_queue"
    __table_args__ = (
        UniqueConstraint("dedupe_key", name="uq_notification_queue_dedupe_key"),
        UniqueConstraint(
            "event_id",
            "subscription_id",
            "channel",
            "recipient",
            name="uq_notification_queue_fanout",
        ),
        CheckConstraint(
            "channel IN ('email', 'sms', 'whatsapp', 'telegram', 'push', 'webhook', 'in_app')",
            name="channel",
        ),
        CheckConstraint(
            "status IN ('pending', 'processing', 'sent', 'delivered', 'failed', 'cancelled', 'dead_letter')",
            name="status",
        ),
        CheckConstraint("priority >= -10 AND priority <= 10", name="priority_range"),
        CheckConstraint("attempts >= 0", name="attempts_nonnegative"),
        CheckConstraint("max_attempts > 0", name="max_attempts_positive"),
        CheckConstraint("attempts <= max_attempts", name="attempts_within_max"),
        Index("ix_notification_queue_pending", "status", "available_at"),
        Index("ix_notification_queue_event_id", "event_id"),
        Index("ix_notification_queue_subscription_id", "subscription_id"),
        Index("ix_notification_queue_user_id", "user_id"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=new_uuid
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
    payload: Mapped[dict[str, Any]] = mapped_column(
        JSONB, nullable=False, default=dict, server_default=text("'{}'::jsonb")
    )
    status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="pending", server_default=text("'pending'")
    )
    priority: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0, server_default=text("0")
    )
    attempts: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0, server_default=text("0")
    )
    max_attempts: Mapped[int] = mapped_column(
        Integer, nullable=False, default=3, server_default=text("3")
    )
    available_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now()
    )
    locked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    locked_by: Mapped[str | None] = mapped_column(String(255), nullable=True)
    sent_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    failed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    provider_message_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    last_error: Mapped[str | None] = mapped_column(Text, nullable=True)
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

    event: Mapped["DisasterEvent | None"] = relationship(
        "DisasterEvent", back_populates="notification_queue", foreign_keys=[event_id], lazy="raise"
    )
    subscription: Mapped["Subscription"] = relationship(
        "Subscription", back_populates="notification_queue", foreign_keys=[subscription_id], lazy="raise"
    )
    user: Mapped["UserProfile | None"] = relationship(
        "UserProfile", back_populates="queued_notifications", foreign_keys=[user_id], lazy="raise"
    )
    logs: Mapped[list["NotificationLog"]] = relationship(
        "NotificationLog",
        back_populates="queue",
        foreign_keys="NotificationLog.queue_id",
        lazy="raise",
        cascade="all, delete-orphan",
    )

    idempotency_key = synonym("dedupe_key")
    delivery_status = synonym("status")

    def __repr__(self) -> str:
        return f"<NotificationQueue {self.channel}:{self.status}>"
