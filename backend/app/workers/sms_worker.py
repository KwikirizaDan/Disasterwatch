"""EgoSMS SMS delivery worker."""

from app.models.notification_queue import NotificationQueue
from app.services.sms import send_sms
from app.workers.common import deliver_notification


async def _send_sms(item: NotificationQueue, message: str) -> str | None:
    return await send_sms(item.recipient, message)


async def send_sms_alert(ctx: dict, notification_id: str) -> dict:
    return await deliver_notification(notification_id, "sms", _send_sms)


async def send_sms_digest(ctx: dict, notification_id: str) -> dict:
    return await send_sms_alert(ctx, notification_id)
