"""Green API WhatsApp delivery worker."""

import httpx

from app.config import settings
from app.models.notification_queue import NotificationQueue
from app.utils.security import green_api_authorization
from app.workers.common import deliver_notification


async def _send_whatsapp(item: NotificationQueue, message: str) -> str | None:
    if not settings.GREENAPI_INSTANCE_ID or not settings.GREENAPI_TOKEN:
        raise RuntimeError("Green API credentials are not configured")
    url = (
        f"{settings.GREENAPI_BASE_URL.rstrip('/')}/waInstance"
        f"{settings.GREENAPI_INSTANCE_ID}/sendMessage"
    )
    async with httpx.AsyncClient(timeout=20) as client:
        response = await client.post(
            url,
            headers={
                "Authorization": green_api_authorization(
                    settings.GREENAPI_INSTANCE_ID, settings.GREENAPI_TOKEN
                )
            },
            json={"chatId": item.recipient, "messageText": message},
        )
        response.raise_for_status()
        data = response.json()
        return str(data.get("idWhatsApp") or data.get("id") or "") or None


async def send_whatsapp_alert(ctx: dict, notification_id: str) -> dict:
    return await deliver_notification(notification_id, "whatsapp", _send_whatsapp)
