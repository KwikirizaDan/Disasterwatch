"""Authentication and user-profile schemas."""

import uuid
from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)


class UserProfileOut(ORMModel):
    id: uuid.UUID
    email: EmailStr | None
    full_name: str | None
    role: Literal[
        "admin",
        "responder",
        "reporter",
        "viewer",
        "subscriber",
        "analyst",
        "moderator",
        "user",
    ]
    phone: str | None
    organization: str | None
    locale: str
    timezone: str
    is_active: bool
    email_verified: bool
    created_at: datetime


class SessionIdentityOut(BaseModel):
    user_id: str
    session_handle: str


class AuthUserOut(ORMModel):
    user: UserProfileOut
    session: SessionIdentityOut
    permissions: list[str] = Field(default_factory=list)
    notification_preferences: dict[str, Any] = Field(default_factory=dict)
