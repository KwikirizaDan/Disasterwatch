"""District, forecast, and risk schemas."""

import uuid
from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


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
