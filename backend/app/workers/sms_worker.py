"""EgoSMS SMS delivery worker."""

import httpx

from app.config import settings
from app.models.notification_queue import NotificationQueue
from app.workers.common import deliver_notification


async def _send_sms(item: NotificationQueue, message: str) -> str | None:
    if not settings.EGOSMS_USERNAME or not settings.EGOSMS_PASSWORD:
        raise RuntimeError("EgoSMS credentials are not configured")
    async with httpx.AsyncClient(
        base_url=settings.EGOSMS_BASE_URL,
        timeout=20,
    ) as client:
        response = await client.post(
            "/api/sms/send",
            json={
                "username": settings.EGOSMS_USERNAME,
                "password": settings.EGOSMS_PASSWORD,
                "sender": settings.EGOSMS_SENDER_ID,
                "recipient": item.recipient,
                "message": message,
            },
        )
        response.raise_for_status()
        data = response.json()
        return str(data.get("id") or data.get("message_id") or "") or None


async def send_sms_alert(ctx: dict, notification_id: str) -> dict:
    return await deliver_notification(notification_id, "sms", _send_sms)


async def send_sms_digest(ctx: dict, notification_id: str) -> dict:
    return await send_sms_alert(ctx, notification_id)
