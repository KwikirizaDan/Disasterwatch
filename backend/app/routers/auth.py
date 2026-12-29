"""Authenticated user routes.

Sign-up, sign-in, sign-out, session refresh and password reset are served by
the SuperTokens middleware under ``SUPERTOKENS_API_BASE_PATH`` (``/auth``).
"""

from fastapi import APIRouter, HTTPException

from app.config import settings
from app.dependencies import CurrentPrincipal, DbSession
from app.routers._crud import apply_changes
from app.schemas.auth import AuthUserOut, ProfileUpdate, SessionIdentityOut

router = APIRouter()


def _auth_out(principal) -> AuthUserOut:
    return AuthUserOut(
        user=principal.user,
        session=SessionIdentityOut(
            user_id=principal.identity.user_id,
            session_handle=principal.identity.session_handle,
        ),
        permissions=[],
        notification_preferences=principal.user.notification_preferences,
    )


@router.get("/providers", tags=["Authentication"])
async def list_sign_in_providers() -> dict[str, object]:
    """Public: which social sign-in buttons the login page may show."""
    return {
        "social": settings.social_providers,
        "sign_up_open": settings.SUPERTOKENS_ALLOW_SIGN_UP,
        "email_link": settings.SUPERTOKENS_EMAIL_LINK_LOGIN_ENABLED,
        "phone_code": settings.SUPERTOKENS_PHONE_LOGIN_ENABLED,
    }


@router.get("/me", response_model=AuthUserOut, tags=["Authentication"])
async def get_authenticated_user(principal: CurrentPrincipal) -> AuthUserOut:
    """Return the session identity linked to the active local user profile."""
    return _auth_out(principal)


@router.patch("/me", response_model=AuthUserOut, tags=["Authentication"])
async def update_own_profile(
    payload: ProfileUpdate, principal: CurrentPrincipal, db: DbSession
) -> AuthUserOut:
    """Edit your own name, organization and preferences. Role and status are admin-only."""
    for required in ("locale", "timezone", "notification_preferences"):
        if required in payload.model_fields_set and getattr(payload, required) is None:
            raise HTTPException(status_code=422, detail=f"{required} cannot be empty")
    apply_changes(principal.user, payload)
    await db.flush()
    await db.refresh(principal.user)
    return _auth_out(principal)
