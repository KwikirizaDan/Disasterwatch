"""Admin user management. Accounts are deactivated, never erased, so history stays linked."""

from datetime import UTC, datetime
import uuid

import structlog
from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import func, or_, select

from app.dependencies import AdminUser, DbSession
from app.models.user_profile import UserProfile
from app.routers._crud import apply_changes, get_or_404
from app.schemas.auth import AdminUserUpdate, UserList, UserProfileOut, UserRole


router = APIRouter()
logger = structlog.get_logger(__name__)


@router.get("", response_model=UserList)
async def list_users(
    admin: AdminUser,
    db: DbSession,
    role: UserRole | None = Query(None),
    active: bool | None = Query(None),
    q: str | None = Query(None, max_length=200),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    filters = []
    if role:
        filters.append(UserProfile.role == role)
    if active is not None:
        filters.append(UserProfile.is_active.is_(active))
    if q:
        term = f"%{q.strip()}%"
        filters.append(or_(UserProfile.email.ilike(term), UserProfile.full_name.ilike(term)))
    total = await db.scalar(select(func.count()).select_from(UserProfile).where(*filters))
    users = (
        await db.scalars(
            select(UserProfile).where(*filters).order_by(UserProfile.created_at.desc()).limit(limit).offset(offset)
        )
    ).all()
    return {"items": users, "total": int(total or 0), "limit": limit, "offset": offset}


@router.get("/{user_id}", response_model=UserProfileOut)
async def get_user(user_id: uuid.UUID, admin: AdminUser, db: DbSession):
    return await get_or_404(db, UserProfile, user_id, "User")


def _guard_self(admin: UserProfile, target: UserProfile, payload: AdminUserUpdate | None) -> None:
    if admin.id != target.id:
        return
    if payload is None or payload.is_active is False or (payload.role and payload.role != "admin"):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You cannot remove your own admin access. Ask another admin.",
        )


@router.patch("/{user_id}", response_model=UserProfileOut)
async def update_user(user_id: uuid.UUID, payload: AdminUserUpdate, admin: AdminUser, db: DbSession):
    user = await get_or_404(db, UserProfile, user_id, "User", lock=True)
    _guard_self(admin, user, payload)
    for required in ("role", "is_active"):
        if required in payload.model_fields_set and getattr(payload, required) is None:
            raise HTTPException(status_code=422, detail=f"{required} cannot be empty")
    old_role = user.role
    apply_changes(user, payload)
    if "is_active" in payload.model_fields_set:
        user.disabled_at = None if user.is_active else datetime.now(UTC)
    await db.flush()
    if old_role != user.role:
        # IDs only: never log emails or phone numbers.
        logger.info("user_role_changed", user_id=str(user.id), by=str(admin.id), old=old_role, new=user.role)
    return user


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def deactivate_user(user_id: uuid.UUID, admin: AdminUser, db: DbSession):
    """Block the account at once. Its reports, assignments and payments stay on record."""
    user = await get_or_404(db, UserProfile, user_id, "User", lock=True)
    _guard_self(admin, user, None)
    user.is_active = False
    user.disabled_at = datetime.now(UTC)
    await db.flush()
    logger.info("user_deactivated", user_id=str(user.id), by=str(admin.id))
