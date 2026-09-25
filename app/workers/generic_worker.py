"""Placeholder delivery worker for channels without a configured provider."""

from app.workers.common import deliver_notification


async def _unsupported(item, message: str) -> str:
    raise RuntimeError(f"No delivery provider is configured for channel {item.channel!r}")


async def send_generic_alert(ctx: dict, notification_id: str) -> dict:
    return await deliver_notification(notification_id, None, _unsupported)
