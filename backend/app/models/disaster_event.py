"""Canonical disaster events and their geospatial/AI metadata."""

from __future__ import annotations

from datetime import date, datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Any
import uuid

from geoalchemy2 import Geometry
from pgvector.sqlalchemy import Vector
from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    SmallInteger,
    String,
    Text,
    UniqueConstraint,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship, synonym

from app.db.base import Base
from app.models._common import (
    new_uuid,
    new_verification_code,
    point_coordinates,
    utcnow,
)

if TYPE_CHECKING:
    from app.models.data_source import DataSource
    from app.models.district import District
    from app.models.event_category import EventCategory
    from app.models.event_verification import EventVerification
    from app.models.field_report import FieldReport
    from app.models.notification_log import NotificationLog
    from app.models.notification_queue import NotificationQueue
    from app.models.raw_event import RawEvent
    from app.models.response_assignment import ResponseAssignment


class DisasterEvent(Base):
    """A normalized incident shown on the public map.

    The original public contract is preserved: severity is the integer 1-4,
    ``event_date`` is the map's primary date, and ``event_start``/``event_end``
    retain the precise timezone-aware interval when it is known.
    """

    __tablename__ = "disaster_events"
    __table_args__ = (
        UniqueConstraint("raw_event_id", name="uq_disaster_events_raw_event_id"),
        UniqueConstraint("verification_code", name="uq_disaster_events_verification_code"),
        UniqueConstraint(
            "source_id", "source_external_id", name="uq_disaster_events_source_external_id"
        ),
        CheckConstraint(
            "severity >= 1 AND severity <= 4", name="disaster_event_severity_range"
        ),
        CheckConstraint(
            "status IN ('unverified', 'active', 'warning', 'monitoring', 'resolved', "
            "'closed', 'false_alarm', 'archived')",
            name="disaster_event_status",
        ),
        CheckConstraint(
            "response_status IN ('unassigned', 'assigned', 'acknowledged', "
            "'in_progress', 'resolved', 'closed', 'cancelled')",
            name="disaster_event_response_status",
        ),
        CheckConstraint(
            "confidence_score IS NULL OR (confidence_score >= 0 AND confidence_score <= 1)",
            name="disaster_event_confidence_range",
        ),
        CheckConstraint("verification_count >= 0", name="verification_count_nonnegative"),
        CheckConstraint("dispute_count >= 0", name="dispute_count_nonnegative"),
        CheckConstraint(
            "event_end IS NULL OR event_start IS NULL OR event_end >= event_start",
            name="event_time_order",
        ),
        Index("ix_disaster_events_category_id", "category_id"),
        Index("ix_disaster_events_district_id", "district_id"),
        Index("ix_disaster_events_source_id", "source_id"),
        Index("ix_disaster_events_raw_event_id", "raw_event_id"),
        Index("ix_disaster_events_verification_code", "verification_code"),
        Index("ix_disaster_events_source_external_id", "source_external_id"),
        Index("ix_disaster_events_active_status_date", "is_active", "status", "event_date"),
        Index("ix_disaster_events_event_start", "event_start"),
        Index("ix_disaster_events_location_gist", "location", postgresql_using="gist"),
        Index("ix_disaster_events_affected_area_gist", "affected_area", postgresql_using="gist"),
        Index(
            "ix_disaster_events_embedding_hnsw",
            "ai_embedding",
            postgresql_using="hnsw",
            postgresql_ops={"ai_embedding": "vector_cosine_ops"},
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=new_uuid
    )
    category_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("event_categories.id", ondelete="RESTRICT"),
        nullable=False,
    )
    source_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("data_sources.id", ondelete="SET NULL"),
        nullable=True,
    )
    raw_event_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("raw_events.id", ondelete="SET NULL"),
        nullable=True,
    )
    district_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("districts.id", ondelete="SET NULL"),
        nullable=True,
    )

    title: Mapped[str] = mapped_column(Text, nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    severity: Mapped[int] = mapped_column(
        SmallInteger, nullable=False, default=1, server_default=text("1")
    )
    location: Mapped[Any | None] = mapped_column(
        Geometry("POINT", srid=4326, spatial_index=False), nullable=True
    )
    affected_area: Mapped[Any | None] = mapped_column(
        Geometry("POLYGON", srid=4326, spatial_index=False), nullable=True
    )
    location_name: Mapped[str | None] = mapped_column(Text, nullable=True)
    event_date: Mapped[date] = mapped_column(Date, nullable=False)
    event_start: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    event_end: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    confidence_score: Mapped[Decimal | None] = mapped_column(
        Numeric(3, 2), nullable=True, default=Decimal("0.50"), server_default=text("0.50")
    )
    verification_count: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0, server_default=text("0")
    )
    dispute_count: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0, server_default=text("0")
    )
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="unverified", server_default=text("'unverified'")
    )
    source_external_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    verification_code: Mapped[str] = mapped_column(
        String(32), nullable=False, default=new_verification_code
    )
    response_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        default="unassigned",
        server_default=text("'unassigned'"),
    )
    ai_summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    ai_embedding: Mapped[list[float] | None] = mapped_column(Vector(1536), nullable=True)
    is_active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default=text("true")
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

    category: Mapped["EventCategory"] = relationship(
        "EventCategory",
        back_populates="events",
        foreign_keys=[category_id],
        lazy="selectin",
    )
    data_source: Mapped["DataSource | None"] = relationship(
        "DataSource",
        back_populates="disaster_events",
        foreign_keys=[source_id],
        lazy="raise",
    )
    raw_event: Mapped["RawEvent | None"] = relationship(
        "RawEvent",
        back_populates="disaster_event",
        foreign_keys=[raw_event_id],
        lazy="raise",
    )
    district: Mapped["District | None"] = relationship(
        "District",
        back_populates="events",
        foreign_keys=[district_id],
        lazy="selectin",
    )
    verifications: Mapped[list["EventVerification"]] = relationship(
        "EventVerification",
        back_populates="event",
        foreign_keys="EventVerification.event_id",
        lazy="raise",
        cascade="all, delete-orphan",
    )
    field_reports: Mapped[list["FieldReport"]] = relationship(
        "FieldReport",
        back_populates="event",
        foreign_keys="FieldReport.event_id",
        lazy="raise",
    )
    response_assignments: Mapped[list["ResponseAssignment"]] = relationship(
        "ResponseAssignment",
        back_populates="event",
        foreign_keys="ResponseAssignment.event_id",
        lazy="raise",
    )
    notification_queue: Mapped[list["NotificationQueue"]] = relationship(
        "NotificationQueue",
        back_populates="event",
        foreign_keys="NotificationQueue.event_id",
        lazy="raise",
    )
    notification_logs: Mapped[list["NotificationLog"]] = relationship(
        "NotificationLog",
        back_populates="event",
        foreign_keys="NotificationLog.event_id",
        lazy="raise",
    )

    # Compatibility names used by ingestion and map serializers. They do not
    # create additional database columns.
    source = property(lambda self: self.data_source)
    data_source_id = synonym("source_id")
    confidence = synonym("confidence_score")
    occurred_at = synonym("event_start")
    reported_at = synonym("created_at")
    resolved_at = synonym("event_end")

    @property
    def verification_records(self) -> list["EventVerification"]:
        """Schema-friendly alias for :attr:`verifications`."""

        return self.verifications

    @property
    def latitude(self) -> float | None:
        coordinates = point_coordinates(self.location)
        return coordinates[1] if coordinates is not None else None

    @property
    def longitude(self) -> float | None:
        coordinates = point_coordinates(self.location)
        return coordinates[0] if coordinates is not None else None

    @property
    def affected_area_geojson(self) -> dict[str, Any] | None:
        """The mapped affected area as a GeoJSON Polygon (lon/lat), or None when staff have not drawn one."""

        if self.affected_area is None:
            return None
        try:
            from geoalchemy2.shape import to_shape
            from shapely.geometry import mapping

            return dict(mapping(to_shape(self.affected_area)))
        except (AttributeError, TypeError, ValueError):
            return None

    @property
    def lat(self) -> float | None:
        return self.latitude

    @property
    def lon(self) -> float | None:
        return self.longitude

    @property
    def notifications(self) -> list["NotificationQueue"]:
        """Alias for the queue relationship used by notification services."""

        return self.notification_queue

    def __repr__(self) -> str:
        return f"<DisasterEvent {self.id}:{self.title}>"
