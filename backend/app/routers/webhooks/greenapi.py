"""Green API WhatsApp delivery-status webhook."""

import secrets

from fastapi import APIRouter, HTTPException, Request, status

from app.config import settings
from app.services.notifications import handle_delivery_update


router = APIRouter()


@router.post("/greenapi", status_code=status.HTTP_200_OK)
async def greenapi_webhook(request: Request):
    if settings.GREENAPI_WEBHOOK_TOKEN:
        provided = (
            request.headers.get("x-green-api-token")
            or request.query_params.get("token")
            or ""
        )
        if not secrets.compare_digest(provided, settings.GREENAPI_WEBHOOK_TOKEN):
            raise HTTPException(status_code=403, detail="Invalid webhook token")
    elif settings.is_production:
        raise HTTPException(status_code=503, detail="Green API webhook is not configured")

    try:
        payload = await request.json()
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Invalid JSON payload") from exc
    if not isinstance(payload, dict):
        raise HTTPException(status_code=400, detail="Webhook payload must be an object")
    message_data = payload.get("messageData") or payload
    if not isinstance(message_data, dict):
        return {"status": "ignored"}
    provider_id = (
        message_data.get("idMessage")
        or message_data.get("idMessageInstance")
        or payload.get("idMessage")
    )
    status_value = str(
        message_data.get("statusWebhook")
        or message_data.get("typeWebhook")
        or payload.get("typeWebhook")
        or ""
    ).upper()
    if not provider_id or not status_value:
        return {"status": "ignored"}
    delivered = status_value in {"DELIVERED", "OUTGOING", "SENT"}
    await handle_delivery_update(
        str(provider_id),
        str(provider_id),
        delivered=delivered,
        error=None if delivered else status_value,
    )
    return {"status": "received"}
