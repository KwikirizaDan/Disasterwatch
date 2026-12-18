"""Alert fan-out worker."""

import uuid

from app.services.flutterwave import FlutterwaveService
from app.services.notifications import enqueue_event_alerts


async def fan_out_alert(ctx: dict, event_id: str) -> dict:
    try:
        parsed_id = uuid.UUID(event_id)
    except (ValueError, TypeError) as exc:
        raise ValueError("event_id must be a UUID") from exc
    return await enqueue_event_alerts(parsed_id)


async def process_flutterwave_webhook(ctx: dict, payload: dict) -> dict:
    return await FlutterwaveService().process_webhook(payload)
