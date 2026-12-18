"""Independent verification records for canonical disaster events."""

from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Any
import uuid

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Numeric,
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
    from app.models.user_profile import UserProfile


class EventVerification(Base):
    """A review decision made by a trusted user or automated reviewer."""

    __tablename__ = "event_verifications"
    __table_args__ = (
        UniqueConstraint(
            "event_id", "verifier_key", name="uq_event_verifications_event_verifier"
        ),
        CheckConstraint(
            "status IN ('pending', 'verified', 'rejected', 'needs_review', 'expired')",
            name="status",
        ),
        CheckConstraint(
            "confidence IS NULL OR (confidence >= 0 AND confidence <= 1)",
            name="confidence_range",
        ),
        Index("ix_event_verifications_event_status", "event_id", "status"),
        Index("ix_event_verifications_verifier_id", "verifier_id"),
        Index("ix_event_verifications_verifier_key", "verifier_key"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=new_uuid
    )
    event_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("disaster_events.id", ondelete="CASCADE"),
        nullable=False,
    )
    verifier_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("user_profiles.id", ondelete="SET NULL"),
        nullable=True,
    )
    # HMAC-derived identifier for anonymous SMS/API verifications. Raw phone
    # numbers are intentionally not stored in this table.
    verifier_key: Mapped[str | None] = mapped_column(String(128), nullable=True)
    verifier_name: Mapped[str | None] = mapped_column(String(150), nullable=True)
    status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="pending", server_default=text("'pending'")
    )
    confidence: Mapped[Decimal | None] = mapped_column(Numeric(5, 4), nullable=True)
    method: Mapped[str | None] = mapped_column(String(50), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    evidence_url: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    evidence: Mapped[dict[str, Any]] = mapped_column(
        JSONB, nullable=False, default=dict, server_default=text("'{}'::jsonb")
    )
    is_primary: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, server_default=text("false")
    )
    verified_at: Mapped[datetime | None] = mapped_column(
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

    event: Mapped["DisasterEvent"] = relationship(
        "DisasterEvent", back_populates="verifications", foreign_keys=[event_id], lazy="raise"
    )
    verifier: Mapped["UserProfile | None"] = relationship(
        "UserProfile",
        back_populates="verifications",
        foreign_keys=[verifier_id],
        lazy="raise",
    )

    verification_status = synonym("status")
    confidence_score = synonym("confidence")
    verified_by_id = synonym("verifier_id")

    def __repr__(self) -> str:
        return f"<EventVerification {self.event_id}:{self.status}>"
