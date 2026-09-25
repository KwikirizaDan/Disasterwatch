"""Notification fan-out, channel routing, and inbound SMS handling."""

from datetime import UTC, datetime
import hashlib
import re
from typing import Any
import uuid

from arq.connections import RedisSettings, create_pool
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.config import settings
from app.db.engine import AsyncSessionLocal
from app.models.disaster_event import DisasterEvent
from app.models.event_verification import EventVerification
from app.models.notification_log import NotificationLog
from app.models.notification_queue import NotificationQueue
from app.models.subscription import Subscription
from app.utils.security import normalize_ug_phone, stable_verifier_key


CHANNEL_JOBS = {
    "sms": "send_sms_alert",
    "whatsapp": "send_whatsapp_alert",
    "telegram": "send_telegram_alert",
    "email": "send_generic_alert",
    "push": "send_generic_alert",
}


def destination_for(subscription: Subscription, channel: str) -> str | None:
    if channel == "sms":
        return subscription.phone or subscription.phone_number
    if channel == "whatsapp":
        return subscription.whatsapp_phone or subscription.whatsapp_number
    if channel == "telegram":
        return subscription.telegram_chat_id or subscription.telegram_user_id
    if channel == "email":
        return subscription.email
    return subscription.push_token if channel == "push" else None


def format_event_message(event: DisasterEvent, channel: str = "sms") -> str:
    district = event.district.name if event.district else (event.location_name or "Location unknown")
    headline = f"DISASTER ALERT S{event.severity}: {event.title}"[:120]
    details = event.ai_summary or event.description or "No further details are available."
    details = " ".join(details.split())[:240]
    code = f"\nReply CONFIRM {event.verification_code} or DISPUTE {event.verification_code} <reason>."
    if channel == "telegram":
        return f"*{headline}*\nDistrict: {district}\n\n{details}{code}\n\n_DisasterMap_"
    return f"{headline}\n{district}\n{details}{code}"[:650]


async def queue_event_alerts(event_id: uuid.UUID) -> int:
    """Create durable queue rows for matching active subscriptions."""
    now = datetime.now(UTC)
    async with AsyncSessionLocal() as session:
        event = await session.scalar(
            select(DisasterEvent)
            .options(selectinload(DisasterEvent.category), selectinload(DisasterEvent.district))
            .where(DisasterEvent.id == event_id)
        )
        if not event or not event.is_active or event.status == "false_alarm":
            return 0

        filters = [
            Subscription.is_active.is_(True),
            Subscription.status == "active",
            or_(Subscription.expires_at.is_(None), Subscription.expires_at > now),
        ]
        subscriptions = (
            await session.scalars(
                select(Subscription)
                .where(*filters)
                .order_by(Subscription.created_at)
            )
        ).all()
        queued = 0
        for subscription in subscriptions:
            if subscription.district_ids and event.district_id not in subscription.district_ids:
                continue
            if subscription.categories and event.category.slug not in subscription.categories:
                continue
            try:
                if int(subscription.min_severity) > event.severity:
                    continue
            except (TypeError, ValueError):
                pass

            payload = {
                "kind": "event_alert",
                "event_id": str(event.id),
                "title": event.title,
                "severity": event.severity,
                "status": event.status,
                "district_id": str(event.district_id) if event.district_id else None,
                "district_name": event.district.name if event.district else None,
                "message": format_event_message(event),
                "verification_code": event.verification_code,
            }
            for channel in subscription.channels:
                recipient = destination_for(subscription, channel)
                if not recipient:
                    continue
                dedupe = hashlib.sha256(
                    f"{event.id}:{subscription.id}:{channel}:{recipient}".encode()
                ).hexdigest()
                existing = await session.scalar(
                    select(NotificationQueue.id).where(NotificationQueue.dedupe_key == dedupe)
                )
                if existing:
                    continue
                session.add(
                    NotificationQueue(
                        event_id=event.id,
                        subscription_id=subscription.id,
                        user_id=subscription.user_id,
                        channel=channel,
                        recipient=recipient,
                        dedupe_key=dedupe,
                        payload=payload,
                        priority=event.severity,
                    )
                )
                queued += 1
        await session.commit()
        return queued


async def enqueue_event_alerts(event_id: uuid.UUID) -> dict[str, int]:
    queued = await queue_event_alerts(event_id)
    redis = await create_pool(RedisSettings.from_dsn(settings.REDIS_URL))
    try:
        async with AsyncSessionLocal() as session:
            rows = (
                await session.scalars(
                    select(NotificationQueue).where(
                        NotificationQueue.event_id == event_id,
                        NotificationQueue.status == "pending",
                    )
                )
            ).all()
            for row in rows:
                job_name = CHANNEL_JOBS.get(row.channel)
                if job_name:
                    await redis.enqueue_job(job_name, str(row.id))
        return {"queued": queued, "enqueued": len(rows)}
    finally:
        await redis.aclose()


async def queue_daily_digest(subscription_id: uuid.UUID) -> list[str]:
    digest_key = f"daily-digest:{subscription_id}:{datetime.now(UTC).date().isoformat()}"
    queue_ids: list[str] = []
    async with AsyncSessionLocal() as session:
        subscription = await session.get(Subscription, subscription_id)
        if not subscription or not subscription.is_active or subscription.status != "active":
            return queue_ids
        created = 0
        for channel in subscription.channels:
            recipient = destination_for(subscription, channel)
            if not recipient:
                continue
            existing = await session.scalar(
                select(NotificationQueue.id).where(NotificationQueue.dedupe_key == digest_key)
            )
            if existing:
                continue
            queue = NotificationQueue(
                event_id=None,
                subscription_id=subscription.id,
                user_id=subscription.user_id,
                channel=channel,
                recipient=recipient,
                dedupe_key=f"{digest_key}:{channel}:{hashlib.sha256(recipient.encode()).hexdigest()[:12]}",
                payload={"kind": "daily_digest"},
            )
            session.add(queue)
            await session.flush()
            queue_ids.append(str(queue.id))
            created += 1
        await session.commit()
    return queue_ids


async def handle_inbound_sms(phone: str, text: str) -> dict[str, Any]:
    """Process STOP/UNSUB and event CONFIRM/DISPUTE replies."""
    normalized_phone = normalize_ug_phone(phone)
    command = text.strip().upper()
    async with AsyncSessionLocal() as session:
        if command in {"STOP", "UNSUBSCRIBE", "UNSUB"}:
            subscriptions = (
                await session.scalars(
                    select(Subscription).where(
                        or_(Subscription.phone == normalized_phone, Subscription.phone_number == normalized_phone)
                    )
                )
            ).all()
            now = datetime.now(UTC)
            for subscription in subscriptions:
                subscription.is_active = False
                subscription.status = "cancelled"
                subscription.unsubscribed_at = now
            await session.commit()
            return {"action": "unsubscribed", "count": len(subscriptions)}

        match = re.match(r"^(CONFIRM|DISPUTE)\s+([A-Z0-9]{6,32})(?:\s+(.+))?$", command)
        if not match:
            return {"action": "ignored"}
        verdict, code, reason = match.groups()
        event = await session.scalar(
            select(DisasterEvent).where(DisasterEvent.verification_code == code)
        )
        if not event:
            return {"action": "unknown_event"}
        verifier_key = stable_verifier_key(normalized_phone)
        existing = await session.scalar(
            select(EventVerification).where(
                EventVerification.event_id == event.id,
                EventVerification.verifier_key == verifier_key,
            )
        )
        if existing:
            return {
                "action": "already_recorded",
                "event_id": str(event.id),
                "verdict": verdict.lower(),
            }

        record = EventVerification(
            event_id=event.id,
            verifier_key=verifier_key,
            status="verified" if verdict == "CONFIRM" else "rejected",
            method="sms",
            notes=reason,
            verified_at=datetime.now(UTC),
        )
        session.add(record)
        if verdict == "CONFIRM":
            event.verification_count += 1
        else:
            event.dispute_count += 1
        await session.commit()
        return {
            "action": "recorded",
            "event_id": str(event.id),
            "verdict": verdict.lower(),
        }


async def handle_delivery_update(
    queue_id: uuid.UUID | str,
    provider_message_id: str | None,
    delivered: bool,
    error: str | None = None,
) -> None:
    async with AsyncSessionLocal() as session:
        try:
            parsed_id = uuid.UUID(str(queue_id))
        except (ValueError, TypeError):
            parsed_id = None
        if parsed_id is not None:
            queue_item = await session.get(NotificationQueue, parsed_id, with_for_update=True)
        else:
            queue_item = await session.scalar(
                select(NotificationQueue)
                .where(NotificationQueue.provider_message_id == str(queue_id))
                .with_for_update()
                .limit(1)
            )
        if not queue_item:
            return
        queue_item.provider_message_id = provider_message_id or queue_item.provider_message_id
        if delivered:
            queue_item.status = "delivered"
            queue_item.sent_at = queue_item.sent_at or datetime.now(UTC)
        elif error:
            queue_item.status = "failed"
            queue_item.last_error = error[:2000]
        log = await session.scalar(
            select(NotificationLog)
            .where(NotificationLog.queue_id == queue_id)
            .order_by(NotificationLog.created_at.desc())
            .limit(1)
        )
        if log:
            log.status = "delivered" if delivered else "failed"
            log.delivered_at = datetime.now(UTC) if delivered else None
            log.error_message = error
        await session.commit()
