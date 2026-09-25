"""Disaster event and verification schemas."""

import uuid
from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


EventStatus = Literal[
    "unverified",
    "active",
    "warning",
    "monitoring",
    "resolved",
    "closed",
    "false_alarm",
    "archived",
]
VerificationVerdict = Literal["confirm", "dispute"]


class EventCategoryBrief(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    slug: str
    icon: str | None = None
    color: str | None = None


class DistrictBrief(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    slug: str
    code: str | None = None
    region: str | None = None


class DisasterEventBrief(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    severity: int = Field(ge=1, le=4)
    status: EventStatus
    district_id: uuid.UUID | None
    location_name: str | None
    event_date: date
    latitude: float | None = None
    longitude: float | None = None
    category: EventCategoryBrief
    district: DistrictBrief | None = None


class DisasterEventOut(DisasterEventBrief):
    description: str | None = None
    event_start: datetime | None = None
    event_end: datetime | None = None
    confidence_score: Decimal | None = None
    verification_count: int
    dispute_count: int
    verification_code: str | None = None
    ai_summary: str | None = None
    response_status: str
    is_active: bool
    created_at: datetime
    updated_at: datetime


class DisasterEventList(BaseModel):
    items: list[DisasterEventBrief]
    total: int = Field(ge=0)
    limit: int = Field(ge=1)
    offset: int = Field(ge=0)


class EventVerificationCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    phone: str = Field(min_length=10, max_length=20)
    name: str | None = Field(default=None, max_length=150)
    verdict: VerificationVerdict
    notes: str | None = Field(default=None, max_length=1000)
    evidence_url: str | None = Field(default=None, max_length=1000)

    @field_validator("phone")
    @classmethod
    def trim_phone(cls, value: str) -> str:
        return value.strip()

    @model_validator(mode="after")
    def dispute_requires_context(self) -> "EventVerificationCreate":
        if self.verdict == "dispute" and not (self.notes or self.evidence_url):
            raise ValueError("a dispute requires notes or an evidence URL")
        return self


class EventVerificationOut(BaseModel):
    id: uuid.UUID
    event_id: uuid.UUID
    verdict: VerificationVerdict
    status: str
    created_at: datetime
    verification_count: int
    dispute_count: int
    already_recorded: bool = False
