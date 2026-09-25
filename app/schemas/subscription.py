"""Alert subscription schemas."""

import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


NotificationChannel = Literal["sms", "whatsapp", "telegram", "email"]
PlanName = Literal["free", "basic", "pro", "enterprise"]


class SubscriptionUpsert(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    phone: str | None = Field(default=None, max_length=20)
    plan: PlanName = "free"
    district_ids: list[uuid.UUID] = Field(default_factory=list, max_length=30)
    categories: list[str] = Field(default_factory=list, max_length=20)
    channels: list[NotificationChannel] = Field(default_factory=lambda: ["sms"])
    telegram_chat_id: str | None = Field(default=None, max_length=128)
    whatsapp_phone: str | None = Field(default=None, max_length=20)
    email: str | None = Field(default=None, max_length=320)
    preferred_language: str = Field(default="en", min_length=2, max_length=10)
    min_severity: Literal["1", "2", "3", "4"] = "2"

    @field_validator("district_ids")
    @classmethod
    def unique_districts(cls, value: list[uuid.UUID]) -> list[uuid.UUID]:
        return list(dict.fromkeys(value))

    @field_validator("categories")
    @classmethod
    def unique_categories(cls, value: list[str]) -> list[str]:
        normalized = [item.strip().lower() for item in value if item.strip()]
        return list(dict.fromkeys(normalized))

    @field_validator("channels")
    @classmethod
    def unique_channels(cls, value: list[NotificationChannel]) -> list[NotificationChannel]:
        return list(dict.fromkeys(value))

    @model_validator(mode="after")
    def required_destinations(self) -> "SubscriptionUpsert":
        channels = set(self.channels)
        if "sms" in channels and not (self.phone or self.whatsapp_phone):
            raise ValueError("phone is required for SMS alerts")
        if "whatsapp" in channels and not self.whatsapp_phone:
            raise ValueError("whatsapp_phone is required for WhatsApp alerts")
        if "telegram" in channels and not self.telegram_chat_id:
            raise ValueError("telegram_chat_id is required for Telegram alerts")
        if "email" in channels and not self.email:
            raise ValueError("email is required for email alerts")
        if len(self.channels) > 3:
            raise ValueError("a subscription may use at most three channels")
        return self


class SubscriptionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID | None
    phone: str | None
    plan: PlanName
    status: Literal["pending", "active", "paused", "cancelled", "expired", "suspended"]
    district_ids: list[uuid.UUID]
    categories: list[str]
    channels: list[NotificationChannel]
    telegram_chat_id: str | None
    whatsapp_phone: str | None
    email: str | None
    preferred_language: str
    min_severity: Literal["1", "2", "3", "4"]
    is_active: bool
    expires_at: datetime | None
    created_at: datetime
    updated_at: datetime
