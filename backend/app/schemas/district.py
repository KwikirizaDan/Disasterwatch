"""District, forecast, and risk schemas."""

import uuid
from datetime import date, datetime
from decimal import Decimal
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


class DistrictOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    slug: str
    code: str | None
    region: str | None
    country_code: str
    population: int | None
    area_sq_km: Decimal | None
    description: str | None
    latitude: float | None = None
    longitude: float | None = None
    is_active: bool


class DistrictList(BaseModel):
    items: list[DistrictOut]
    total: int = Field(ge=0)


class DistrictForecastOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    district_id: uuid.UUID
    forecast_date: date
    generated_at: datetime
    severity: Literal["low", "medium", "high", "critical"]
    risk_level: Literal["low", "moderate", "elevated", "high", "critical"]
    confidence: Decimal | None
    temperature_min_c: Decimal | None
    temperature_max_c: Decimal | None
    precipitation_mm: Decimal | None
    precipitation_probability: Decimal | None
    flood_probability: Decimal | None
    landslide_probability: Decimal | None
    condition: str | None
    summary: str | None
    model: str
    source: str
    wind_speed_kmh: Decimal | None = None
    forecast_data: dict[str, Any] = Field(default_factory=dict)


class DistrictForecastList(BaseModel):
    district_id: uuid.UUID
    items: list[DistrictForecastOut]
    total: int = Field(ge=0)


class DistrictRiskScoreOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    district_id: uuid.UUID
    risk_score: Decimal = Field(ge=0, le=100)
    risk_level: Literal["low", "moderate", "elevated", "high", "critical"]
    confidence: Decimal | None
    calculated_at: datetime
    valid_until: datetime | None
    factors: dict
    explanation: str | None


class _DistrictFields(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    name: str | None = Field(default=None, min_length=2, max_length=120)
    code: str | None = Field(default=None, max_length=32)
    region: str | None = Field(default=None, max_length=120)
    country_code: str | None = Field(default=None, pattern=r"^[A-Z]{2}$")
    population: int | None = Field(default=None, ge=0)
    area_sq_km: Decimal | None = Field(default=None, ge=0)
    description: str | None = Field(default=None, max_length=5000)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    is_active: bool | None = None

    @model_validator(mode="after")
    def coordinates_together(self):
        if (self.latitude is None) != (self.longitude is None):
            raise ValueError("latitude and longitude must be supplied together")
        return self


class DistrictCreate(_DistrictFields):
    name: str = Field(min_length=2, max_length=120)
    slug: str | None = Field(default=None, min_length=2, max_length=140, pattern=r"^[a-z0-9_-]+$")
    country_code: str = Field(default="UG", pattern=r"^[A-Z]{2}$")


class DistrictUpdate(_DistrictFields):
    """Partial update: only the fields sent are changed."""
