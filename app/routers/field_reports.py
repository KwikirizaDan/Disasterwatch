"""Field-report intake and administrator moderation."""

from datetime import UTC, datetime
import uuid

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import func, select

from app.dependencies import AdminUser, DbSession
from app.models.field_report import FieldReport
from app.schemas.field_report import (
    FieldReportCreate,
    FieldReportList,
    FieldReportModeration,
    FieldReportOut,
)
from app.utils.geo import wkt_point


router = APIRouter()


@router.post("", response_model=FieldReportOut, status_code=status.HTTP_201_CREATED)
async def create_field_report(payload: FieldReportCreate, db: DbSession):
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
    admin: AdminUser,
    db: DbSession,
    moderation_status: str | None = Query(None, alias="status"),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    filters = []
    if moderation_status:
        filters.append(FieldReport.status == moderation_status)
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
    admin: AdminUser,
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
    report.moderated_by_id = admin.id
    report.moderated_at = datetime.now(UTC)
    report.is_public = payload.is_public
    await db.flush()
    return report
