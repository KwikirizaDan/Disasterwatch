"""Community and responder reports, including moderation state."""

from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Any
import uuid

from geoalchemy2 import Geometry
from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Text,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import ARRAY, JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship, synonym

from app.db.base import Base
from app.models._common import new_uuid, point_coordinates, utcnow

if TYPE_CHECKING:
    from app.models.disaster_event import DisasterEvent
    from app.models.district import District
    from app.models.event_category import EventCategory
    from app.models.user_profile import UserProfile


class FieldReport(Base):
    """A submitted report before/after moderation and publication."""

    __tablename__ = "field_reports"
    __table_args__ = (
        CheckConstraint(
            "severity IN ('low', 'medium', 'high', 'critical')", name="severity"
        ),
        CheckConstraint(
            "status IN ('pending', 'approved', 'rejected', 'flagged', 'published', 'withdrawn')",
            name="status",
        ),
        CheckConstraint(
            "source IN ('web', 'mobile', 'telegram', 'sms', 'whatsapp', 'api', 'other')",
            name="source",
        ),
        CheckConstraint(
            "confidence IS NULL OR (confidence >= 0 AND confidence <= 1)",
            name="confidence_range",
        ),
        CheckConstraint(
            "latitude IS NULL OR (latitude >= -90 AND latitude <= 90)",
            name="latitude_range",
        ),
        CheckConstraint(
            "longitude IS NULL OR (longitude >= -180 AND longitude <= 180)",
            name="longitude_range",
        ),
        CheckConstraint(
            "(latitude IS NULL) = (longitude IS NULL)", name="coordinates_complete"
        ),
        Index("ix_field_reports_event_id", "event_id"),
        Index("ix_field_reports_district_status", "district_id", "status"),
        Index("ix_field_reports_reporter_id", "reporter_id"),
        Index("ix_field_reports_moderator_id", "moderated_by_id"),
        Index("ix_field_reports_submitted_at", "submitted_at"),
        Index("ix_field_reports_location_gist", "location", postgresql_using="gist"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=new_uuid
    )
    event_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("disaster_events.id", ondelete="SET NULL"),
        nullable=True,
    )
    district_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("districts.id", ondelete="RESTRICT"),
        nullable=False,
    )
    category_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("event_categories.id", ondelete="SET NULL"),
        nullable=True,
    )
    reporter_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("user_profiles.id", ondelete="SET NULL"),
        nullable=True,
    )
    moderated_by_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("user_profiles.id", ondelete="SET NULL"),
        nullable=True,
    )

    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    severity: Mapped[str] = mapped_column(
        String(20), nullable=False, default="medium", server_default=text("'medium'")
    )
    confidence: Mapped[Decimal | None] = mapped_column(
        Numeric(5, 4), nullable=True, default=Decimal("1.0"), server_default=text("1.0")
    )
    status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="pending", server_default=text("'pending'")
    )
    source: Mapped[str] = mapped_column(
        String(30), nullable=False, default="web", server_default=text("'web'")
    )
    source_external_id: Mapped[str | None] = mapped_column(String(255), nullable=True)

    location: Mapped[Any | None] = mapped_column(
        Geometry("POINT", srid=4326, spatial_index=False), nullable=True
    )
    latitude_value: Mapped[Decimal | None] = mapped_column(
        "latitude", Numeric(10, 7), nullable=True
    )
    longitude_value: Mapped[Decimal | None] = mapped_column(
        "longitude", Numeric(10, 7), nullable=True
    )
    location_name: Mapped[str | None] = mapped_column(String(255), nullable=True)

    media_urls: Mapped[list[str]] = mapped_column(
        ARRAY(Text), nullable=False, default=list, server_default=text("'{}'::text[]")
    )
    attachments: Mapped[dict[str, Any]] = mapped_column(
        JSONB, nullable=False, default=dict, server_default=text("'{}'::jsonb")
    )
    report_metadata: Mapped[dict[str, Any]] = mapped_column(
        "metadata", JSONB, nullable=False, default=dict, server_default=text("'{}'::jsonb")
    )
    is_anonymous: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, server_default=text("false")
    )
    is_public: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, server_default=text("false")
    )

    reporter_name: Mapped[str | None] = mapped_column(String(150), nullable=True)
    reporter_email: Mapped[str | None] = mapped_column(String(320), nullable=True)
    reporter_phone: Mapped[str | None] = mapped_column(String(32), nullable=True)

    submitted_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now()
    )
    moderated_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    moderation_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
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
        "DisasterEvent", back_populates="field_reports", foreign_keys=[event_id], lazy="selectin"
    )
    district: Mapped["District"] = relationship(
        "District", back_populates="field_reports", foreign_keys=[district_id], lazy="selectin"
    )
    category: Mapped["EventCategory | None"] = relationship(
        "EventCategory",
        back_populates="field_reports",
        foreign_keys=[category_id],
        lazy="raise",
    )
    reporter: Mapped["UserProfile | None"] = relationship(
        "UserProfile",
        back_populates="field_reports",
        foreign_keys=[reporter_id],
        lazy="raise",
    )
    moderator: Mapped["UserProfile | None"] = relationship(
        "UserProfile",
        back_populates="moderated_reports",
        foreign_keys=[moderated_by_id],
        lazy="raise",
    )

    confidence_score = synonym("confidence")
    reviewed_by_id = synonym("moderated_by_id")
    reviewed_at = synonym("moderated_at")
    review_notes = synonym("moderation_notes")

    @property
    def moderation_status(self) -> str:
        return self.status

    @moderation_status.setter
    def moderation_status(self, value: str) -> None:
        self.status = value

    @property
    def latitude(self) -> float | None:
        coordinates = point_coordinates(self.location)
        if coordinates is not None:
            return coordinates[1]
        return float(self.latitude_value) if self.latitude_value is not None else None

    @property
    def longitude(self) -> float | None:
        coordinates = point_coordinates(self.location)
        if coordinates is not None:
            return coordinates[0]
        return float(self.longitude_value) if self.longitude_value is not None else None

    def __repr__(self) -> str:
        return f"<FieldReport {self.id}:{self.status}>"
