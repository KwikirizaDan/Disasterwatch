"""Payment initiation and receipt schemas."""

import uuid
from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class PaymentInitiate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    plan: Literal["basic", "pro", "enterprise"]
    billing_period: Literal["monthly", "yearly"] = "monthly"
    phone: str = Field(min_length=10, max_length=20)
    email: str | None = Field(default=None, max_length=320)
    redirect_url: str | None = Field(default=None, max_length=1000)

    @property
    def is_enterprise(self) -> bool:
        return self.plan == "enterprise"


class PaymentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID | None
    subscription_id: uuid.UUID | None
    phone: str | None
    tx_ref: str
    amount_ugx: int
    amount: Decimal
    currency: str
    payment_type: str
    status: str
    plan: str
    billing_period: str
    period_start: date | None
    period_end: date | None
    payment_link: str | None = None
    created_at: datetime
    completed_at: datetime | None


class PaymentList(BaseModel):
    items: list[PaymentOut]
    total: int = Field(ge=0)
