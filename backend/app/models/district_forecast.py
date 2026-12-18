"""Short-range forecasts attached to administrative districts."""

from __future__ import annotations

from datetime import date, datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Any
import uuid

from sqlalchemy import (
    CheckConstraint,
    Date,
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
from app.models._common import new_uuid, utcnow

if TYPE_CHECKING:
    from app.models.district import District


class DistrictForecast(Base):
    """A forecast row for a district and local calendar day."""

    __tablename__ = "district_forecasts"
    __table_args__ = (
        UniqueConstraint(
            "district_id", "forecast_date", "model", name="uq_district_forecasts_day_model"
        ),
        CheckConstraint(
            "severity IN ('low', 'medium', 'high', 'critical')", name="severity"
        ),
        CheckConstraint(
            "risk_level IN ('low', 'moderate', 'elevated', 'high', 'critical')",
            name="risk_level",
        ),
        CheckConstraint(
            "confidence IS NULL OR (confidence >= 0 AND confidence <= 1)",
            name="confidence_range",
        ),
        CheckConstraint(
            "precipitation_mm IS NULL OR precipitation_mm >= 0", name="precipitation_nonnegative"
        ),
        CheckConstraint(
            "precipitation_probability IS NULL OR (precipitation_probability >= 0 AND precipitation_probability <= 100)",
            name="precipitation_probability_range",
        ),
        CheckConstraint(
            "flood_probability IS NULL OR (flood_probability >= 0 AND flood_probability <= 100)",
            name="flood_probability_range",
        ),
        CheckConstraint(
            "temperature_min_c IS NULL OR temperature_max_c IS NULL "
            "OR temperature_min_c <= temperature_max_c",
            name="temperature_order",
        ),
        CheckConstraint(
            "valid_until IS NULL OR valid_from IS NULL OR valid_until >= valid_from",
            name="validity_order",
        ),
        CheckConstraint(
            "landslide_probability IS NULL OR (landslide_probability >= 0 AND landslide_probability <= 100)",
            name="landslide_probability_range",
        ),
        Index("ix_district_forecasts_district_date", "district_id", "forecast_date"),
        Index("ix_district_forecasts_generated_at", "generated_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=new_uuid
    )
    district_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("districts.id", ondelete="CASCADE"),
        nullable=False,
    )
    forecast_date: Mapped[date] = mapped_column(Date, nullable=False)
    generated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now()
    )
    valid_from: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    valid_until: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    severity: Mapped[str] = mapped_column(
        String(20), nullable=False, default="low", server_default=text("'low'")
    )
    risk_level: Mapped[str] = mapped_column(
        String(20), nullable=False, default="low", server_default=text("'low'")
    )
    confidence: Mapped[Decimal | None] = mapped_column(Numeric(5, 4), nullable=True)
    temperature_min_c: Mapped[Decimal | None] = mapped_column(Numeric(6, 2), nullable=True)
    temperature_max_c: Mapped[Decimal | None] = mapped_column(Numeric(6, 2), nullable=True)
    precipitation_mm: Mapped[Decimal | None] = mapped_column(Numeric(8, 2), nullable=True)
    precipitation_probability: Mapped[Decimal | None] = mapped_column(
        Numeric(5, 2), nullable=True
    )
    wind_speed_kmh: Mapped[Decimal | None] = mapped_column(Numeric(7, 2), nullable=True)
    flood_probability: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    landslide_probability: Mapped[Decimal | None] = mapped_column(
        Numeric(5, 2), nullable=True
    )
    condition: Mapped[str | None] = mapped_column(String(100), nullable=True)
    summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    source: Mapped[str] = mapped_column(
        String(50), nullable=False, default="open-meteo", server_default=text("'open-meteo'")
    )
    model: Mapped[str] = mapped_column(
        String(100), nullable=False, default="default", server_default=text("'default'")
    )
    forecast_data: Mapped[dict[str, Any]] = mapped_column(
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
        "District", back_populates="forecasts", foreign_keys=[district_id], lazy="raise"
    )

    def __repr__(self) -> str:
        return f"<DistrictForecast {self.district_id}:{self.forecast_date}>"
