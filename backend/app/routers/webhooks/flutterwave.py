"""Flutterwave payment webhook."""

import secrets

from fastapi import APIRouter, HTTPException, Request, status

from app.config import settings


router = APIRouter()


@router.post("/flutterwave", status_code=status.HTTP_200_OK)
async def flutterwave_webhook(request: Request):
    if not settings.FLUTTERWAVE_WEBHOOK_SECRET:
        raise HTTPException(status_code=503, detail="Flutterwave webhook is not configured")
    signature = request.headers.get("verif-hash", "")
    if not secrets.compare_digest(signature, settings.FLUTTERWAVE_WEBHOOK_SECRET):
        raise HTTPException(status_code=403, detail="Invalid webhook signature")

    try:
        payload = await request.json()
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Invalid JSON payload") from exc
    event_name = payload.get("event")
    if event_name not in {"charge.completed", "charge.failed"}:
        return {"status": "ignored"}
    if not isinstance(payload.get("data"), dict):
        raise HTTPException(status_code=400, detail="Missing webhook data")

    redis = getattr(request.app.state, "arq", None)
    if redis is None:
        raise HTTPException(status_code=503, detail="Job queue is unavailable")
    job = await redis.enqueue_job("process_flutterwave_webhook", payload)
    if not job:
        raise HTTPException(status_code=503, detail="Could not enqueue payment webhook")
    return {"status": "received"}
