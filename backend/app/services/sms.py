"""Outbound SMS through EgoSMS, shared by alert workers and login codes."""

import httpx

from app.config import settings


class SmsNotConfiguredError(RuntimeError):
    """EgoSMS credentials are missing."""


def sms_configured() -> bool:
    return bool(settings.EGOSMS_USERNAME and settings.EGOSMS_PASSWORD)


async def send_sms(recipient: str, message: str) -> str | None:
    """Send one SMS and return the provider message ID, if any.

    Never log ``recipient`` or ``message``: they hold phone numbers and codes.
    """
    if not sms_configured():
        raise SmsNotConfiguredError("EgoSMS credentials are not configured")
    async with httpx.AsyncClient(base_url=settings.EGOSMS_BASE_URL, timeout=20) as client:
        response = await client.post(
            "/api/sms/send",
            json={
                "username": settings.EGOSMS_USERNAME,
                "password": settings.EGOSMS_PASSWORD,
                "sender": settings.EGOSMS_SENDER_ID,
                "recipient": recipient,
                "message": message,
            },
        )
        response.raise_for_status()
        data = response.json()
        return str(data.get("id") or data.get("message_id") or "") or None
