"""Districts (public reads, admin create/update/deactivate), forecasts and risk."""

from datetime import date, timedelta
import uuid

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import func, or_, select

from app.dependencies import AdminUser, DbSession
from app.models.district import District
from app.models.district_forecast import DistrictForecast
from app.models.district_risk_score import DistrictRiskScore
from app.routers._crud import apply_changes, get_or_404, slugify
from app.schemas.district import (
    DistrictCreate,
    DistrictUpdate,
    DistrictForecastList,
    DistrictForecastOut,
    DistrictList,
    DistrictOut,
    DistrictRiskScoreOut,
)


router = APIRouter()


@router.get("", response_model=DistrictList)
async def list_districts(
    db: DbSession,
    region: str | None = Query(None, max_length=120),
    active_only: bool = Query(True),
):
    filters = []
    if region:
        filters.append(District.region.ilike(region.strip()))
    if active_only:
        filters.append(District.is_active.is_(True))
    total = await db.scalar(select(func.count()).select_from(District).where(*filters))
    districts = (
        await db.scalars(
            select(District).where(*filters).order_by(District.region, District.name)
        )
    ).all()
    return {"items": districts, "total": int(total or 0)}


@router.get("/{district_id}", response_model=DistrictOut)
async def get_district(district_id: uuid.UUID, db: DbSession):
    district = await db.get(District, district_id)
    if not district or not district.is_active:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="District not found")
    return district


@router.get("/{district_id}/forecast", response_model=DistrictForecastList)
async def get_district_forecast(
    district_id: uuid.UUID,
    db: DbSession,
    date_from: date | None = Query(None),
    days: int = Query(7, ge=1, le=14),
):
    district = await db.get(District, district_id)
    if not district or not district.is_active:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="District not found")
    start = date_from or date.today()
    filters = [
        DistrictForecast.district_id == district_id,
        DistrictForecast.forecast_date >= start,
        DistrictForecast.forecast_date <= start + timedelta(days=days - 1),
    ]
    forecasts = (
        await db.scalars(
            select(DistrictForecast)
            .where(*filters)
            .order_by(DistrictForecast.forecast_date)
        )
    ).all()
    # One row per day: WeatherAPI when it has that day, else Open-Meteo.
    by_day: dict[date, DistrictForecast] = {}
    for row in forecasts:
        current = by_day.get(row.forecast_date)
        if current is None or (row.model == "weatherapi" and current.model != "weatherapi"):
            by_day[row.forecast_date] = row
    forecasts = [by_day[day] for day in sorted(by_day)]
    return {"district_id": district_id, "items": forecasts, "total": len(forecasts)}


@router.get("/{district_id}/risk", response_model=DistrictRiskScoreOut)
async def get_district_risk(district_id: uuid.UUID, db: DbSession):
    district = await db.get(District, district_id)
    if not district or not district.is_active:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="District not found")
    score = await db.scalar(
        select(DistrictRiskScore)
        .where(DistrictRiskScore.district_id == district_id)
        .order_by(DistrictRiskScore.calculated_at.desc())
        .limit(1)
    )
    if not score:
        raise HTTPException(status_code=404, detail="Risk score has not been calculated")
    return score


async def _ensure_unique_district(
    db: DbSession, slug: str | None, code: str | None, current: uuid.UUID | None = None
):
    clauses = []
    if slug:
        clauses.append(District.slug == slug)
    if code:
        clauses.append(District.code == code)
    if not clauses:
        return
    query = select(District.id).where(or_(*clauses))
    if current:
        query = query.where(District.id != current)
    if await db.scalar(query.limit(1)):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="A district with this slug or code exists")


@router.post("", response_model=DistrictOut, status_code=status.HTTP_201_CREATED)
async def create_district(payload: DistrictCreate, admin: AdminUser, db: DbSession):
    slug = payload.slug or slugify(payload.name)
    await _ensure_unique_district(db, slug, payload.code)
    district = District(name=payload.name, slug=slug, country_code=payload.country_code)
    apply_changes(district, payload, point_field="center_location", skip=frozenset({"slug"}))
    if district.is_active is None:
        district.is_active = True
    db.add(district)
    await db.flush()
    await db.refresh(district)
    return district


@router.patch("/{district_id}", response_model=DistrictOut)
async def update_district(
    district_id: uuid.UUID, payload: DistrictUpdate, admin: AdminUser, db: DbSession
):
    district = await get_or_404(db, District, district_id, "District", lock=True)
    for required in ("name", "country_code", "is_active"):
        if required in payload.model_fields_set and getattr(payload, required) is None:
            raise HTTPException(status_code=422, detail=f"{required} cannot be empty")
    await _ensure_unique_district(db, None, payload.code, district.id)
    apply_changes(district, payload, point_field="center_location")
    await db.flush()
    await db.refresh(district)
    return district


@router.delete("/{district_id}", status_code=status.HTTP_204_NO_CONTENT)
async def deactivate_district(district_id: uuid.UUID, admin: AdminUser, db: DbSession):
    """Deactivate rather than erase: events, reports and forecasts point at districts."""
    district = await get_or_404(db, District, district_id, "District", lock=True)
    district.is_active = False
    await db.flush()
