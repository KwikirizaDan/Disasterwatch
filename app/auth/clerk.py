"""Clerk session verification and local user-profile resolution."""

from __future__ import annotations

import asyncio
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta
import re
from typing import Any
from urllib.parse import quote

import httpx
import jwt
from email_validator import EmailNotValidError, validate_email
from jwt import PyJWK
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import Settings, settings
from app.models.user_profile import UserProfile

AUTH_PROVIDER = "clerk"
_SESSION_TOKEN_ALGORITHM = "RS256"
_CLERK_USER_ID_RE = re.compile(r"^user_[A-Za-z0-9_-]{1,240}$")
_LOCALE_RE = re.compile(r"^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$")


class ClerkAuthenticationError(Exception):
    """The supplied Clerk session token is not acceptable."""


class ClerkConfigurationError(Exception):
    """The API is missing configuration required for Clerk authentication."""


class ClerkServiceError(Exception):
    """Clerk could not be reached or returned an unexpected response."""


class ClerkAccountError(Exception):
    """The Clerk account cannot be used with the local API."""


class ClerkProfileConflictError(Exception):
    """A Clerk identity cannot be safely linked to the local user model."""


@dataclass(frozen=True, slots=True)
class ClerkIdentity:
    user_id: str
    session_id: str | None
    claims: dict[str, Any] = field(repr=False)


@dataclass(frozen=True, slots=True)
class ClerkUserDetails:
    email: str
    email_verified: bool
    full_name: str | None = None
    avatar_url: str | None = None
    locale: str | None = None


class _JWKSCache:
    def __init__(self) -> None:
        self._keys: dict[str, PyJWK] = {}
        self._expires_at = 0.0
        self._unknown_until: dict[str, float] = {}
        self._last_refresh_attempt = float("-inf")
        self._refresh_lock = asyncio.Lock()

    async def get(self, kid: str, config: Settings) -> Any:
        loop = asyncio.get_running_loop()
        now = loop.time()
        cached = self._keys.get(kid)
        if cached is not None and now < self._expires_at:
            return cached.key
        if self._unknown_until.get(kid, 0.0) > now:
            raise ClerkAuthenticationError("Clerk signing key was not found")

        async with self._refresh_lock:
            now = loop.time()
            cached = self._keys.get(kid)
            if cached is not None and now < self._expires_at:
                return cached.key
            if now - self._last_refresh_attempt < 30:
                raise ClerkAuthenticationError("Clerk signing-key refresh is rate-limited")
            self._last_refresh_attempt = now
            try:
                await self._refresh(config)
            except (ClerkServiceError, ClerkConfigurationError):
                self._unknown_until[kid] = now + 30
                raise

        key = self._keys.get(kid)
        if key is None:
            self._unknown_until[kid] = loop.time() + 30
            raise ClerkAuthenticationError("Clerk signing key was not found")
        return key.key

    async def _refresh(self, config: Settings) -> None:
        if not config.CLERK_SECRET_KEY:
            raise ClerkConfigurationError("CLERK_JWT_KEY or CLERK_SECRET_KEY is required")

        base_url = config.CLERK_API_BASE_URL.rstrip("/")
        try:
            async with httpx.AsyncClient(timeout=config.CLERK_HTTP_TIMEOUT_SECONDS) as client:
                response = await client.get(
                    f"{base_url}/jwks",
                    headers={
                        "Accept": "application/json",
                        "Authorization": f"Bearer {config.CLERK_SECRET_KEY}",
                    },
                )
            response.raise_for_status()
            payload = response.json()
        except (httpx.HTTPError, ValueError) as exc:
            raise ClerkServiceError("Unable to load Clerk signing keys") from exc

        raw_keys = payload.get("keys") if isinstance(payload, dict) else None
        if not isinstance(raw_keys, list) or not raw_keys:
            raise ClerkServiceError("Clerk returned an invalid signing-key set")

        refreshed: dict[str, PyJWK] = {}
        for raw_key in raw_keys:
            if not isinstance(raw_key, dict):
                continue
            kid = raw_key.get("kid")
            if not isinstance(kid, str):
                continue
            try:
                refreshed[kid] = PyJWK.from_dict(raw_key)
            except (TypeError, ValueError, jwt.PyJWTError):
                continue
        if not refreshed:
            raise ClerkServiceError("Clerk returned no usable signing keys")

        self._keys = refreshed
        self._unknown_until.clear()
        loop = asyncio.get_running_loop()
        self._expires_at = loop.time() + config.CLERK_JWKS_CACHE_SECONDS


_jwks_cache = _JWKSCache()


async def _verification_key(token: str, config: Settings) -> Any:
    if config.CLERK_JWT_KEY:
        return config.CLERK_JWT_KEY

    try:
        kid = jwt.get_unverified_header(token).get("kid")
    except jwt.PyJWTError as exc:
        raise ClerkAuthenticationError("Malformed Clerk session token") from exc
    if not isinstance(kid, str) or not kid:
        raise ClerkAuthenticationError("Clerk session token is missing a key ID")

    return await _jwks_cache.get(kid, config)


async def verify_clerk_session_token(
    token: str, config: Settings = settings
) -> ClerkIdentity:
    """Verify a Clerk session JWT and return its trusted identity claims."""
    if not token:
        raise ClerkAuthenticationError("Clerk session token is missing")
    if not config.CLERK_JWT_KEY and not config.CLERK_SECRET_KEY:
        raise ClerkConfigurationError("Clerk authentication is not configured")

    try:
        header = jwt.get_unverified_header(token)
    except jwt.PyJWTError as exc:
        raise ClerkAuthenticationError("Malformed Clerk session token") from exc
    if header.get("alg") != _SESSION_TOKEN_ALGORITHM:
        raise ClerkAuthenticationError("Unsupported Clerk token algorithm")

    key = await _verification_key(token, config)
    try:
        payload = jwt.decode(
            token,
            key=key,
            algorithms=[_SESSION_TOKEN_ALGORITHM],
            audience=config.CLERK_JWT_AUDIENCE or None,
            options={
                "require": ["exp", "iat", "nbf", "sid", "sub"],
                "verify_aud": bool(config.CLERK_JWT_AUDIENCE),
            },
            leeway=config.CLERK_CLOCK_SKEW_SECONDS,
        )
    except jwt.PyJWTError as exc:
        raise ClerkAuthenticationError("Invalid Clerk session token") from exc

    subject = payload.get("sub")
    if not isinstance(subject, str) or not _CLERK_USER_ID_RE.fullmatch(subject):
        raise ClerkAuthenticationError("Clerk session token has an invalid subject")

    authorized_parties = config.clerk_authorized_parties
    authorized_party = payload.get("azp")
    if authorized_parties and authorized_party is not None:
        if not isinstance(authorized_party, str) or authorized_party not in authorized_parties:
            raise ClerkAuthenticationError("Clerk token origin is not allowed")

    session_status = payload.get("sts")
    if session_status is not None and session_status != "active":
        raise ClerkAuthenticationError("Clerk session is not active")

    session_id = payload.get("sid")
    if session_id is not None and not isinstance(session_id, str):
        raise ClerkAuthenticationError("Clerk session token has an invalid session ID")

    return ClerkIdentity(
        user_id=subject,
        session_id=session_id,
        claims=payload,
    )


def _clean_optional_text(value: Any, max_length: int) -> str | None:
    if not isinstance(value, str):
        return None
    cleaned = value.strip()
    return cleaned[:max_length] if cleaned else None


def _primary_email(user: dict[str, Any]) -> tuple[str, bool] | None:
    addresses = user.get("email_addresses")
    if not isinstance(addresses, list):
        return None
    primary_id = user.get("primary_email_address_id")
    primary = next(
        (
            address
            for address in addresses
            if isinstance(address, dict) and address.get("id") == primary_id
        ),
        None,
    )
    if primary is None and len(addresses) == 1 and isinstance(addresses[0], dict):
        primary = addresses[0]
    if primary is None:
        return None

    raw_email = primary.get("email_address")
    if not isinstance(raw_email, str):
        return None
    try:
        email = validate_email(raw_email, check_deliverability=False).normalized
    except EmailNotValidError:
        return None
    if len(email) > 320:
        return None

    verification = primary.get("verification")
    verified = (
        isinstance(verification, dict) and verification.get("status") == "verified"
    )
    return email, verified


def _user_details(user: dict[str, Any]) -> ClerkUserDetails:
    if user.get("banned") or user.get("locked") or user.get("deprovisioned"):
        raise ClerkAccountError("This Clerk account is restricted")

    email_details = _primary_email(user)
    if email_details is None:
        raise ClerkProfileConflictError(
            "A valid primary email address is required for API access"
        )
    email, email_verified = email_details

    name_parts = [
        cleaned
        for part in (user.get("first_name"), user.get("last_name"))
        if (cleaned := _clean_optional_text(part, 255)) is not None
    ]
    full_name = " ".join(name_parts)[:255] or _clean_optional_text(
        user.get("username"), 255
    )
    locale = _clean_optional_text(user.get("locale"), 20)
    if locale and not _LOCALE_RE.fullmatch(locale):
        locale = None

    return ClerkUserDetails(
        email=email,
        email_verified=email_verified,
        full_name=full_name,
        avatar_url=_clean_optional_text(user.get("image_url"), 1000),
        locale=locale,
    )


async def fetch_clerk_user(
    clerk_user_id: str, config: Settings = settings
) -> ClerkUserDetails:
    if not _CLERK_USER_ID_RE.fullmatch(clerk_user_id):
        raise ClerkAuthenticationError("Invalid Clerk user ID")
    if not config.CLERK_SECRET_KEY:
        raise ClerkConfigurationError(
            "CLERK_SECRET_KEY is required to provision new Clerk users"
        )

    base_url = config.CLERK_API_BASE_URL.rstrip("/")
    try:
        async with httpx.AsyncClient(timeout=config.CLERK_HTTP_TIMEOUT_SECONDS) as client:
            response = await client.get(
                f"{base_url}/users/{quote(clerk_user_id, safe='')}",
                headers={
                    "Accept": "application/json",
                    "Authorization": f"Bearer {config.CLERK_SECRET_KEY}",
                },
            )
    except httpx.HTTPError as exc:
        raise ClerkServiceError("Unable to retrieve the Clerk user") from exc

    if response.status_code == 404:
        raise ClerkAccountError("The Clerk user no longer exists")
    if response.status_code >= 400:
        raise ClerkServiceError("Clerk user service returned an error")
    try:
        payload = response.json()
    except ValueError as exc:
        raise ClerkServiceError("Clerk returned an invalid user response") from exc
    if not isinstance(payload, dict):
        raise ClerkServiceError("Clerk returned an invalid user response")
    return _user_details(payload)


async def get_or_create_clerk_profile(
    db: AsyncSession, identity: ClerkIdentity, config: Settings = settings
) -> UserProfile:
    result = await db.execute(
        select(UserProfile).where(
            UserProfile.auth_provider == AUTH_PROVIDER,
            UserProfile.auth_subject == identity.user_id,
        )
    )
    user = result.scalar_one_or_none()
    now = datetime.now(UTC)

    if user is not None:
        if not user.is_active or user.disabled_at is not None:
            raise ClerkAccountError("The local user account is inactive")
        if user.last_login_at is None or user.last_login_at < now - timedelta(minutes=5):
            user.last_login_at = now
        return user

    if not config.CLERK_AUTO_PROVISION_USERS:
        raise ClerkProfileConflictError(
            "This Clerk account is not linked to a DisasterMap user"
        )

    details = await fetch_clerk_user(identity.user_id, config)
    existing_email = await db.scalar(
        select(UserProfile.id).where(func.lower(UserProfile.email) == details.email.lower())
    )
    if existing_email is not None:
        raise ClerkProfileConflictError(
            "An existing local account uses this email; an administrator must link it"
        )

    user = UserProfile(
        email=details.email,
        full_name=details.full_name,
        avatar_url=details.avatar_url,
        locale=details.locale or "en",
        role="viewer",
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
        raced_user = await db.scalar(
            select(UserProfile).where(
                UserProfile.auth_provider == AUTH_PROVIDER,
                UserProfile.auth_subject == identity.user_id,
            )
        )
        if raced_user is not None:
            return raced_user
        raise ClerkProfileConflictError(
            "The Clerk account could not be linked automatically"
        ) from exc
    return user
