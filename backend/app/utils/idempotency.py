"""Idempotency key validation and conflict type."""

import re


_IDEMPOTENCY_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:-]{7,127}$")


class IdempotencyConflictError(RuntimeError):
    """Raised when an idempotency key is reused with different request data."""


def validate_idempotency_key(value: str | None) -> str | None:
    if value is None:
        return None
    value = value.strip()
    if not _IDEMPOTENCY_RE.fullmatch(value):
        raise ValueError(
            "Idempotency-Key must be 8-128 characters using letters, numbers, '.', '_', ':' or '-'"
        )
    return value
