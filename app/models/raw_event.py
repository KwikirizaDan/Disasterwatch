"""Raw provider payloads awaiting normalization into disaster events."""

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
    from app.models.data_source import DataSource
    from app.models.disaster_event import DisasterEvent


class RawEvent(Base):
    """An immutable provider payload and its ingestion state."""

    __tablename__ = "raw_events"
    __table_args__ = (
        UniqueConstraint(
            "data_source_id", "external_id", name="uq_raw_events_data_source_external_id"
        ),
        CheckConstraint("retry_count >= 0", name="retry_count_nonnegative"),
        CheckConstraint(
            "processing_status IN ('pending', 'processing', 'processed', 'failed', 'ignored')",
            name="processing_status",
        ),
        Index("ix_raw_events_status_received", "processing_status", "received_at"),
        Index("ix_raw_events_external_id", "data_source_id", "external_id"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=new_uuid
    )
    data_source_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("data_sources.id", ondelete="RESTRICT"),
        nullable=False,
    )
    external_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    payload: Mapped[dict[str, Any]] = mapped_column(
        JSONB, nullable=False, default=dict, server_default=text("'{}'::jsonb")
    )
    content_hash: Mapped[str | None] = mapped_column(String(128), nullable=True)
    occurred_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    received_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=utcnow,
        server_default=func.now(),
    )
    processing_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        default="pending",
        server_default=text("'pending'"),
    )
    processed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    retry_count: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0, server_default=text("0")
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

    data_source: Mapped["DataSource"] = relationship(
        "DataSource",
        back_populates="raw_events",
        foreign_keys=[data_source_id],
        lazy="selectin",
    )
    disaster_event: Mapped["DisasterEvent | None"] = relationship(
        "DisasterEvent",
        back_populates="raw_event",
        foreign_keys="DisasterEvent.raw_event_id",
        lazy="raise",
    )

    # Common provider-facing aliases retained as mapped synonyms.
    source_id = synonym("data_source_id")
    source_external_id = synonym("external_id")
    raw_payload = synonym("payload")
    processing_error = synonym("error_message")

    def __repr__(self) -> str:
        return f"<RawEvent {self.external_id or self.id}>"
