"""Authentication and credential helpers."""

import base64
import hashlib
import re
import secrets
import uuid
from typing import Any

import bcrypt
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings


_API_KEY_RE = re.compile(r"^dm_(live|test)_([0-9a-f]{32})_([A-Za-z0-9_-]{32,})$")
_UG_PHONE_RE = re.compile(r"^(?:\+?256|0)?(7\d{8})$")


def normalize_ug_phone(phone: str) -> str:
    digits = re.sub(r"\D", "", phone.strip())
    match = _UG_PHONE_RE.fullmatch(digits)
    if not match:
        raise ValueError("Enter a valid Uganda mobile number (07XXXXXXXX or +2567XXXXXXXX)")
    return f"+256{match.group(1)}"


def mask_destination(destination: str) -> str:
    if len(destination) <= 4:
        return "*" * len(destination)
    return f"{destination[:3]}{'*' * max(3, len(destination) - 6)}{destination[-3:]}"


def stable_verifier_key(phone: str) -> str:
    normalized = normalize_ug_phone(phone)
    return hashlib.sha256(f"{settings.APP_SECRET_KEY}:verification:{normalized}".encode()).hexdigest()


def hash_api_key(raw_key: str) -> str:
    # Pre-hashing allows long, random API keys without bcrypt's 72-byte limit.
    digest = hashlib.sha256(raw_key.encode()).digest()
    encoded = bcrypt.hashpw(digest, bcrypt.gensalt(rounds=12)).decode()
    return f"bcrypt_sha256${encoded}"


def verify_api_key_hash(raw_key: str, encoded_hash: str) -> bool:
    try:
        algorithm, value = encoded_hash.split("$", 1)
        if algorithm != "bcrypt_sha256":
            return False
        digest = hashlib.sha256(raw_key.encode()).digest()
        return bool(bcrypt.checkpw(digest, value.encode()))
    except (ValueError, TypeError):
        return False


def create_api_key(name: str, mode: str = "live") -> tuple[str, str, str, str]:
    """Return raw_key, key_id, prefix and encoded hash."""
    if mode not in {"live", "test"}:
        raise ValueError("mode must be live or test")
    key_id = uuid.uuid4().hex
    secret = secrets.token_urlsafe(32)
    raw_key = f"dm_{mode}_{key_id}_{secret}"
    return raw_key, key_id, f"dm_{mode}_{key_id[:8]}", hash_api_key(raw_key)


async def verify_api_key(db: AsyncSession, raw_key: str) -> Any | None:
    from app.models.api_key import APIKey

    match = _API_KEY_RE.fullmatch(raw_key)
    if not match:
        return None
    _, key_id, _ = match.groups()
    record = await db.scalar(select(APIKey).where(APIKey.key_id == key_id))
    if not record or not verify_api_key_hash(raw_key, record.key_hash):
        return None
    return record


def green_api_authorization(instance_id: str, token: str) -> str:
    credentials = base64.b64encode(f"{instance_id}:{token}".encode()).decode()
    return f"Basic {credentials}"
