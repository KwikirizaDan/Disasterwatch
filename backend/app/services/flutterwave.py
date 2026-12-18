"""Flutterwave charge initiation, webhook settlement, and renewals."""

import calendar
from datetime import UTC, date, datetime, timedelta
from decimal import Decimal
import hashlib
from typing import Any
import uuid

import httpx
import structlog
from arq.connections import RedisSettings, create_pool
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.db.engine import AsyncSessionLocal
from app.models.notification_queue import NotificationQueue
from app.models.payment import Payment
from app.models.subscription import Subscription
from app.models.user_profile import UserProfile
from app.schemas.payment import PaymentInitiate
from app.utils.security import normalize_ug_phone


logger = structlog.get_logger(__name__)

PLAN_PRICES_UGX = {
    "basic": {"monthly": 5_000, "yearly": 50_000},
    "pro": {"monthly": 15_000, "yearly": 150_000},
    "enterprise": {"monthly": 50_000, "yearly": 500_000},
}


class PaymentConfigurationError(RuntimeError):
    pass


class PaymentProviderError(RuntimeError):
    pass


class FlutterwaveService:
    async def initiate(
        self,
        db: AsyncSession,
        user: UserProfile,
        request: PaymentInitiate,
        idempotency_key: str | None,
    ) -> tuple[Payment, bool]:
        phone = normalize_ug_phone(request.phone)
        if idempotency_key:
            existing = await db.scalar(
                select(Payment).where(Payment.idempotency_key == idempotency_key)
            )
            if existing:
                if existing.user_id != user.id:
                    raise ValueError("Idempotency-Key was already used by another user")
                return existing, True

        subscription = await db.scalar(
            select(Subscription)
            .where(
                Subscription.user_id == user.id,
                Subscription.status.in_(("pending", "active", "paused")),
            )
            .order_by(Subscription.created_at.desc())
            .limit(1)
        )
        if subscription is None:
            subscription = Subscription(
                user_id=user.id,
                phone=phone,
                phone_number=phone,
                email=request.email or user.email,
                plan="free",
                status="pending",
                is_active=True,
                channels=["sms"],
            )
            db.add(subscription)
            await db.flush()

        amount_ugx = PLAN_PRICES_UGX[request.plan][request.billing_period]
        period_start = date.today()
        period_end = self._period_end(period_start, request.billing_period)
        payment = Payment(
            user_id=user.id,
            subscription_id=subscription.id,
            phone=phone,
            tx_ref=f"dm_{uuid.uuid4().hex}",
            amount_ugx=amount_ugx,
            amount=Decimal(amount_ugx),
            currency="UGX",
            payment_type="mobile_money_uganda",
            status="pending",
            plan=request.plan,
            billing_period=request.billing_period,
            period_start=period_start,
            period_end=period_end,
            idempotency_key=idempotency_key,
            payment_method="mobile_money",
            invoice_number=f"DM-{period_start:%Y%m}-{uuid.uuid4().hex[:10].upper()}",
            description=f"DisasterMap {request.plan} {request.billing_period} subscription",
        )
        db.add(payment)
        await db.flush()

        if not settings.FLUTTERWAVE_SECRET_KEY:
            payment.status = "failed"
            payment.failure_reason = "FLUTTERWAVE_SECRET_KEY is not configured"
            await db.commit()
            raise PaymentConfigurationError("Payments are not configured")

        try:
            response_data = await self._call_provider(
                payment=payment,
                user=user,
                redirect_url=request.redirect_url,
            )
        except (httpx.HTTPError, KeyError, TypeError, ValueError) as exc:
            payment.status = "failed"
            payment.failure_reason = str(exc)[:2000]
            await db.commit()
            logger.warning("flutterwave_initiation_failed", tx_ref=payment.tx_ref, error=str(exc))
            raise PaymentProviderError("Payment provider request failed") from exc

        data = response_data.get("data", response_data)
        payment.flw_ref = str(data.get("id") or data.get("flw_ref") or "")[:128] or None
        payment.flw_transaction_id = self._integer(data.get("tx_ref") or data.get("transaction_id"))
        payment.payment_link = str(data.get("link")) if data.get("link") else None
        payment.status = "pending"
        return payment, False

    async def _call_provider(
        self,
        payment: Payment,
        user: UserProfile,
        redirect_url: str | None,
    ) -> dict[str, Any]:
        payload: dict[str, Any] = {
            "tx_ref": payment.tx_ref,
            "amount": str(payment.amount_ugx),
            "currency": payment.currency,
            "redirect_url": redirect_url or "https://disastermap.app/payments/complete",
            "payment_options": "mobilemoneyuganda",
            "customer": {
                "email": user.email,
                "name": user.full_name or "DisasterMap subscriber",
                "phone_number": payment.phone,
            },
            "custom": {
                "subscription_id": str(payment.subscription_id),
                "user_id": str(payment.user_id),
                "plan": payment.plan,
                "billing_period": payment.billing_period,
            },
            "meta": {
                "product": "DisasterMap subscription",
                "source": "disastermap-api",
            },
        }
        async with httpx.AsyncClient(
            base_url=settings.FLUTTERWAVE_BASE_URL,
            timeout=30,
            headers={
                "Authorization": f"Bearer {settings.FLUTTERWAVE_SECRET_KEY}",
                "Content-Type": "application/json",
            },
        ) as client:
            response = await client.post("/payments", json=payload)
            response.raise_for_status()
            return response.json()

    async def process_webhook(self, payload: dict[str, Any]) -> dict[str, Any]:
        data = payload.get("data") or {}
        tx_ref = str(data.get("tx_ref") or "")
        if not tx_ref:
            return {"status": "ignored", "reason": "missing tx_ref"}

        async with AsyncSessionLocal() as session:
            payment = await session.scalar(
                select(Payment).where(Payment.tx_ref == tx_ref).with_for_update()
            )
            if not payment:
                return {"status": "ignored", "reason": "unknown payment"}
            if payment.status in {"completed", "paid", "refunded"}:
                return {"status": "duplicate", "tx_ref": tx_ref}

            provider_status = str(data.get("status", "")).lower()
            if provider_status not in {"successful", "completed"}:
                payment.status = "failed" if provider_status in {"failed", "cancelled"} else "processing"
                payment.failure_reason = str(data.get("gateway_rejection_reason") or "") or None
                payment.webhook_payload = payload
                await session.commit()
                return {"status": payment.status, "tx_ref": tx_ref}

            try:
                provider_amount = Decimal(str(data.get("amount", payment.amount_ugx)))
            except Exception as exc:
                return {"status": "rejected", "reason": "invalid amount"}
            if provider_amount != Decimal(payment.amount_ugx) or str(
                data.get("currency", "UGX")
            ).upper() != payment.currency:
                payment.status = "failed"
                payment.failure_reason = "Webhook amount or currency mismatch"
                payment.webhook_payload = payload
                await session.commit()
                return {"status": "rejected", "reason": "amount mismatch"}

            now = datetime.now(UTC)
            payment.status = "completed"
            payment.flw_ref = str(data.get("id") or payment.flw_ref or "")[:128] or None
            payment.flw_transaction_id = self._integer(
                data.get("tx_ref") or data.get("transaction_id")
            )
            payment.completed_at = now
            payment.paid_at = now
            payment.amount_paid = provider_amount
            payment.webhook_payload = payload

            subscription = None
            if payment.subscription_id:
                subscription = await session.scalar(
                    select(Subscription)
                    .where(Subscription.id == payment.subscription_id)
                    .with_for_update()
                )
            if subscription is None:
                subscription = Subscription(
                    user_id=payment.user_id,
                    phone=payment.phone,
                    phone_number=payment.phone,
                    plan="free",
                    status="pending",
                    is_active=True,
                    channels=["sms"],
                )
                session.add(subscription)
                await session.flush()
                payment.subscription_id = subscription.id

            start = payment.period_start or now.date()
            end = payment.period_end or self._period_end(start, payment.billing_period)
            subscription.plan = payment.plan
            subscription.status = "active"
            subscription.is_active = True
            subscription.phone = subscription.phone or payment.phone
            subscription.phone_number = subscription.phone_number or payment.phone
            subscription.expires_at = datetime.combine(
                end, datetime.max.time().replace(microsecond=0), tzinfo=UTC
            )
            subscription.unsubscribed_at = None
            await session.commit()
            return {"status": "completed", "tx_ref": tx_ref, "plan": payment.plan}

    @staticmethod
    def _period_end(start: date, billing_period: str) -> date:
        if billing_period == "yearly":
            try:
                return start.replace(year=start.year + 1)
            except ValueError:
                return start.replace(year=start.year + 1, day=28)
        month = start.month + 1
        year = start.year + (month // 12)
        month = month % 12 or 12
        return start.replace(year=year, month=month, day=min(start.day, calendar.monthrange(year, month)[1]))

    @staticmethod
    def _integer(value: Any) -> int | None:
        try:
            return int(value)
        except (TypeError, ValueError):
            return None


async def send_renewal_reminders() -> dict[str, int]:
    """Queue non-expiring renewal messages for the configured reminder window."""
    now = datetime.now(UTC)
    target = (now + timedelta(days=settings.RENEWAL_REMINDER_DAYS_BEFORE)).date()
    async with AsyncSessionLocal() as session:
        subscriptions = (
            await session.scalars(
                select(Subscription).where(
                    Subscription.is_active.is_(True),
                    Subscription.status == "active",
                    Subscription.plan != "free",
                    Subscription.expires_at.is_not(None),
                    Subscription.expires_at >= now,
                )
            )
        ).all()
        created = 0
        delivery_jobs: list[tuple[str, str]] = []
        for subscription in subscriptions:
            if not subscription.expires_at or subscription.expires_at.date() != target:
                continue
            for channel in subscription.channels:
                destination = FlutterwaveService._destination(subscription, channel)
                if not destination:
                    continue
                dedupe = hashlib.sha256(
                    f"renewal:{subscription.id}:{target}:{channel}:{destination}".encode()
                ).hexdigest()
                exists = await session.scalar(
                    select(NotificationQueue.id).where(NotificationQueue.dedupe_key == dedupe)
                )
                if exists:
                    continue
                queue = NotificationQueue(
                    event_id=None,
                    subscription_id=subscription.id,
                    user_id=subscription.user_id,
                    channel=channel,
                    recipient=destination,
                    dedupe_key=dedupe,
                    payload={
                        "kind": "renewal_reminder",
                        "expires_at": subscription.expires_at.isoformat(),
                    },
                    priority=2,
                )
                session.add(queue)
                await session.flush()
                delivery_jobs.append((str(queue.id), channel))
                created += 1
        await session.commit()

    redis = await create_pool(RedisSettings.from_dsn(settings.REDIS_URL))
    try:
        worker_by_channel = {
            "sms": "send_sms_alert",
            "whatsapp": "send_whatsapp_alert",
            "telegram": "send_telegram_alert",
            "email": "send_generic_alert",
            "push": "send_generic_alert",
        }
        for queue_id, channel in delivery_jobs:
            worker_name = worker_by_channel.get(channel)
            if worker_name:
                await redis.enqueue_job(worker_name, queue_id)
    finally:
        await redis.aclose()
    return {"subscriptions": len(subscriptions), "queued": created}

    @staticmethod
    def _destination(subscription: Subscription, channel: str) -> str | None:
        if channel == "sms":
            return subscription.phone or subscription.phone_number
        if channel == "whatsapp":
            return subscription.whatsapp_phone or subscription.whatsapp_number
        if channel == "telegram":
            return subscription.telegram_chat_id or subscription.telegram_user_id
        if channel == "email":
            return subscription.email
        return None
