"""Public event confirmation and dispute endpoint."""

from datetime import UTC, datetime
import uuid

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select

from app.dependencies import DbSession
from app.models.disaster_event import DisasterEvent
from app.models.event_verification import EventVerification
from app.schemas.disaster_event import EventVerificationCreate, EventVerificationOut
from app.utils.security import normalize_ug_phone, stable_verifier_key


router = APIRouter()


@router.post("/{event_id}/verify", response_model=EventVerificationOut)
async def verify_event(
    event_id: uuid.UUID,
    payload: EventVerificationCreate,
    db: DbSession,
):
    event = await db.scalar(
        select(DisasterEvent).where(DisasterEvent.id == event_id).with_for_update()
    )
    if not event or not event.is_active:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")
    try:
        phone = normalize_ug_phone(payload.phone)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    verifier_key = stable_verifier_key(phone)
    existing = await db.scalar(
        select(EventVerification).where(
            EventVerification.event_id == event.id,
            EventVerification.verifier_key == verifier_key,
        )
    )
    if existing:
        return {
            "id": existing.id,
            "event_id": event.id,
            "verdict": payload.verdict,
            "status": existing.status,
            "created_at": existing.created_at,
            "verification_count": event.verification_count,
            "dispute_count": event.dispute_count,
            "already_recorded": True,
        }

    record = EventVerification(
        event_id=event.id,
        verifier_key=verifier_key,
        verifier_name=payload.name,
        status="verified" if payload.verdict == "confirm" else "rejected",
        method="api",
        notes=payload.notes,
        evidence_url=payload.evidence_url,
        verified_at=datetime.now(UTC),
    )
    db.add(record)
    if payload.verdict == "confirm":
        event.verification_count += 1
    else:
        event.dispute_count += 1
    await db.flush()
    return {
        "id": record.id,
        "event_id": event.id,
        "verdict": payload.verdict,
        "status": record.status,
        "created_at": record.created_at,
        "verification_count": event.verification_count,
        "dispute_count": event.dispute_count,
        "already_recorded": False,
    }
