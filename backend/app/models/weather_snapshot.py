"""Weather observations used by district risk calculations."""

from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Any
import uuid

from geoalchemy2 import Geometry
from sqlalchemy import (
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
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models._common import new_uuid, point_coordinates, utcnow

if TYPE_CHECKING:
    from app.models.data_source import DataSource
    from app.models.district import District


class WeatherSnapshot(Base):
    """A time-bounded weather observation for a district."""

    __tablename__ = "weather_snapshots"
    __table_args__ = (
        UniqueConstraint(
            "district_id", "observed_at", "source", name="uq_weather_snapshots_observation"
        ),
        CheckConstraint(
            "temperature_c IS NULL OR (temperature_c >= -100 AND temperature_c <= 80)",
            name="temperature_range",
        ),
        CheckConstraint(
            "humidity_percent IS NULL OR (humidity_percent >= 0 AND humidity_percent <= 100)",
            name="humidity_range",
        ),
        CheckConstraint(
            "precipitation_mm IS NULL OR precipitation_mm >= 0", name="precipitation_nonnegative"
        ),
        CheckConstraint(
            "wind_speed_kmh IS NULL OR wind_speed_kmh >= 0", name="wind_speed_nonnegative"
        ),
        CheckConstraint(
            "wind_direction_degrees IS NULL OR (wind_direction_degrees >= 0 AND wind_direction_degrees <= 360)",
            name="wind_direction_range",
        ),
        CheckConstraint(
            "cloud_cover_percent IS NULL OR (cloud_cover_percent >= 0 AND cloud_cover_percent <= 100)",
            name="cloud_cover_range",
        ),
        Index("ix_weather_snapshots_district_observed", "district_id", "observed_at"),
        Index("ix_weather_snapshots_observed_at", "observed_at"),
        Index("ix_weather_snapshots_location_gist", "location", postgresql_using="gist"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=new_uuid
    )
    district_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("districts.id", ondelete="CASCADE"),
        nullable=False,
    )
    data_source_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("data_sources.id", ondelete="SET NULL"),
        nullable=True,
    )
    observed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    forecast_for: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    temperature_c: Mapped[Decimal | None] = mapped_column(Numeric(6, 2), nullable=True)
    feels_like_c: Mapped[Decimal | None] = mapped_column(Numeric(6, 2), nullable=True)
    temperature_min_c: Mapped[Decimal | None] = mapped_column(Numeric(6, 2), nullable=True)
    temperature_max_c: Mapped[Decimal | None] = mapped_column(Numeric(6, 2), nullable=True)
    humidity_percent: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    precipitation_mm: Mapped[Decimal | None] = mapped_column(Numeric(8, 2), nullable=True)
    rain_mm: Mapped[Decimal | None] = mapped_column(Numeric(8, 2), nullable=True)
    snowfall_mm: Mapped[Decimal | None] = mapped_column(Numeric(8, 2), nullable=True)
    wind_speed_kmh: Mapped[Decimal | None] = mapped_column(Numeric(7, 2), nullable=True)
    wind_direction_degrees: Mapped[Decimal | None] = mapped_column(Numeric(6, 2), nullable=True)
    pressure_hpa: Mapped[Decimal | None] = mapped_column(Numeric(7, 2), nullable=True)
    visibility_km: Mapped[Decimal | None] = mapped_column(Numeric(7, 2), nullable=True)
    cloud_cover_percent: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    condition: Mapped[str | None] = mapped_column(String(100), nullable=True)
    weather_code: Mapped[str | None] = mapped_column(String(50), nullable=True)
    source: Mapped[str] = mapped_column(
        String(50), nullable=False, default="open-meteo", server_default=text("'open-meteo'")
    )
    model: Mapped[str | None] = mapped_column(String(100), nullable=True)
    location: Mapped[Any | None] = mapped_column(
        Geometry("POINT", srid=4326, spatial_index=False), nullable=True
    )
    raw_data: Mapped[dict[str, Any]] = mapped_column(
        JSONB, nullable=False, default=dict, server_default=text("'{}'::jsonb")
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

    district: Mapped["District"] = relationship(
        "District", back_populates="weather_snapshots", foreign_keys=[district_id], lazy="raise"
    )
    data_source: Mapped["DataSource | None"] = relationship(
        "DataSource", back_populates="weather_snapshots", foreign_keys=[data_source_id], lazy="raise"
    )

    @property
    def latitude(self) -> float | None:
        coordinates = point_coordinates(self.location)
        return coordinates[1] if coordinates is not None else None

    @property
    def longitude(self) -> float | None:
        coordinates = point_coordinates(self.location)
        return coordinates[0] if coordinates is not None else None

    def __repr__(self) -> str:
        return f"<WeatherSnapshot {self.district_id}:{self.observed_at}>"
