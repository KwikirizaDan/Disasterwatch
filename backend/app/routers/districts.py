"""District, forecast, and risk endpoints."""

from datetime import date, timedelta
import uuid

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import func, select

from app.dependencies import DbSession
from app.models.district import District
from app.models.district_forecast import DistrictForecast
from app.models.district_risk_score import DistrictRiskScore
from app.schemas.district import (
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
