"""Shared durable notification delivery transaction."""

from collections.abc import Awaitable, Callable
from datetime import UTC, datetime, timedelta
import hashlib
from typing import Any
import uuid

from sqlalchemy import select

from app.db.engine import AsyncSessionLocal
from app.models.notification_log import NotificationLog
from app.models.notification_queue import NotificationQueue


Sender = Callable[[NotificationQueue, str], Awaitable[str | None]]


async def deliver_notification(
    notification_id: str,
    channel: str | None,
    sender: Sender,
) -> dict[str, Any]:
    queue_uuid = uuid.UUID(notification_id)
    async with AsyncSessionLocal() as session:
        item = await session.scalar(
            select(NotificationQueue)
            .where(NotificationQueue.id == queue_uuid)
            .with_for_update(skip_locked=True)
        )
        if not item:
            return {"status": "not_found"}
        if channel is not None and item.channel != channel:
            return {"status": "channel_mismatch", "expected": item.channel}
        if item.status in {"sent", "delivered"}:
            return {"status": "duplicate"}
        if item.attempts >= item.max_attempts:
            item.status = "dead_letter"
            return {"status": "dead_letter"}

        item.attempts += 1
        item.status = "processing"
        item.locked_at = datetime.now(UTC)
        message = await _message_for_item(session, item)
        log = NotificationLog(
            queue_id=item.id,
            event_id=item.event_id,
            subscription_id=item.subscription_id,
            user_id=item.user_id,
            channel=item.channel,
            recipient=item.recipient,
            dedupe_key=f"{item.dedupe_key}:{item.attempts}",
            status="sending",
            attempt=item.attempts,
            payload_hash=hashlib.sha256(message.encode()).hexdigest(),
        )
        session.add(log)
        await session.commit()
        recipient = item.recipient
        payload = dict(item.payload)
        attempt = item.attempts
        max_attempts = item.max_attempts

    try:
        provider_message_id = await sender(item, message)
    except Exception as exc:
        async with AsyncSessionLocal() as session:
            failed = await session.get(NotificationQueue, queue_uuid, with_for_update=True)
            failed.status = "failed" if attempt < max_attempts else "dead_letter"
            failed.failed_at = datetime.now(UTC)
            failed.last_error = str(exc)[:2000]
            failed.available_at = datetime.now(UTC) + timedelta(seconds=min(300, 2**attempt * 10))
            failed.locked_at = None
            log = await session.scalar(
                select(NotificationLog)
                .where(
                    NotificationLog.queue_id == queue_uuid,
                    NotificationLog.attempt == attempt,
                )
                .order_by(NotificationLog.created_at.desc())
                .limit(1)
            )
            if log:
                log.status = "failed"
                log.error_message = str(exc)[:2000]
            await session.commit()
        return {"status": "failed", "error": str(exc), "payload": payload}

    async with AsyncSessionLocal() as session:
        sent = await session.get(NotificationQueue, queue_uuid, with_for_update=True)
        sent.status = "sent"
        sent.sent_at = datetime.now(UTC)
        sent.failed_at = None
        sent.last_error = None
        sent.locked_at = None
        sent.locked_by = None
        sent.provider_message_id = provider_message_id
        log = await session.scalar(
            select(NotificationLog)
            .where(
                NotificationLog.queue_id == queue_uuid,
                NotificationLog.attempt == attempt,
            )
            .order_by(NotificationLog.created_at.desc())
            .limit(1)
        )
        if log:
            log.status = "sent"
            log.sent_at = sent.sent_at
            log.provider_message_id = provider_message_id
        await session.commit()
    return {"status": "sent", "recipient": recipient, "provider_message_id": provider_message_id}


async def _message_for_item(session: Any, item: NotificationQueue) -> str:
    kind = item.payload.get("kind")
    if kind == "event_alert":
        return str(item.payload.get("message") or "DisasterMap alert")
    if kind == "daily_digest":
        from sqlalchemy import select

        from app.models.disaster_event import DisasterEvent
        from sqlalchemy.orm import selectinload

        events = (
            await session.scalars(
                select(DisasterEvent)
                .options(selectinload(DisasterEvent.category), selectinload(DisasterEvent.district))
                .where(
                    DisasterEvent.is_active.is_(True),
                    DisasterEvent.status.not_in(("false_alarm", "archived")),
                    DisasterEvent.event_date >= datetime.now(UTC).date(),
                )
                .order_by(DisasterEvent.event_date.desc())
                .limit(3)
            )
        ).all()
        if not events:
            return "DisasterMap daily brief: no active alerts were reported today. Stay safe."
        lines = ["DisasterMap daily brief"]
        for event in events:
            district = event.district.name if event.district else "Location unknown"
            lines.append(f"S{event.severity}: {event.title[:80]} - {district}")
        return "\n".join(lines)[:650]
    if kind == "renewal_reminder":
        return "DisasterMap: your alert subscription is due for renewal. Open the app or dial the USSD code to renew."
    return "DisasterMap notification"
