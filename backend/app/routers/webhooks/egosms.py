"""EgoSMS inbound CONFIRM/DISPUTE webhook."""

import secrets

from fastapi import APIRouter, Form, Header, HTTPException, Request, status

from app.config import settings
from app.services.notifications import handle_inbound_sms


router = APIRouter()


@router.post("/egosms", status_code=status.HTTP_200_OK)
async def egosms_inbound(
    request: Request,
    phone: str | None = Form(default=None),
    sender: str | None = Form(default=None),
    from_: str | None = Form(default=None, alias="from"),
    message: str | None = Form(default=None),
    text: str | None = Form(default=None),
    token: str | None = Form(default=None),
    x_webhook_token: str | None = Header(default=None, alias="X-Webhook-Token"),
):
    if settings.EGOSMS_WEBHOOK_TOKEN:
        provided = x_webhook_token or token or request.query_params.get("token", "")
        if not secrets.compare_digest(provided, settings.EGOSMS_WEBHOOK_TOKEN):
            raise HTTPException(status_code=403, detail="Invalid webhook token")
    elif settings.is_production:
        raise HTTPException(status_code=503, detail="EgoSMS webhook is not configured")

    sender_phone = phone or sender or from_
    body = message if message is not None else text
    if not sender_phone or body is None:
        raise HTTPException(status_code=400, detail="Missing sender phone or message")
    try:
        result = await handle_inbound_sms(sender_phone, body.strip().upper())
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return {"status": "ok", "result": result}
