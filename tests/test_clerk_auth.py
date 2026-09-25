"""Clerk session-token verification tests."""

from datetime import UTC, datetime, timedelta

import jwt
import pytest
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa

from app.auth.clerk import (
    ClerkAuthenticationError,
    ClerkConfigurationError,
    _user_details,
    verify_clerk_session_token,
)
from app.config import Settings


@pytest.fixture(scope="module")
def signing_keys() -> tuple[str, str]:
    private_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    private_pem = private_key.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.NoEncryption(),
    ).decode()
    public_pem = (
        private_key.public_key()
        .public_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PublicFormat.SubjectPublicKeyInfo,
        )
        .decode()
    )
    return private_pem, public_pem


@pytest.fixture
def clerk_settings(signing_keys: tuple[str, str]) -> Settings:
    _, public_pem = signing_keys
    return Settings(
        _env_file=None,
        APP_ENV="test",
        APP_SECRET_KEY="test-app-secret-that-is-long-enough-for-validation-0001",
        CLERK_SECRET_KEY="",
        CLERK_JWT_KEY=public_pem,
        CLERK_JWT_AUDIENCE="disastermap-api",
        CLERK_AUTHORIZED_PARTIES="http://localhost:3000,https://disastermap.app",
        CLERK_CLOCK_SKEW_SECONDS=0,
    )


def make_token(
    private_pem: str,
    *,
    subject: str = "user_2demoClerkUser",
    audience: str = "disastermap-api",
    authorized_party: str | None = "http://localhost:3000",
    expires_in: int = 300,
    status: str | None = None,
) -> str:
    now = datetime.now(UTC)
    claims = {
        "sub": subject,
        "sid": "sess_2demoSession",
        "aud": audience,
        "iat": now,
        "nbf": now,
        "exp": now + timedelta(seconds=expires_in),
    }
    if authorized_party is not None:
        claims["azp"] = authorized_party
    if status is not None:
        claims["sts"] = status
    return jwt.encode(
        claims,
        private_pem,
        algorithm="RS256",
        headers={"kid": "ins_test"},
    )


async def test_valid_clerk_session_token(
    signing_keys: tuple[str, str], clerk_settings: Settings
):
    private_pem, _ = signing_keys
    identity = await verify_clerk_session_token(
        make_token(private_pem), clerk_settings
    )
    assert identity.user_id == "user_2demoClerkUser"
    assert identity.session_id == "sess_2demoSession"


async def test_wrong_audience_is_rejected(
    signing_keys: tuple[str, str], clerk_settings: Settings
):
    private_pem, _ = signing_keys
    with pytest.raises(ClerkAuthenticationError):
        await verify_clerk_session_token(
            make_token(private_pem, audience="another-api"), clerk_settings
        )


async def test_unapproved_origin_is_rejected(
    signing_keys: tuple[str, str], clerk_settings: Settings
):
    private_pem, _ = signing_keys
    with pytest.raises(ClerkAuthenticationError):
        await verify_clerk_session_token(
            make_token(private_pem, authorized_party="https://attacker.example"),
            clerk_settings,
        )


async def test_missing_authorized_party_is_allowed_for_bearer_requests(
    signing_keys: tuple[str, str], clerk_settings: Settings
):
    private_pem, _ = signing_keys
    identity = await verify_clerk_session_token(
        make_token(private_pem, authorized_party=None), clerk_settings
    )
    assert identity.user_id == "user_2demoClerkUser"


async def test_expired_token_is_rejected(
    signing_keys: tuple[str, str], clerk_settings: Settings
):
    private_pem, _ = signing_keys
    with pytest.raises(ClerkAuthenticationError):
        await verify_clerk_session_token(
            make_token(private_pem, expires_in=-30), clerk_settings
        )


async def test_pending_session_is_rejected(
    signing_keys: tuple[str, str], clerk_settings: Settings
):
    private_pem, _ = signing_keys
    with pytest.raises(ClerkAuthenticationError):
        await verify_clerk_session_token(
            make_token(private_pem, status="pending"), clerk_settings
        )


async def test_unsigned_or_wrong_algorithm_is_rejected(clerk_settings: Settings):
    token = jwt.encode(
        {
            "sub": "user_2demoClerkUser",
            "aud": "disastermap-api",
            "azp": "http://localhost:3000",
            "iat": datetime.now(UTC),
            "exp": datetime.now(UTC) + timedelta(minutes=5),
        },
        "not-a-clerk-key-at-least-32-bytes-long",
        algorithm="HS256",
    )
    with pytest.raises(ClerkAuthenticationError):
        await verify_clerk_session_token(token, clerk_settings)


async def test_missing_clerk_configuration_is_reported():
    config = Settings(
        _env_file=None,
        APP_ENV="test",
        APP_SECRET_KEY="test-app-secret-that-is-long-enough-for-validation-0001",
        CLERK_SECRET_KEY="",
        CLERK_JWT_KEY="",
    )
    with pytest.raises(ClerkConfigurationError):
        await verify_clerk_session_token("header.payload.signature", config)


def test_clerk_name_is_bounded_to_profile_column():
    details = _user_details(
        {
            "first_name": "a" * 200,
            "last_name": "b" * 200,
            "primary_email_address_id": "email_1",
            "email_addresses": [
                {
                    "id": "email_1",
                    "email_address": "demo@example.com",
                    "verification": {"status": "verified"},
                }
            ],
        }
    )
    assert details.full_name is not None
    assert len(details.full_name) == 255
