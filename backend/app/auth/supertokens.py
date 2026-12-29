"""SuperTokens initialisation and local user-profile resolution.

SuperTokens owns credentials and sessions (email/password sign-up, sign-in,
sign-out, refresh and password reset under ``SUPERTOKENS_API_BASE_PATH``).
PostgreSQL ``user_profiles`` stays the source of truth for roles and app data;
each profile is linked by ``auth_provider='supertokens'`` and
``auth_subject=<SuperTokens user ID>``.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from typing import Any

from email_validator import EmailNotValidError, validate_email
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from supertokens_python import InputAppInfo, SupertokensConfig, init
from supertokens_python.asyncio import get_user, list_users_by_account_info
from supertokens_python.recipe import emailpassword, session, thirdparty
from supertokens_python.recipe.emailpassword.interfaces import APIInterface
from supertokens_python.recipe.thirdparty import (
    ProviderClientConfig,
    ProviderConfig,
    ProviderInput,
)
from supertokens_python.recipe.thirdparty.interfaces import (
    RecipeInterface as ThirdPartyRecipeInterface,
)
from supertokens_python.recipe.thirdparty.interfaces import SignInUpNotAllowed
from supertokens_python.recipe.thirdparty.types import ThirdPartyInfo
from supertokens_python.types import User
from supertokens_python.types.base import AccountInfoInput

from app.config import Settings, settings
from app.models.user_profile import UserProfile

AUTH_PROVIDER = "supertokens"

_initialised = False


class SuperTokensAccountError(Exception):
    """The SuperTokens account cannot be used with the local API."""


class SuperTokensProfileConflictError(Exception):
    """A SuperTokens identity cannot be safely linked to the local user model."""


class SuperTokensServiceError(Exception):
    """The SuperTokens core could not be reached or returned an unexpected response."""


@dataclass(frozen=True, slots=True)
class SessionIdentity:
    user_id: str
    session_handle: str


@dataclass(frozen=True, slots=True)
class SuperTokensUserDetails:
    """What the local profile needs. Phone numbers are never copied locally."""

    email: str | None
    email_verified: bool
    has_phone_login: bool = False


def _override_email_password_apis(config: Settings):
    def override(original: APIInterface) -> APIInterface:
        # Staff accounts can be invite-only: the admin creates them through
        # the SuperTokens dashboard or core API, and public sign-up is closed.
        original.disable_sign_up_post = not config.SUPERTOKENS_ALLOW_SIGN_UP
        return original

    return override


SIGN_UP_CLOSED = "New accounts are by invitation only. Ask an administrator for access."


def social_provider_inputs(config: Settings) -> list[ProviderInput]:
    """Build provider configs for every social provider with full credentials."""
    enabled = set(config.social_providers)
    providers: list[ProviderInput] = []
    if "google" in enabled:
        providers.append(
            ProviderInput(
                config=ProviderConfig(
                    third_party_id="google",
                    clients=[
                        ProviderClientConfig(
                            client_id=config.SUPERTOKENS_GOOGLE_CLIENT_ID,
                            client_secret=config.SUPERTOKENS_GOOGLE_CLIENT_SECRET,
                        )
                    ],
                )
            )
        )
    if "active-directory" in enabled:
        providers.append(
            ProviderInput(
                config=ProviderConfig(
                    third_party_id="active-directory",
                    name="Microsoft",
                    clients=[
                        ProviderClientConfig(
                            client_id=config.SUPERTOKENS_MICROSOFT_CLIENT_ID,
                            client_secret=config.SUPERTOKENS_MICROSOFT_CLIENT_SECRET,
                            scope=["openid", "email", "profile"],
                            additional_config={
                                "directoryId": config.SUPERTOKENS_MICROSOFT_DIRECTORY_ID
                                or "common"
                            },
                        )
                    ],
                )
            )
        )
    if "github" in enabled:
        providers.append(
            ProviderInput(
                config=ProviderConfig(
                    third_party_id="github",
                    clients=[
                        ProviderClientConfig(
                            client_id=config.SUPERTOKENS_GITHUB_CLIENT_ID,
                            client_secret=config.SUPERTOKENS_GITHUB_CLIENT_SECRET,
                        )
                    ],
                )
            )
        )
    return providers


def _override_third_party_functions(config: Settings):
    def override(original: ThirdPartyRecipeInterface) -> ThirdPartyRecipeInterface:
        original_sign_in_up = original.sign_in_up

        async def sign_in_up(
            third_party_id,
            third_party_user_id,
            email,
            is_verified,
            oauth_tokens,
            raw_user_info_from_provider,
            session,
            should_try_linking_with_session_user,
            tenant_id,
            user_context,
        ):
            if not config.SUPERTOKENS_ALLOW_SIGN_UP:
                # When sign-up is closed, a social login may only reach an
                # account that already exists for this provider identity.
                existing = await list_users_by_account_info(
                    tenant_id,
                    AccountInfoInput(
                        third_party=ThirdPartyInfo(third_party_user_id, third_party_id)
                    ),
                    user_context=user_context,
                )
                if not existing:
                    return SignInUpNotAllowed(SIGN_UP_CLOSED)
            return await original_sign_in_up(
                third_party_id,
                third_party_user_id,
                email,
                is_verified,
                oauth_tokens,
                raw_user_info_from_provider,
                session,
                should_try_linking_with_session_user,
                tenant_id,
                user_context,
            )

        original.sign_in_up = sign_in_up
        return original

    return override


def init_supertokens(config: Settings = settings) -> None:
    """Initialise the SuperTokens SDK once per process.

    ``init`` does not contact the core; the first auth request does.
    """
    global _initialised
    if _initialised:
        return

    recipe_list = [
        session.init(cookie_domain=config.SUPERTOKENS_COOKIE_DOMAIN or None),
        emailpassword.init(
            override=emailpassword.InputOverrideConfig(
                apis=_override_email_password_apis(config),
            ),
        ),
    ]
    providers = social_provider_inputs(config)
    if providers:
        recipe_list.append(
            thirdparty.init(
                sign_in_and_up_feature=thirdparty.SignInAndUpFeature(providers=providers),
                override=thirdparty.ThirdPartyOverrideConfig(
                    functions=_override_third_party_functions(config),
                ),
            )
        )
    if config.SUPERTOKENS_PHONE_LOGIN_ENABLED or config.SUPERTOKENS_EMAIL_LINK_LOGIN_ENABLED:
        from app.auth.otp import passwordless_recipe

        recipe_list.append(passwordless_recipe(config))

    init(
        app_info=InputAppInfo(
            app_name=config.SUPERTOKENS_APP_NAME,
            api_domain=config.SUPERTOKENS_API_DOMAIN,
            website_domain=config.SUPERTOKENS_WEBSITE_DOMAIN,
            api_base_path=config.SUPERTOKENS_API_BASE_PATH,
            website_base_path=config.SUPERTOKENS_WEBSITE_BASE_PATH,
        ),
        supertokens_config=SupertokensConfig(
            connection_uri=config.SUPERTOKENS_CONNECTION_URI,
            api_key=config.SUPERTOKENS_API_KEY or None,
        ),
        framework="fastapi",
        mode="asgi",
        telemetry=False,
        recipe_list=recipe_list,
    )
    _initialised = True


def user_details(user: User) -> SuperTokensUserDetails:
    """Return the identity to link from a SuperTokens user.

    Email/password users are staff or registered users; phone-code users are
    public subscribers and may have no email at all.
    """
    email_method = next((method for method in user.login_methods if method.email), None)
    has_phone = any(method.phone_number for method in user.login_methods)
    if email_method is None or email_method.email is None:
        if has_phone:
            return SuperTokensUserDetails(email=None, email_verified=False, has_phone_login=True)
        raise SuperTokensProfileConflictError(
            "An email address or phone number is required for API access"
        )
    try:
        email = validate_email(email_method.email, check_deliverability=False).normalized
    except EmailNotValidError as exc:
        raise SuperTokensProfileConflictError(
            "A valid email address is required for API access"
        ) from exc
    if len(email) > 320:
        raise SuperTokensProfileConflictError("The email address is too long")
    return SuperTokensUserDetails(
        email=email, email_verified=email_method.verified, has_phone_login=has_phone
    )


async def fetch_supertokens_user(user_id: str) -> SuperTokensUserDetails:
    try:
        user = await get_user(user_id)
    except Exception as exc:  # The SDK raises plain exceptions for core errors.
        raise SuperTokensServiceError("Unable to retrieve the SuperTokens user") from exc
    if user is None:
        raise SuperTokensAccountError("The SuperTokens user no longer exists")
    return user_details(user)


async def get_or_create_profile(
    db: AsyncSession,
    identity: SessionIdentity,
    config: Settings = settings,
    *,
    fetch_user: Any = None,
) -> UserProfile:
    """Find the local profile for a session, creating a viewer if allowed."""
    fetch_user = fetch_user or fetch_supertokens_user
    query = select(UserProfile).where(
        UserProfile.auth_provider == AUTH_PROVIDER,
        UserProfile.auth_subject == identity.user_id,
    )
    user = (await db.execute(query)).scalar_one_or_none()
    now = datetime.now(UTC)

    if user is not None:
        if not user.is_active or user.disabled_at is not None:
            raise SuperTokensAccountError("The local user account is inactive")
        if user.last_login_at is None or user.last_login_at < now - timedelta(minutes=5):
            user.last_login_at = now
        return user

    if not config.SUPERTOKENS_AUTO_PROVISION_USERS:
        raise SuperTokensProfileConflictError(
            "This account is not linked to an Action For Disaster user"
        )

    details = await fetch_user(identity.user_id)
    existing_email = details.email and await db.scalar(
        select(UserProfile.id).where(func.lower(UserProfile.email) == details.email.lower())
    )
    if existing_email:
        raise SuperTokensProfileConflictError(
            "An existing local account uses this email; an administrator must link it"
        )

    user = UserProfile(
        email=details.email,
        locale="en",
        # Phone-code sign-ins are public subscribers; email accounts start as viewers.
        role="viewer" if details.email else "subscriber",
        auth_provider=AUTH_PROVIDER,
        auth_subject=identity.user_id,
        email_verified=details.email_verified,
        email_verified_at=now if details.email_verified else None,
        last_login_at=now,
        is_active=True,
    )
    db.add(user)
    try:
        await db.flush()
    except IntegrityError as exc:
        await db.rollback()
        raced_user = await db.scalar(query)
        if raced_user is not None:
            return raced_user
        raise SuperTokensProfileConflictError(
            "The account could not be linked automatically"
        ) from exc
    return user
