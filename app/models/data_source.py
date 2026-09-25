"""External feeds and providers from which raw events are ingested."""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Any
import uuid

from sqlalchemy import Boolean, DateTime, Index, String, Text, func, text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models._common import new_uuid, utcnow

if TYPE_CHECKING:
    from app.models.disaster_event import DisasterEvent
    from app.models.raw_event import RawEvent
    from app.models.weather_snapshot import WeatherSnapshot


class DataSource(Base):
    """Configuration and health metadata for an ingestion provider."""

    __tablename__ = "data_sources"
    __table_args__ = (
        Index("ix_data_sources_type_active", "source_type", "is_active"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=new_uuid
    )
    name: Mapped[str] = mapped_column(String(120), nullable=False, unique=True)
    slug: Mapped[str] = mapped_column(String(140), nullable=False, unique=True)
    source_type: Mapped[str] = mapped_column(String(50), nullable=False)
    provider: Mapped[str | None] = mapped_column(String(100), nullable=True)
    base_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    config: Mapped[dict[str, Any]] = mapped_column(
        JSONB, nullable=False, default=dict, server_default=text("'{}'::jsonb")
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default=text("true")
    )
    last_fetched_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    last_success_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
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

    raw_events: Mapped[list["RawEvent"]] = relationship(
        "RawEvent",
        back_populates="data_source",
        foreign_keys="RawEvent.data_source_id",
        lazy="raise",
    )
    disaster_events: Mapped[list["DisasterEvent"]] = relationship(
        "DisasterEvent",
        back_populates="data_source",
        foreign_keys="DisasterEvent.source_id",
        lazy="raise",
    )
    weather_snapshots: Mapped[list["WeatherSnapshot"]] = relationship(
        "WeatherSnapshot",
        back_populates="data_source",
        foreign_keys="WeatherSnapshot.data_source_id",
        lazy="raise",
    )

    def __repr__(self) -> str:
        return f"<DataSource {self.name}>"
