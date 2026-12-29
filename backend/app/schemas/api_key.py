"""Self-service API key schemas."""

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class APIKeyOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    key_prefix: str
    tier: str
    scopes: list[str]
    rate_limit_per_minute: int
    expires_at: datetime | None
    last_used_at: datetime | None
    revoked_at: datetime | None
    is_active: bool
    created_at: datetime


class APIKeyCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    name: str = Field(min_length=2, max_length=150)
    expires_at: datetime | None = None


class APIKeyCreated(APIKeyOut):
    """Returned once at creation. ``key`` is never shown again."""

    key: str
