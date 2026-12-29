"""Small helpers shared by the create/update/delete routes."""

import re
from typing import Any

from fastapi import HTTPException, status
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.utils.geo import wkt_point


def slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug[:140] or "item"


async def get_or_404(db: AsyncSession, model: type, item_id: Any, label: str, *, lock: bool = False):
    item = await db.get(model, item_id, with_for_update=lock)
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"{label} not found")
    return item


def apply_changes(
    item: Any,
    payload: BaseModel,
    *,
    point_field: str | None = None,
    skip: frozenset[str] = frozenset(),
) -> set[str]:
    """Copy the fields the client actually sent onto ``item``.

    ``latitude``/``longitude`` are written to ``point_field`` as a PostGIS point.
    Returns the names of the changed fields.
    """
    data = payload.model_dump(exclude_unset=True)
    latitude = data.pop("latitude", None)
    longitude = data.pop("longitude", None)
    for key, value in data.items():
        if key in skip:
            continue
        setattr(item, key, value)
    if point_field and latitude is not None and longitude is not None:
        setattr(item, point_field, wkt_point(longitude, latitude))
    return set(data)
