"""Internal notification queue schemas."""

import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict


class NotificationQueueOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    event_id: uuid.UUID | None
    subscription_id: uuid.UUID
    user_id: uuid.UUID | None
    channel: Literal["email", "sms", "whatsapp", "telegram", "push", "webhook", "in_app"]
    recipient: str
    status: Literal[
        "pending",
        "processing",
        "sent",
        "delivered",
        "failed",
        "cancelled",
        "dead_letter",
    ]
    priority: int
    attempts: int
    max_attempts: int
    available_at: datetime
    sent_at: datetime | None
    last_error: str | None
    created_at: datetime
