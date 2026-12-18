"""Authenticated user routes.

Sign-up, sign-in, sign-out, session refresh and password reset are served by
the SuperTokens middleware under ``SUPERTOKENS_API_BASE_PATH`` (``/auth``).
"""

from fastapi import APIRouter

from app.dependencies import CurrentPrincipal
from app.schemas.auth import AuthUserOut, SessionIdentityOut

router = APIRouter()


@router.get("/me", response_model=AuthUserOut, tags=["Authentication"])
async def get_authenticated_user(principal: CurrentPrincipal) -> AuthUserOut:
    """Return the session identity linked to the active local user profile."""
    return AuthUserOut(
        user=principal.user,
        session=SessionIdentityOut(
            user_id=principal.identity.user_id,
            session_handle=principal.identity.session_handle,
        ),
        permissions=[],
        notification_preferences=principal.user.notification_preferences,
    )
