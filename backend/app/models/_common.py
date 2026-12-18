"""Shared model defaults and small, dependency-safe helpers."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any
import uuid


def utcnow() -> datetime:
    """Return an aware UTC timestamp for Python-side defaults."""

    return datetime.now(timezone.utc)


def new_uuid() -> uuid.UUID:
    """Return a UUID for a Python-side primary-key default."""

    return uuid.uuid4()


def new_verification_code() -> str:
    """Return a short, human-shareable event verification code."""

    return uuid.uuid4().hex[:12].upper()


def point_coordinates(value: Any) -> tuple[float, float] | None:
    """Return ``(longitude, latitude)`` for a PostGIS point when available.

    GeoAlchemy/Shapely are imported lazily so model metadata can still be
    imported in documentation or migration tooling that does not need to
    deserialize geometry values.
    """

    if value is None:
        return None
    try:
        from geoalchemy2.shape import to_shape

        point = to_shape(value)
        return float(point.x), float(point.y)
    except (AttributeError, TypeError, ValueError):
        return None
