"""Field-report intake (public), staff review and edits, admin deletion."""

from datetime import UTC, datetime
from functools import lru_cache
import logging
from typing import Annotated
import uuid

from fastapi import APIRouter, Depends, File, HTTPException, Query, Request, UploadFile, status
from sqlalchemy import func, or_, select

from app.auth.otp import Counter, RedisCounter
from app.config import settings
from app.dependencies import AdminUser, DbSession, StaffUser
from app.models.field_report import FieldReport
from app.schemas.field_report import (
    FieldReportCreate,
    FieldReportList,
    FieldReportModeration,
    FieldReportOut,
    FieldReportUpdate,
)
from app.routers._crud import apply_changes, get_or_404
from app.services.media import MediaError, clean_photo
from app.services.storage import MediaStorage, get_media_storage
from app.utils.geo import wkt_point


router = APIRouter()
logger = logging.getLogger(__name__)


@lru_cache
def get_upload_counter() -> Counter:
    return RedisCounter(settings.REDIS_URL)


@router.post("/media", status_code=status.HTTP_201_CREATED)
async def upload_report_photo(
    request: Request,
    file: Annotated[UploadFile, File(description="A JPEG, PNG or WebP photo")],
    storage: Annotated[MediaStorage, Depends(get_media_storage)],
    counter: Annotated[Counter, Depends(get_upload_counter)],
):
    """Store one photo for a report that is about to be sent. No sign-in needed, so each
    address may upload only ``MEDIA_UPLOADS_PER_HOUR`` photos an hour."""
    ip = request.client.host if request.client else "unknown"
    try:
        used = await counter.hit(f"media:ip:{ip}", 3600)
    except Exception:
        logger.exception("media_rate_limit_unavailable")
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Photo upload is unavailable. Send the report without photos.")
    if used > settings.MEDIA_UPLOADS_PER_HOUR:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Too many photos sent from this connection. Try again in an hour.")

    data = await file.read(settings.MEDIA_MAX_BYTES + 1)
    if len(data) > settings.MEDIA_MAX_BYTES:
        limit_mb = settings.MEDIA_MAX_BYTES // (1024 * 1024)
        raise HTTPException(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, f"That photo is over {limit_mb} MB. Send a smaller one.")
    try:
        cleaned = clean_photo(data, settings.MEDIA_MAX_DIMENSION)
    except MediaError as exc:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, str(exc)) from exc
    url = await storage.save(f"reports/{uuid.uuid4().hex}.jpg", cleaned)
    return {"url": url}


@router.post("", response_model=FieldReportOut, status_code=status.HTTP_201_CREATED)
async def create_field_report(
    payload: FieldReportCreate,
    db: DbSession,
    storage: Annotated[MediaStorage, Depends(get_media_storage)],
):
    # Photos must be ones uploaded through /media: no links to other sites.
    if any(not storage.owns(url) for url in payload.media_urls):
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "A photo could not be found. Remove it and add it again.")
    report = FieldReport(
        event_id=payload.event_id,
        district_id=payload.district_id,
        category_id=payload.category_id,
        title=payload.title,
        description=payload.description,
        severity=payload.severity,
        source=payload.source,
        location_name=payload.location_name,
        media_urls=payload.media_urls,
        is_anonymous=payload.is_anonymous,
        is_public=False,
        reporter_name=None if payload.is_anonymous else payload.reporter_name,
        reporter_email=None if payload.is_anonymous else payload.reporter_email,
        reporter_phone=None if payload.is_anonymous else payload.reporter_phone,
        report_metadata=payload.report_metadata,
    )
    if payload.latitude is not None and payload.longitude is not None:
        report.location = wkt_point(payload.longitude, payload.latitude)
        report.latitude_value = payload.latitude
        report.longitude_value = payload.longitude
    db.add(report)
    await db.flush()
    return report


@router.get("", response_model=FieldReportList)
async def list_field_reports(
    staff: StaffUser,
    db: DbSession,
    moderation_status: str | None = Query(None, alias="status"),
    severity: str | None = Query(None, pattern="^(low|medium|high|critical)$"),
    district_id: uuid.UUID | None = Query(None),
    q: str | None = Query(None, max_length=200),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    filters = []
    if moderation_status:
        filters.append(FieldReport.status == moderation_status)
    if severity:
        filters.append(FieldReport.severity == severity)
    if district_id:
        filters.append(FieldReport.district_id == district_id)
    if q:
        term = f"%{q.strip()}%"
        filters.append(or_(FieldReport.title.ilike(term), FieldReport.location_name.ilike(term)))
    total = await db.scalar(select(func.count()).select_from(FieldReport).where(*filters))
    reports = (
        await db.scalars(
            select(FieldReport)
            .where(*filters)
            .order_by(FieldReport.submitted_at.desc())
            .limit(limit)
            .offset(offset)
        )
    ).all()
    return {"items": reports, "total": int(total or 0), "limit": limit, "offset": offset}


@router.patch("/{report_id}/moderation", response_model=FieldReportOut)
async def moderate_field_report(
    report_id: uuid.UUID,
    payload: FieldReportModeration,
    staff: StaffUser,
    db: DbSession,
):
    report = await db.scalar(
        select(FieldReport).where(FieldReport.id == report_id).with_for_update()
    )
    if not report:
        raise HTTPException(status_code=404, detail="Field report not found")
    if payload.is_public and payload.status not in {"approved", "published"}:
        raise HTTPException(status_code=422, detail="Only approved reports can be public")
    report.status = payload.status
    report.moderation_notes = payload.notes
    report.moderated_by_id = staff.id
    report.moderated_at = datetime.now(UTC)
    report.is_public = payload.is_public
    await db.flush()
    # Reload server-set columns (updated_at) so the response does not lazy-load in async code.
    await db.refresh(report)
    return report


@router.get("/{report_id}", response_model=FieldReportOut)
async def get_field_report(report_id: uuid.UUID, staff: StaffUser, db: DbSession):
    return await get_or_404(db, FieldReport, report_id, "Field report")


@router.patch("/{report_id}", response_model=FieldReportOut)
async def update_field_report(
    report_id: uuid.UUID, payload: FieldReportUpdate, staff: StaffUser, db: DbSession
):
    report = await get_or_404(db, FieldReport, report_id, "Field report", lock=True)
    for required in ("district_id", "title", "description", "severity"):
        if required in payload.model_fields_set and getattr(payload, required) is None:
            raise HTTPException(status_code=422, detail=f"{required} cannot be empty")
    apply_changes(report, payload, point_field="location")
    if payload.latitude is not None and payload.longitude is not None:
        report.latitude_value = payload.latitude
        report.longitude_value = payload.longitude
    await db.flush()
    await db.refresh(report)
    return report


@router.delete("/{report_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_field_report(report_id: uuid.UUID, admin: AdminUser, db: DbSession):
    """Erase a report and the reporter details stored with it."""
    report = await get_or_404(db, FieldReport, report_id, "Field report", lock=True)
    await db.delete(report)
    await db.flush()
