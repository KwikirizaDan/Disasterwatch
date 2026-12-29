"""Community field-report and moderation schemas."""

import uuid
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


ReportStatus = Literal["pending", "approved", "rejected", "flagged", "published", "withdrawn"]


class FieldReportCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    event_id: uuid.UUID | None = None
    district_id: uuid.UUID
    category_id: uuid.UUID | None = None
    title: str = Field(min_length=5, max_length=255)
    description: str = Field(min_length=10, max_length=10_000)
    severity: Literal["low", "medium", "high", "critical"] = "medium"
    source: Literal["web", "mobile", "telegram", "sms", "whatsapp", "api", "other"] = "web"
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    location_name: str | None = Field(default=None, max_length=255)
    media_urls: list[str] = Field(default_factory=list, max_length=10)
    is_anonymous: bool = False
    reporter_name: str | None = Field(default=None, max_length=150)
    reporter_email: str | None = Field(default=None, max_length=320)
    reporter_phone: str | None = Field(default=None, max_length=20)
    report_metadata: dict = Field(default_factory=dict)

    @model_validator(mode="after")
    def complete_coordinates_and_contact(self) -> "FieldReportCreate":
        if (self.latitude is None) != (self.longitude is None):
            raise ValueError("latitude and longitude must be supplied together")
        if not self.is_anonymous and not any(
            (self.reporter_name, self.reporter_email, self.reporter_phone)
        ):
            raise ValueError("non-anonymous reports require reporter contact details")
        return self


class FieldReportOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    event_id: uuid.UUID | None
    district_id: uuid.UUID
    category_id: uuid.UUID | None
    reporter_id: uuid.UUID | None
    title: str
    description: str
    severity: Literal["low", "medium", "high", "critical"]
    status: ReportStatus
    source: str
    latitude: float | None
    longitude: float | None
    location_name: str | None
    media_urls: list[str]
    is_anonymous: bool
    is_public: bool
    submitted_at: datetime
    moderated_at: datetime | None
    moderation_notes: str | None
    created_at: datetime
    updated_at: datetime


class FieldReportModeration(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    status: Literal["approved", "rejected", "flagged", "published", "withdrawn"]
    notes: str | None = Field(default=None, max_length=2000)
    is_public: bool = False


class FieldReportList(BaseModel):
    items: list[FieldReportOut]
    total: int = Field(ge=0)
    limit: int = Field(ge=1)
    offset: int = Field(ge=0)


class FieldReportUpdate(BaseModel):
    """Staff corrections to a report. Moderation has its own endpoint."""

    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    event_id: uuid.UUID | None = None
    district_id: uuid.UUID | None = None
    category_id: uuid.UUID | None = None
    title: str | None = Field(default=None, min_length=5, max_length=255)
    description: str | None = Field(default=None, min_length=10, max_length=10_000)
    severity: Literal["low", "medium", "high", "critical"] | None = None
    location_name: str | None = Field(default=None, max_length=255)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)

    @model_validator(mode="after")
    def coordinates_together(self) -> "FieldReportUpdate":
        if (self.latitude is None) != (self.longitude is None):
            raise ValueError("latitude and longitude must be supplied together")
        return self
