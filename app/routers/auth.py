"""Authenticated Clerk user routes."""

from fastapi import APIRouter

from app.dependencies import CurrentPrincipal
from app.schemas.auth import AuthUserOut, ClerkIdentityOut

router = APIRouter()


@router.get("/me", response_model=AuthUserOut, tags=["Authentication"])
async def get_authenticated_user(principal: CurrentPrincipal) -> AuthUserOut:
    """Return the Clerk identity linked to the active local user profile."""
    return AuthUserOut(
        user=principal.user,
        clerk=ClerkIdentityOut(
            user_id=principal.clerk_identity.user_id,
            session_id=principal.clerk_identity.session_id,
        ),
        permissions=[],
        notification_preferences=principal.user.notification_preferences,
    )
