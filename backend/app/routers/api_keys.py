"""Self-service API keys for the signed-in user. The raw key is shown once."""

from datetime import UTC, datetime
import uuid

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import func, select

from app.dependencies import CurrentUser, DbSession
from app.models.api_key import APIKey
from app.schemas.api_key import APIKeyCreate, APIKeyCreated, APIKeyOut
from app.utils.security import create_api_key


router = APIRouter()
MAX_ACTIVE_KEYS = 5


async def _own_key(db: DbSession, user_id: uuid.UUID, key_id: uuid.UUID) -> APIKey:
    key = await db.scalar(select(APIKey).where(APIKey.id == key_id, APIKey.user_id == user_id))
    if key is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="API key not found")
    return key


@router.get("", response_model=list[APIKeyOut])
async def list_api_keys(user: CurrentUser, db: DbSession):
    return (await db.scalars(select(APIKey).where(APIKey.user_id == user.id).order_by(APIKey.created_at.desc()))).all()


@router.post("", response_model=APIKeyCreated, status_code=status.HTTP_201_CREATED)
async def create_my_api_key(payload: APIKeyCreate, user: CurrentUser, db: DbSession):
    active = await db.scalar(
        select(func.count()).select_from(APIKey).where(APIKey.user_id == user.id, APIKey.is_active.is_(True))
    )
    if int(active or 0) >= MAX_ACTIVE_KEYS:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=f"Revoke a key first: the limit is {MAX_ACTIVE_KEYS}")
    if payload.expires_at and payload.expires_at <= datetime.now(UTC):
        raise HTTPException(status_code=422, detail="expires_at must be in the future")
    raw_key, key_id, prefix, key_hash = create_api_key(payload.name)
    record = APIKey(
        user_id=user.id,
        key_id=key_id,
        name=payload.name,
        key_prefix=prefix,
        key_hash=key_hash,
        scopes=["events:read", "districts:read", "risk:read"],
        expires_at=payload.expires_at,
        is_active=True,
    )
    db.add(record)
    await db.flush()
    await db.refresh(record)
    return {
        **APIKeyOut.model_validate(record).model_dump(),
        "key": raw_key,
    }


@router.delete("/{key_id}", status_code=status.HTTP_204_NO_CONTENT)
async def revoke_api_key(key_id: uuid.UUID, user: CurrentUser, db: DbSession):
    key = await _own_key(db, user.id, key_id)
    if key.is_active:
        key.is_active = False
        key.revoked_at = datetime.now(UTC)
        await db.flush()
