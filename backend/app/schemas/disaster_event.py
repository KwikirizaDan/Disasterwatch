"""Disaster event and verification schemas."""

import uuid
from datetime import date, datetime
from decimal import Decimal
from typing import Any, Literal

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
    #: Photos from reviewed, public field reports linked to the event (newest first, at most 3).
    photos: list[str] = Field(default_factory=list)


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
    #: Staff-mapped affected area as GeoJSON (Polygon, lon/lat), when one has been drawn.
    affected_area_geojson: dict[str, Any] | None = None
    created_at: datetime
    updated_at: datetime


class DisasterEventList(BaseModel):
    items: list[DisasterEventBrief]
    total: int = Field(ge=0)
    limit: int = Field(ge=1)
    offset: int = Field(ge=0)


class StaffEventList(BaseModel):
    """Staff see whole records, so an edit form opens with every stored value."""

    items: list[DisasterEventOut]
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


ResponseStatus = Literal[
    "unassigned", "assigned", "acknowledged", "in_progress", "resolved", "closed", "cancelled"
]


class _EventFields(BaseModel):
    """Fields staff may set on an event. Counts, codes and AI output are server-owned."""

    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    category_id: uuid.UUID | None = None
    district_id: uuid.UUID | None = None
    title: str | None = Field(default=None, min_length=3, max_length=500)
    description: str | None = Field(default=None, max_length=10_000)
    severity: int | None = Field(default=None, ge=1, le=4)
    status: EventStatus | None = None
    response_status: ResponseStatus | None = None
    location_name: str | None = Field(default=None, max_length=255)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    event_date: date | None = None
    event_start: datetime | None = None
    event_end: datetime | None = None

    @model_validator(mode="after")
    def check_pairs(self):
        if (self.latitude is None) != (self.longitude is None):
            raise ValueError("latitude and longitude must be supplied together")
        if self.event_start and self.event_end and self.event_end < self.event_start:
            raise ValueError("event_end must not be before event_start")
        return self


class DisasterEventCreate(_EventFields):
    category_id: uuid.UUID
    title: str = Field(min_length=3, max_length=500)
    severity: int = Field(default=2, ge=1, le=4)
    status: EventStatus = "unverified"
    event_date: date


class DisasterEventUpdate(_EventFields):
    """Partial update: only the fields sent are changed."""


class EventCategoryOut(EventCategoryBrief):
    description: str | None = None
    parent_id: uuid.UUID | None = None
    is_active: bool


class EventCategoryList(BaseModel):
    items: list[EventCategoryOut]
    total: int = Field(ge=0)


class EventCategoryCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    name: str = Field(min_length=2, max_length=120)
    slug: str | None = Field(default=None, min_length=2, max_length=140, pattern=r"^[a-z0-9_-]+$")
    description: str | None = Field(default=None, max_length=2000)
    icon: str | None = Field(default=None, max_length=100)
    color: str | None = Field(default=None, max_length=20)
    parent_id: uuid.UUID | None = None
    is_active: bool = True


class EventCategoryUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    name: str | None = Field(default=None, min_length=2, max_length=120)
    description: str | None = Field(default=None, max_length=2000)
    icon: str | None = Field(default=None, max_length=100)
    color: str | None = Field(default=None, max_length=20)
    parent_id: uuid.UUID | None = None
    is_active: bool | None = None


AssignmentStatus = Literal[
    "assigned", "acknowledged", "in_progress", "on_hold", "completed", "cancelled"
]


class ResponseAssignmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    event_id: uuid.UUID
    assignee_id: uuid.UUID
    assigned_by_id: uuid.UUID | None
    team: str | None
    organization: str | None
    status: AssignmentStatus
    priority: int
    assigned_at: datetime
    acknowledged_at: datetime | None
    started_at: datetime | None
    completed_at: datetime | None
    due_at: datetime | None
    notes: str | None
    completion_notes: str | None
    created_at: datetime
    updated_at: datetime


class ResponseAssignmentCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    assignee_id: uuid.UUID
    team: str | None = Field(default=None, max_length=150)
    organization: str | None = Field(default=None, max_length=255)
    priority: int = Field(default=5, ge=0, le=10)
    due_at: datetime | None = None
    notes: str | None = Field(default=None, max_length=5000)


class ResponseAssignmentUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    status: AssignmentStatus | None = None
    team: str | None = Field(default=None, max_length=150)
    organization: str | None = Field(default=None, max_length=255)
    priority: int | None = Field(default=None, ge=0, le=10)
    due_at: datetime | None = None
    notes: str | None = Field(default=None, max_length=5000)
    completion_notes: str | None = Field(default=None, max_length=5000)


class RelatedEventOut(BaseModel):
    event: DisasterEventOut
    same_district: bool
    same_hazard: bool


class RelatedEventList(BaseModel):
    #: ``graph`` when Neo4j answered, ``database`` for the PostgreSQL fallback.
    source: Literal["graph", "database"]
    items: list[RelatedEventOut]
