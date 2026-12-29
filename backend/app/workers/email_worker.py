"""Resend email delivery worker for approved alerts and digests."""

from app.config import settings
from app.models.notification_queue import NotificationQueue
from app.services.email import alert_email, send_email
from app.workers.common import deliver_notification


async def _send_email(item: NotificationQueue, message: str) -> str | None:
    payload = item.payload or {}
    title = str(payload.get("title") or "Disaster alert")
    if payload.get("kind") == "daily_digest":
        title = "Your daily disaster digest"
    event_id = payload.get("event_id") or (str(item.event_id) if item.event_id else None)
    link = f"{settings.SUPERTOKENS_WEBSITE_DOMAIN}/events/{event_id}" if event_id else None
    subject, html, text = alert_email(title, message, link)
    # Keyed per queue item and attempt: a retry after a timeout is not sent twice.
    return await send_email(
        item.recipient, subject, html, text, idempotency_key=f"alert/{item.id}/{item.attempts}"
    )


async def send_email_alert(ctx: dict, notification_id: str) -> dict:
    return await deliver_notification(notification_id, "email", _send_email)
