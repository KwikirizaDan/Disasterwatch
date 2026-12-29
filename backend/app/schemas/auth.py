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


UserRole = Literal[
    "admin", "responder", "reporter", "viewer", "subscriber", "analyst", "moderator", "user"
]


class ProfileUpdate(BaseModel):
    """What a person may change on their own profile. Never role or status."""

    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    full_name: str | None = Field(default=None, min_length=1, max_length=255)
    organization: str | None = Field(default=None, max_length=255)
    bio: str | None = Field(default=None, max_length=2000)
    locale: str | None = Field(default=None, min_length=2, max_length=10)
    timezone: str | None = Field(default=None, min_length=1, max_length=64)
    notification_preferences: dict[str, Any] | None = None


class AdminUserUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    role: UserRole | None = None
    is_active: bool | None = None
    full_name: str | None = Field(default=None, min_length=1, max_length=255)
    organization: str | None = Field(default=None, max_length=255)


class UserList(BaseModel):
    items: list[UserProfileOut]
    total: int = Field(ge=0)
    limit: int = Field(ge=1)
    offset: int = Field(ge=0)
