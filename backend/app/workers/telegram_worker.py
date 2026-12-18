"""Telegram Bot API delivery worker."""

import httpx

from app.config import settings
from app.models.notification_queue import NotificationQueue
from app.workers.common import deliver_notification


async def _send_telegram(item: NotificationQueue, message: str) -> str | None:
    if not settings.TELEGRAM_BOT_TOKEN:
        raise RuntimeError("TELEGRAM_BOT_TOKEN is not configured")
    url = f"https://api.telegram.org/bot{settings.TELEGRAM_BOT_TOKEN}/sendMessage"
    async with httpx.AsyncClient(timeout=20) as client:
        response = await client.post(
            url,
            json={
                "chat_id": item.recipient,
                "text": message,
                "parse_mode": "Markdown",
                "disable_web_page_preview": True,
            },
        )
        response.raise_for_status()
        data = response.json()
        return str(data.get("result", {}).get("message_id") or "") or None


async def send_telegram_alert(ctx: dict, notification_id: str) -> dict:
    return await deliver_notification(notification_id, "telegram", _send_telegram)
