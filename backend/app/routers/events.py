"""Disaster events: public reads, staff create/update, admin archive."""

from datetime import date
import uuid

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import joinedload

from app.dependencies import AdminUser, DbSession, StaffUser
from app.models.disaster_event import DisasterEvent
from app.models.district import District
from app.models.event_category import EventCategory
from app.routers._crud import apply_changes, get_or_404
from app.models.field_report import FieldReport
from app.schemas.disaster_event import (
    DisasterEventCreate,
    DisasterEventList,
    DisasterEventOut,
    DisasterEventUpdate,
    EventStatus,
    RelatedEventList,
    StaffEventList,
)
from app.services.neo4j import related_events, sync_after_commit
from app.services.notifications import enqueue_event_alerts


router = APIRouter()
#: Mounted at ``/v1/staff/events``.
staff_router = APIRouter()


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
    await _attach_public_photos(db, events)
    return {"items": events, "total": int(total or 0), "limit": limit, "offset": offset}


PUBLIC_REPORT_STATUSES = ("approved", "published")
PHOTOS_PER_EVENT = 3


async def _attach_public_photos(db: DbSession, events) -> None:
    """Set ``event.photos`` from field reports a reviewer approved and made public.

    Unreviewed uploads never reach public pages: a photo appears only after moderation.
    """
    ids = [e.id for e in events]
    if not ids:
        return
    rows = await db.execute(
        select(FieldReport.event_id, FieldReport.media_urls)
        .where(
            FieldReport.event_id.in_(ids),
            FieldReport.is_public.is_(True),
            FieldReport.status.in_(PUBLIC_REPORT_STATUSES),
            func.cardinality(FieldReport.media_urls) > 0,
        )
        .order_by(FieldReport.moderated_at.desc().nulls_last(), FieldReport.submitted_at.desc())
    )
    photos: dict = {}
    for event_id, urls in rows:
        bucket = photos.setdefault(event_id, [])
        bucket.extend(u for u in urls if len(bucket) < PHOTOS_PER_EVENT)
    for event in events:
        event.photos = photos.get(event.id, [])


@router.get("/{event_id}", response_model=DisasterEventOut)
async def get_event(event_id: uuid.UUID, db: DbSession):
    event = await db.scalar(
        select(DisasterEvent)
        .options(joinedload(DisasterEvent.category), joinedload(DisasterEvent.district))
        .where(DisasterEvent.id == event_id)
    )
    if not event or not event.is_active or event.status in {"false_alarm", "archived"}:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")
    await _attach_public_photos(db, [event])
    return event


@router.get("/{event_id}/related", response_model=RelatedEventList)
async def get_related_events(
    event_id: uuid.UUID, db: DbSession, limit: int = Query(6, ge=1, le=20)
):
    """Public events in the same district or with the same hazard.

    Uses the Neo4j graph when it is configured and reachable, else PostgreSQL.
    Either way the events are read from PostgreSQL, so only public events show.
    """
    event = await db.get(DisasterEvent, event_id)
    if not event or not event.is_active or event.status in {"false_alarm", "archived"}:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")
    public = (
        DisasterEvent.is_active.is_(True),
        DisasterEvent.status.not_in(("false_alarm", "archived")),
        DisasterEvent.id != event_id,
    )
    options = (joinedload(DisasterEvent.category), joinedload(DisasterEvent.district))
    graph = await related_events(event_id, limit)
    if graph is not None:
        ids = [uuid.UUID(row["id"]) for row in graph]
        found = {
            e.id: e
            for e in (
                await db.scalars(
                    select(DisasterEvent).options(*options).where(DisasterEvent.id.in_(ids), *public)
                )
            ).unique()
        }
        items = [found[i] for i in ids if i in found]
        source = "graph"
    else:
        links = [DisasterEvent.category_id == event.category_id]
        if event.district_id:
            links.append(DisasterEvent.district_id == event.district_id)
        items = (
            await db.scalars(
                select(DisasterEvent)
                .options(*options)
                .where(*public, or_(*links))
                .order_by(DisasterEvent.event_date.desc())
                .limit(limit)
            )
        ).unique().all()
        source = "database"
    return {
        "source": source,
        "items": [
            {
                "event": item,
                "same_district": bool(event.district_id) and item.district_id == event.district_id,
                "same_hazard": item.category_id == event.category_id,
            }
            for item in items
        ],
    }


@router.post("/{event_id}/broadcast", status_code=status.HTTP_202_ACCEPTED)
async def broadcast_event(event_id: uuid.UUID, admin: AdminUser, db: DbSession):
    event = await db.get(DisasterEvent, event_id)
    if not event or not event.is_active:
        raise HTTPException(status_code=404, detail="Event not found")
    result = await enqueue_event_alerts(event.id)
    return result


async def _load_event(db: DbSession, event_id: uuid.UUID) -> DisasterEvent:
    event = await db.scalar(
        select(DisasterEvent)
        .options(joinedload(DisasterEvent.category), joinedload(DisasterEvent.district))
        .where(DisasterEvent.id == event_id)
        .execution_options(populate_existing=True)
    )
    if event is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")
    return event


async def _check_links(db: DbSession, category_id: uuid.UUID | None, district_id: uuid.UUID | None):
    if category_id is not None:
        category = await db.get(EventCategory, category_id)
        if category is None or not category.is_active:
            raise HTTPException(status_code=422, detail="Unknown or inactive category")
    if district_id is not None:
        district = await db.get(District, district_id)
        if district is None or not district.is_active:
            raise HTTPException(status_code=422, detail="Unknown or inactive district")


@staff_router.get("", response_model=StaffEventList)
async def list_events_for_staff(
    staff: StaffUser,
    db: DbSession,
    event_status: EventStatus | None = Query(None, alias="status"),
    severity: int | None = Query(None, ge=1, le=4),
    category_id: uuid.UUID | None = Query(None),
    q: str | None = Query(None, max_length=200),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    """Every event, including unverified and archived ones, for the staff console."""
    filters = []
    if event_status:
        filters.append(DisasterEvent.status == event_status)
    if severity:
        filters.append(DisasterEvent.severity == severity)
    if category_id:
        filters.append(DisasterEvent.category_id == category_id)
    if q:
        filters.append(DisasterEvent.title.ilike(f"%{q.strip()}%"))
    total = await db.scalar(select(func.count()).select_from(DisasterEvent).where(*filters))
    events = (
        await db.scalars(
            select(DisasterEvent)
            .options(joinedload(DisasterEvent.category), joinedload(DisasterEvent.district))
            .where(*filters)
            .order_by(DisasterEvent.updated_at.desc())
            .limit(limit)
            .offset(offset)
        )
    ).all()
    return {"items": events, "total": int(total or 0), "limit": limit, "offset": offset}


@router.post("", response_model=DisasterEventOut, status_code=status.HTTP_201_CREATED)
async def create_event(payload: DisasterEventCreate, staff: StaffUser, db: DbSession):
    """Create an event. It is not broadcast: alerts need a separate, explicit approval."""
    await _check_links(db, payload.category_id, payload.district_id)
    event = DisasterEvent(
        category_id=payload.category_id,
        title=payload.title,
        event_date=payload.event_date,
        severity=payload.severity,
        status=payload.status,
        is_active=payload.status != "archived",
    )
    apply_changes(event, payload, point_field="location")
    db.add(event)
    await db.flush()
    sync_after_commit(db, event.id)
    return await _load_event(db, event.id)


@router.patch("/{event_id}", response_model=DisasterEventOut)
async def update_event(
    event_id: uuid.UUID, payload: DisasterEventUpdate, staff: StaffUser, db: DbSession
):
    event = await get_or_404(db, DisasterEvent, event_id, "Event", lock=True)
    await _check_links(db, payload.category_id, payload.district_id)
    if "category_id" in payload.model_fields_set and payload.category_id is None:
        raise HTTPException(status_code=422, detail="category_id cannot be removed")
    for required in ("title", "event_date", "severity", "status", "response_status"):
        if required in payload.model_fields_set and getattr(payload, required) is None:
            raise HTTPException(status_code=422, detail=f"{required} cannot be empty")
    apply_changes(event, payload, point_field="location")
    if event.event_start and event.event_end and event.event_end < event.event_start:
        raise HTTPException(status_code=422, detail="event_end must not be before event_start")
    if event.status == "archived":
        event.is_active = False
    elif "status" in payload.model_fields_set:
        event.is_active = True
    await db.flush()
    sync_after_commit(db, event.id)
    return await _load_event(db, event.id)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
async def archive_event(event_id: uuid.UUID, admin: AdminUser, db: DbSession):
    """Archive rather than erase: verifications, reports and alert logs point at the event."""
    event = await get_or_404(db, DisasterEvent, event_id, "Event", lock=True)
    event.status = "archived"
    event.is_active = False
    await db.flush()
    sync_after_commit(db, event.id)
