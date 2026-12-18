"""Reusable FastAPI dependencies."""

from collections.abc import AsyncGenerator
from dataclasses import dataclass
from typing import Annotated

from fastapi import Depends, HTTPException, Security, status
from fastapi.security import APIKeyHeader, HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.clerk import (
    ClerkAccountError,
    ClerkAuthenticationError,
    ClerkConfigurationError,
    ClerkIdentity,
    ClerkProfileConflictError,
    ClerkServiceError,
    get_or_create_clerk_profile,
    verify_clerk_session_token,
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


bearer_scheme = HTTPBearer(auto_error=False)
api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)

DbSession = Annotated[AsyncSession, Depends(get_db)]


@dataclass(frozen=True, slots=True)
class AuthenticatedPrincipal:
    user: UserProfile
    clerk_identity: ClerkIdentity


async def get_clerk_principal(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None,
        Security(bearer_scheme),
    ],
    db: DbSession,
) -> AuthenticatedPrincipal:
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or missing Clerk session token",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if not credentials:
        raise unauthorized

    try:
        identity = await verify_clerk_session_token(credentials.credentials)
    except ClerkAuthenticationError as exc:
        raise unauthorized from exc
    except (ClerkConfigurationError, ClerkServiceError) as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Clerk authentication is temporarily unavailable",
        ) from exc

    try:
        user = await get_or_create_clerk_profile(db, identity)
    except ClerkAccountError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        ) from exc
    except ClerkProfileConflictError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        ) from exc
    except (ClerkConfigurationError, ClerkServiceError) as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Clerk user provisioning is temporarily unavailable",
        ) from exc

    return AuthenticatedPrincipal(user=user, clerk_identity=identity)


CurrentPrincipal = Annotated[AuthenticatedPrincipal, Depends(get_clerk_principal)]


async def get_current_user(principal: CurrentPrincipal) -> UserProfile:
    return principal.user


CurrentUser = Annotated[UserProfile, Depends(get_current_user)]


async def get_admin_user(user: CurrentUser) -> UserProfile:
    if user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    return user


AdminUser = Annotated[UserProfile, Depends(get_admin_user)]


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
