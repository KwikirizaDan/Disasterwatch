"""Outbound SMS through EgoSMS (Pahappa Comms JSON API), shared by alert workers and login codes.

API reference: https://developers.pahappa.com/docs/sending-sms/api-specs-and-usage/
The API answers HTTP 200 even when a send fails, so the ``Status`` field decides.
"""

from typing import Any

import httpx

from app.config import settings

JSON_PATH = "/api/v1/json/"


class SmsNotConfiguredError(RuntimeError):
    """EgoSMS credentials are missing."""


class SmsSendError(RuntimeError):
    """EgoSMS refused the request. The message never holds the number or the text."""


def sms_configured() -> bool:
    return bool(settings.EGOSMS_USERNAME and settings.EGOSMS_PASSWORD)


def egosms_number(phone: str) -> str:
    """EgoSMS wants international digits without ``+`` or ``00``: 256700111222."""
    digits = "".join(ch for ch in phone if ch.isdigit())
    if digits.startswith("00"):
        digits = digits[2:]
    if digits.startswith("0") and len(digits) == 10:  # local Ugandan 07XXXXXXXX
        digits = "256" + digits[1:]
    if len(digits) < 9:
        raise SmsSendError("The recipient number is not a valid international number")
    return digits


def _userdata() -> dict[str, str]:
    return {"username": settings.EGOSMS_USERNAME, "password": settings.EGOSMS_PASSWORD}


async def _call(body: dict[str, Any], transport: httpx.AsyncBaseTransport | None = None) -> dict:
    async with httpx.AsyncClient(
        base_url=settings.EGOSMS_BASE_URL, timeout=20, transport=transport
    ) as client:
        response = await client.post(JSON_PATH, json=body)
        response.raise_for_status()
        data = response.json()
    if not isinstance(data, dict) or data.get("Status") != "OK":
        reason = data.get("Message") if isinstance(data, dict) else None
        raise SmsSendError(f"EgoSMS refused the request: {reason or 'unknown reason'}")
    return data


async def send_sms(
    recipient: str,
    message: str,
    *,
    priority: int = 0,
    transport: httpx.AsyncBaseTransport | None = None,
) -> str | None:
    """Send one SMS and return the EgoSMS follow-up code, if any.

    Priority 0 is the most urgent (alerts, login codes). Never log ``recipient``
    or ``message``: they hold phone numbers and codes.
    """
    if not sms_configured():
        raise SmsNotConfiguredError("EgoSMS credentials are not configured")
    data = await _call(
        {
            "method": "SendSms",
            "userdata": _userdata(),
            "msgdata": [
                {
                    "number": egosms_number(recipient),
                    "message": message,
                    "senderid": settings.EGOSMS_SENDER_ID,
                    "priority": max(0, min(priority, 4)),
                }
            ],
        },
        transport,
    )
    return str(data.get("MsgFollowUpUniqueCode") or "") or None


async def sms_balance(transport: httpx.AsyncBaseTransport | None = None) -> float:
    """The account's local wallet balance, for the admin status view."""
    if not sms_configured():
        raise SmsNotConfiguredError("EgoSMS credentials are not configured")
    data = await _call({"method": "Balance", "userdata": _userdata()}, transport)
    return float(data.get("Balance") or 0)
