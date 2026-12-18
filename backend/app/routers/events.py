"""Public disaster-event endpoints."""

from datetime import date
import uuid

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import joinedload

from app.dependencies import AdminUser, DbSession
from app.models.disaster_event import DisasterEvent
from app.schemas.disaster_event import DisasterEventList, DisasterEventOut
from app.services.notifications import enqueue_event_alerts


router = APIRouter()


@router.get("", response_model=DisasterEventList)
async def list_events(
    db: DbSession,
    district_id: uuid.UUID | None = Query(None),
    category: str | None = Query(None, max_length=100),
    severity: int | None = Query(None, ge=1, le=4),
    date_from: date | None = Query(None),
    date_to: date | None = Query(None),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    if date_from and date_to and date_from > date_to:
        raise HTTPException(status_code=422, detail="date_from must not be after date_to")

    filters = [
        DisasterEvent.is_active.is_(True),
        DisasterEvent.status.not_in(("false_alarm", "archived")),
    ]
    if district_id:
        filters.append(DisasterEvent.district_id == district_id)
    if category:
        filters.append(DisasterEvent.category.has(slug=category.strip().lower()))
    if severity:
        filters.append(DisasterEvent.severity >= severity)
    if date_from:
        filters.append(DisasterEvent.event_date >= date_from)
    if date_to:
        filters.append(DisasterEvent.event_date <= date_to)

    total = await db.scalar(select(func.count()).select_from(DisasterEvent).where(*filters))
    events = (
        await db.scalars(
            select(DisasterEvent)
            .options(joinedload(DisasterEvent.category), joinedload(DisasterEvent.district))
            .where(*filters)
            .order_by(DisasterEvent.event_date.desc(), DisasterEvent.created_at.desc())
            .limit(limit)
            .offset(offset)
        )
    ).all()
    return {"items": events, "total": int(total or 0), "limit": limit, "offset": offset}


@router.get("/{event_id}", response_model=DisasterEventOut)
async def get_event(event_id: uuid.UUID, db: DbSession):
    event = await db.scalar(
        select(DisasterEvent)
        .options(joinedload(DisasterEvent.category), joinedload(DisasterEvent.district))
        .where(DisasterEvent.id == event_id)
    )
    if not event or not event.is_active or event.status in {"false_alarm", "archived"}:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")
    return event


@router.post("/{event_id}/broadcast", status_code=status.HTTP_202_ACCEPTED)
async def broadcast_event(event_id: uuid.UUID, admin: AdminUser, db: DbSession):
    event = await db.get(DisasterEvent, event_id)
    if not event or not event.is_active:
        raise HTTPException(status_code=404, detail="Event not found")
    result = await enqueue_event_alerts(event.id)
    return result
