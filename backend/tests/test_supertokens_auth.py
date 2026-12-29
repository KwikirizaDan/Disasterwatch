"""SuperTokens integration tests (no SuperTokens core required)."""

from types import SimpleNamespace
from datetime import UTC, datetime

import pytest
from pydantic import ValidationError
from supertokens_python.types import LoginMethod, User

from app.auth.supertokens import (
    AUTH_PROVIDER,
    SessionIdentity,
    SuperTokensAccountError,
    SuperTokensProfileConflictError,
    SuperTokensUserDetails,
    _override_email_password_apis,
    get_or_create_profile,
    user_details,
)
from app.config import Settings
from app.models.user_profile import UserProfile

SECRET = "test-app-secret-that-is-long-enough-for-validation-0001"
IDENTITY = SessionIdentity(user_id="st-user-1", session_handle="handle-1")


def make_settings(**overrides) -> Settings:
    return Settings(_env_file=None, APP_ENV="test", APP_SECRET_KEY=SECRET, **overrides)


def make_user(email: str | None, verified: bool = False) -> User:
    method = LoginMethod(
        recipe_id="emailpassword",
        recipe_user_id="st-user-1",
        tenant_ids=["public"],
        email=email,
        phone_number=None,
        third_party=None,
        webauthn=None,
        time_joined=0,
        verified=verified,
    )
    return User(
        user_id="st-user-1",
        is_primary_user=False,
        tenant_ids=["public"],
        emails=[email] if email else [],
        phone_numbers=[],
        third_party=[],
        webauthn=None,
        login_methods=[method],
        time_joined=0,
    )


class FakeDb:
    """Minimal async session: one optional linked profile and email lookup."""

    def __init__(self, linked: UserProfile | None = None, email_taken: bool = False):
        self.linked = linked
        self.email_taken = email_taken
        self.added: list[UserProfile] = []

    async def execute(self, _query):
        return SimpleNamespace(scalar_one_or_none=lambda: self.linked)

    async def scalar(self, _query):
        return "existing-id" if self.email_taken else None

    def add(self, user: UserProfile) -> None:
        self.added.append(user)

    async def flush(self) -> None:
        return None


async def fetch_details(_user_id: str) -> SuperTokensUserDetails:
    return SuperTokensUserDetails(email="responder@example.org", email_verified=True)


def test_user_details_reads_email_login_method():
    details = user_details(make_user("Responder@Example.org", verified=True))
    assert details.email == "Responder@example.org"
    assert details.email_verified is True


def test_user_without_email_is_rejected():
    with pytest.raises(SuperTokensProfileConflictError):
        user_details(make_user(None))


async def test_existing_linked_profile_is_returned():
    profile = UserProfile(email="a@example.org", is_active=True, last_login_at=datetime.now(UTC))
    db = FakeDb(linked=profile)
    assert await get_or_create_profile(db, IDENTITY, make_settings(), fetch_user=fetch_details) is profile
    assert db.added == []


async def test_inactive_profile_is_rejected():
    profile = UserProfile(email="a@example.org", is_active=False)
    with pytest.raises(SuperTokensAccountError):
        await get_or_create_profile(FakeDb(linked=profile), IDENTITY, make_settings(), fetch_user=fetch_details)


async def test_new_user_is_provisioned_as_viewer():
    db = FakeDb()
    user = await get_or_create_profile(db, IDENTITY, make_settings(), fetch_user=fetch_details)
    assert db.added == [user]
    assert user.role == "viewer"
    assert user.auth_provider == AUTH_PROVIDER
    assert user.auth_subject == "st-user-1"
    assert user.email_verified is True


async def test_provisioning_can_be_disabled():
    with pytest.raises(SuperTokensProfileConflictError):
        await get_or_create_profile(
            FakeDb(), IDENTITY, make_settings(SUPERTOKENS_AUTO_PROVISION_USERS=False), fetch_user=fetch_details
        )


async def test_existing_email_is_not_silently_linked():
    with pytest.raises(SuperTokensProfileConflictError):
        await get_or_create_profile(FakeDb(email_taken=True), IDENTITY, make_settings(), fetch_user=fetch_details)


@pytest.mark.parametrize("allow, disabled", [(True, False), (False, True)])
def test_sign_up_toggle(allow: bool, disabled: bool):
    apis = SimpleNamespace(disable_sign_up_post=False)
    result = _override_email_password_apis(make_settings(SUPERTOKENS_ALLOW_SIGN_UP=allow))(apis)
    assert result.disable_sign_up_post is disabled


def test_production_requires_supertokens_api_key_and_https():
    base = dict(
        _env_file=None,
        APP_ENV="production",
        APP_SECRET_KEY="x" * 40,
        SUPERTOKENS_API_DOMAIN="https://api.example.org",
        SUPERTOKENS_WEBSITE_DOMAIN="https://example.org",
        RESEND_API_KEY="re_k",
        EMAIL_FROM="AFD <a@example.org>",
    )
    with pytest.raises(ValidationError, match="SUPERTOKENS_API_KEY"):
        Settings(**base)
    with pytest.raises(ValidationError, match="HTTPS"):
        Settings(**{**base, "SUPERTOKENS_API_KEY": "k", "SUPERTOKENS_API_DOMAIN": "http://api.example.org"})
    assert Settings(**{**base, "SUPERTOKENS_API_KEY": "k"}).is_production
