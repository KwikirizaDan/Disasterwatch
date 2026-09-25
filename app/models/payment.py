"""Subscription payments and provider transaction records."""

from __future__ import annotations

from datetime import date, datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Any
import uuid

from sqlalchemy import (
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship, synonym

from app.db.base import Base
from app.models._common import new_uuid, utcnow

if TYPE_CHECKING:
    from app.models.subscription import Subscription
    from app.models.user_profile import UserProfile


class Payment(Base):
    """A payment attempt associated with a user and optional subscription."""

    __tablename__ = "payments"
    __table_args__ = (
        UniqueConstraint("tx_ref", name="uq_payments_tx_ref"),
        UniqueConstraint("flw_ref", name="uq_payments_flw_ref"),
        UniqueConstraint("idempotency_key", name="uq_payments_idempotency_key"),
        UniqueConstraint("invoice_number", name="uq_payments_invoice_number"),
        CheckConstraint("amount_ugx >= 0", name="amount_ugx_nonnegative"),
        CheckConstraint("amount IS NULL OR amount >= 0", name="amount_nonnegative"),
        CheckConstraint("currency ~ '^[A-Z]{3}$'", name="currency_format"),
        CheckConstraint(
            "billing_period IN ('monthly', 'quarterly', 'annual', 'yearly')",
            name="billing_period_value",
        ),
        CheckConstraint(
            "period_end IS NULL OR period_start IS NULL OR period_end >= period_start",
            name="billing_period_order",
        ),
        CheckConstraint(
            "refunded_amount >= 0 AND refunded_amount <= amount_ugx",
            name="refunded_amount_range",
        ),
        CheckConstraint(
            "status IN ('pending', 'processing', 'completed', 'paid', 'failed', "
            "'cancelled', 'refunded', 'partially_refunded')",
            name="payment_status",
        ),
        Index("ix_payments_user_status", "user_id", "status"),
        Index("ix_payments_subscription_id", "subscription_id"),
        Index("ix_payments_provider_reference", "provider", "provider_reference"),
        Index("ix_payments_paid_at", "paid_at"),
        Index("ix_payments_created_at", "created_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=new_uuid
    )
    user_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("user_profiles.id", ondelete="SET NULL"),
        nullable=True,
    )
    subscription_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("subscriptions.id", ondelete="SET NULL"),
        nullable=True,
    )

    # Original Flutterwave/mobile-money contract.
    phone: Mapped[str | None] = mapped_column(String(20), nullable=True)
    tx_ref: Mapped[str] = mapped_column(String(64), nullable=False)
    flw_ref: Mapped[str | None] = mapped_column(String(128), nullable=True)
    flw_transaction_id: Mapped[int | None] = mapped_column(Integer, nullable=True)
    payment_link: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    amount_ugx: Mapped[int] = mapped_column(Integer, nullable=False)
    currency: Mapped[str] = mapped_column(
        String(3), nullable=False, default="UGX", server_default=text("'UGX'")
    )
    payment_type: Mapped[str] = mapped_column(
        String(40),
        nullable=False,
        default="mobile_money_uganda",
        server_default=text("'mobile_money_uganda'"),
    )
    status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="pending", server_default=text("'pending'")
    )
    plan: Mapped[str] = mapped_column(String(20), nullable=False)
    billing_period: Mapped[str] = mapped_column(
        String(10), nullable=False, default="monthly", server_default=text("'monthly'")
    )
    period_start: Mapped[date | None] = mapped_column(Date, nullable=True)
    period_end: Mapped[date | None] = mapped_column(Date, nullable=True)
    webhook_payload: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    idempotency_key: Mapped[str | None] = mapped_column(String(128), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    # Provider-neutral fields retained for integrations beyond Flutterwave.
    provider: Mapped[str] = mapped_column(
        String(50), nullable=False, default="flutterwave", server_default=text("'flutterwave'")
    )
    provider_reference: Mapped[str | None] = mapped_column(String(255), nullable=True)
    amount: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        default=Decimal("0.00"),
        server_default=text("0.00"),
    )
    payment_method: Mapped[str | None] = mapped_column(String(50), nullable=True)
    invoice_number: Mapped[str | None] = mapped_column(String(100), nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    failure_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    payment_metadata: Mapped[dict[str, Any]] = mapped_column(
        "metadata", JSONB, nullable=False, default=dict, server_default=text("'{}'::jsonb")
    )
    amount_paid: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    refunded_amount: Mapped[Decimal] = mapped_column(
        Numeric(12, 2), nullable=False, default=Decimal("0.00"), server_default=text("0.00")
    )
    paid_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    refunded_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    next_payment_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=utcnow,
        server_default=func.now(),
        onupdate=func.now(),
    )

    user: Mapped["UserProfile | None"] = relationship(
        "UserProfile",
        back_populates="payments",
        foreign_keys=[user_id],
        lazy="raise",
    )
    subscription: Mapped["Subscription | None"] = relationship(
        "Subscription",
        back_populates="payments",
        foreign_keys=[subscription_id],
        lazy="raise",
    )

    provider_payment_id = synonym("flw_ref")
    transaction_id = synonym("flw_ref")
    payment_status = synonym("status")
    external_reference = synonym("provider_reference")

    def __repr__(self) -> str:
        return f"<Payment {self.id}:{self.status}>"
