"""Rate-limited NGO and government API access."""

from datetime import UTC, datetime
import uuid

from fastapi import APIRouter, HTTPException, Query, Request, status
from sqlalchemy import func, select

from app.config import settings
from app.dependencies import ApiKeyAuth, DbSession
from app.models.api_key import APIKey
from app.models.disaster_event import DisasterEvent
from app.models.district import District
from app.models.district_risk_score import DistrictRiskScore
from app.schemas.disaster_event import DisasterEventList
from app.schemas.district import DistrictList, DistrictRiskScoreOut


router = APIRouter()


def _require_scope(api_key: APIKey, scope: str) -> None:
    if api_key.scopes and scope not in api_key.scopes and "*" not in api_key.scopes:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=f"Missing scope: {scope}")


async def _rate_limit(request: Request, api_key: APIKey) -> None:
    redis = getattr(request.app.state, "arq", None)
    if redis is None:
        return
    now = datetime.now(UTC)
    minute_key = f"api-rate:{api_key.key_id}:{now:%Y%m%d%H%M}"
    count = await redis.incr(minute_key)
    if count == 1:
        await redis.expire(minute_key, 120)
    if count > api_key.rate_limit_per_minute:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Per-minute API rate limit exceeded",
            headers={"Retry-After": "60"},
        )
    api_key.last_used_at = now
    if request.client:
        api_key.last_used_ip = request.client.host[:64]


@router.get("")
async def api_access_info(api_key: ApiKeyAuth):
    return {
        "tier": api_key.tier,
        "scopes": api_key.scopes or ["*"],
        "rate_limit_per_minute": api_key.rate_limit_per_minute,
        "monthly_quota": api_key.monthly_quota,
    }


@router.get("/events", response_model=DisasterEventList)
async def api_events(
    request: Request,
    api_key: ApiKeyAuth,
    db: DbSession,
    district_id: uuid.UUID | None = Query(None),
    category: str | None = Query(None),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    _require_scope(api_key, "events:read")
    await _rate_limit(request, api_key)
    filters = [
        DisasterEvent.is_active.is_(True),
        DisasterEvent.status.not_in(("false_alarm", "archived")),
    ]
    if district_id:
        filters.append(DisasterEvent.district_id == district_id)
    if category:
        filters.append(DisasterEvent.category.has(slug=category.lower()))
    total = await db.scalar(select(func.count()).select_from(DisasterEvent).where(*filters))
    events = (
        await db.scalars(
            select(DisasterEvent)
            .where(*filters)
            .order_by(DisasterEvent.event_date.desc())
            .limit(limit)
            .offset(offset)
        )
    ).all()
    return {"items": events, "total": int(total or 0), "limit": limit, "offset": offset}


@router.get("/districts", response_model=DistrictList)
async def api_districts(
    request: Request,
    api_key: ApiKeyAuth,
    db: DbSession,
):
    _require_scope(api_key, "districts:read")
    await _rate_limit(request, api_key)
    total = await db.scalar(
        select(func.count()).select_from(District).where(District.is_active.is_(True))
    )
    districts = (
        await db.scalars(
            select(District).where(District.is_active.is_(True)).order_by(District.name)
        )
    ).all()
    return {"items": districts, "total": int(total or 0)}


@router.get("/risk", response_model=list[DistrictRiskScoreOut])
async def api_risk_scores(
    request: Request,
    api_key: ApiKeyAuth,
    db: DbSession,
):
    _require_scope(api_key, "risk:read")
    await _rate_limit(request, api_key)
    rows = (
        await db.execute(
            select(DistrictRiskScore)
            .distinct(DistrictRiskScore.district_id)
            .order_by(DistrictRiskScore.district_id, DistrictRiskScore.calculated_at.desc())
        )
    ).scalars().all()
    return list(rows)
