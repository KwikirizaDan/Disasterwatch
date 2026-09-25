"""Administrative district reference data."""

from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Any
import uuid

from geoalchemy2 import Geometry
from sqlalchemy import Boolean, CheckConstraint, DateTime, ForeignKey, Index, Integer, Numeric, String, Text, func, text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models._common import new_uuid, point_coordinates, utcnow

if TYPE_CHECKING:
    from app.models.disaster_event import DisasterEvent
    from app.models.district_forecast import DistrictForecast
    from app.models.district_risk_score import DistrictRiskScore
    from app.models.field_report import FieldReport
    from app.models.weather_snapshot import WeatherSnapshot


class District(Base):
    """A district and its optional geospatial boundary."""

    __tablename__ = "districts"
    __table_args__ = (
        CheckConstraint("population IS NULL OR population >= 0", name="population_nonnegative"),
        CheckConstraint("area_sq_km IS NULL OR area_sq_km >= 0", name="area_sq_km_nonnegative"),
        CheckConstraint("country_code ~ '^[A-Z]{2}$'", name="country_code_length"),
        Index("ix_districts_region", "region"),
        Index("ix_districts_center_location_gist", "center_location", postgresql_using="gist"),
        Index("ix_districts_boundary_gist", "boundary", postgresql_using="gist"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=new_uuid
    )
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    slug: Mapped[str] = mapped_column(String(140), nullable=False, unique=True)
    code: Mapped[str | None] = mapped_column(String(32), nullable=True, unique=True)
    region: Mapped[str | None] = mapped_column(String(120), nullable=True)
    country_code: Mapped[str] = mapped_column(
        String(2), nullable=False, default="UG", server_default=text("'UG'")
    )
    center_location: Mapped[Any | None] = mapped_column(
        Geometry("POINT", srid=4326, spatial_index=False), nullable=True
    )
    boundary: Mapped[Any | None] = mapped_column(
        Geometry("MULTIPOLYGON", srid=4326, spatial_index=False), nullable=True
    )
    population: Mapped[int | None] = mapped_column(Integer, nullable=True)
    area_sq_km: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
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

    events: Mapped[list["DisasterEvent"]] = relationship(
        "DisasterEvent",
        back_populates="district",
        foreign_keys="DisasterEvent.district_id",
        lazy="raise",
    )
    field_reports: Mapped[list["FieldReport"]] = relationship(
        "FieldReport",
        back_populates="district",
        foreign_keys="FieldReport.district_id",
        lazy="raise",
    )
    weather_snapshots: Mapped[list["WeatherSnapshot"]] = relationship(
        "WeatherSnapshot",
        back_populates="district",
        foreign_keys="WeatherSnapshot.district_id",
        lazy="raise",
    )
    forecasts: Mapped[list["DistrictForecast"]] = relationship(
        "DistrictForecast",
        back_populates="district",
        foreign_keys="DistrictForecast.district_id",
        lazy="raise",
    )
    risk_scores: Mapped[list["DistrictRiskScore"]] = relationship(
        "DistrictRiskScore",
        back_populates="district",
        foreign_keys="DistrictRiskScore.district_id",
        lazy="raise",
    )

    @property
    def location(self) -> Any | None:
        """Alias used by integrations that call the centroid ``location``."""

        return self.center_location

    @location.setter
    def location(self, value: Any | None) -> None:
        self.center_location = value

    @property
    def latitude(self) -> float | None:
        coordinates = point_coordinates(self.center_location)
        return coordinates[1] if coordinates is not None else None

    @property
    def longitude(self) -> float | None:
        coordinates = point_coordinates(self.center_location)
        return coordinates[0] if coordinates is not None else None

    def __repr__(self) -> str:
        return f"<District {self.name}>"
