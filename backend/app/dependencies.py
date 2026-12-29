"""Reusable FastAPI dependencies."""

from collections.abc import AsyncGenerator
from dataclasses import dataclass
from typing import Annotated

from fastapi import Depends, HTTPException, Security, status
from fastapi.security import APIKeyHeader
from sqlalchemy.ext.asyncio import AsyncSession
from supertokens_python.recipe.session import SessionContainer
from supertokens_python.recipe.session.framework.fastapi import verify_session

from app.auth.supertokens import (
    SessionIdentity,
    SuperTokensAccountError,
    SuperTokensProfileConflictError,
    SuperTokensServiceError,
    get_or_create_profile,
)
from app.db.engine import AsyncSessionLocal
from app.models.api_key import APIKey
from app.models.user_profile import UserProfile
from app.utils.security import verify_api_key


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)

DbSession = Annotated[AsyncSession, Depends(get_db)]


@dataclass(frozen=True, slots=True)
class AuthenticatedPrincipal:
    user: UserProfile
    identity: SessionIdentity


async def get_session_principal(
    session: Annotated[SessionContainer, Depends(verify_session())],
    db: DbSession,
) -> AuthenticatedPrincipal:
    """Resolve the SuperTokens session to an active local user profile.

    ``verify_session`` raises SuperTokens errors for a missing, expired or
    invalid session; the SuperTokens middleware turns them into 401 responses
    (``try refresh token`` for an expired access token).
    """
    identity = SessionIdentity(
        user_id=session.get_user_id(),
        session_handle=session.get_handle(),
    )
    try:
        user = await get_or_create_profile(db, identity)
    except (SuperTokensAccountError, SuperTokensProfileConflictError) as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        ) from exc
    except SuperTokensServiceError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="User provisioning is temporarily unavailable",
        ) from exc

    return AuthenticatedPrincipal(user=user, identity=identity)


CurrentPrincipal = Annotated[AuthenticatedPrincipal, Depends(get_session_principal)]


async def get_current_user(principal: CurrentPrincipal) -> UserProfile:
    return principal.user


CurrentUser = Annotated[UserProfile, Depends(get_current_user)]


async def get_admin_user(user: CurrentUser) -> UserProfile:
    if user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    return user


AdminUser = Annotated[UserProfile, Depends(get_admin_user)]


#: Roles allowed to create and edit disasters, categories and assignments.
STAFF_ROLES = frozenset({"admin", "moderator"})


async def get_staff_user(user: CurrentUser) -> UserProfile:
    if user.role not in STAFF_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Staff access required")
    return user


StaffUser = Annotated[UserProfile, Depends(get_staff_user)]


async def get_api_key(
    key: Annotated[str | None, Security(api_key_header)],
    db: DbSession,
) -> APIKey:
    if not key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="X-API-Key header is required",
        )
    record = await verify_api_key(db, key)
    if not record or not record.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid API key")
    owner = await db.get(UserProfile, record.user_id)
    if not owner or not owner.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid API key")
    if record.expires_at is not None:
        from datetime import UTC, datetime

        if record.expires_at.replace(tzinfo=record.expires_at.tzinfo or UTC) <= datetime.now(UTC):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Expired API key")
    return record


ApiKeyAuth = Annotated[APIKey, Depends(get_api_key)]
