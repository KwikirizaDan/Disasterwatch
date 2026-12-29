"""Event categories: public list, admin create/update/delete."""

import uuid

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import exists, func, or_, select

from app.dependencies import AdminUser, DbSession
from app.models.disaster_event import DisasterEvent
from app.models.event_category import EventCategory
from app.routers._crud import apply_changes, get_or_404, slugify
from app.schemas.disaster_event import (
    EventCategoryCreate,
    EventCategoryList,
    EventCategoryOut,
    EventCategoryUpdate,
)


router = APIRouter()


@router.get("", response_model=EventCategoryList)
async def list_categories(db: DbSession, include_inactive: bool = Query(False)):
    filters = [] if include_inactive else [EventCategory.is_active.is_(True)]
    items = (await db.scalars(select(EventCategory).where(*filters).order_by(EventCategory.name))).all()
    return {"items": items, "total": len(items)}


@router.get("/{category_id}", response_model=EventCategoryOut)
async def get_category(category_id: uuid.UUID, db: DbSession):
    return await get_or_404(db, EventCategory, category_id, "Category")


async def _ensure_unique(db: DbSession, name: str | None, slug: str | None, current: uuid.UUID | None = None):
    clauses = []
    if name:
        clauses.append(func.lower(EventCategory.name) == name.lower())
    if slug:
        clauses.append(EventCategory.slug == slug)
    if not clauses:
        return
    query = select(EventCategory.id).where(or_(*clauses))
    if current:
        query = query.where(EventCategory.id != current)
    if await db.scalar(query.limit(1)):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="A category with this name or slug exists")


async def _check_parent(db: DbSession, parent_id: uuid.UUID | None, current: uuid.UUID | None = None):
    if parent_id is None:
        return
    if parent_id == current:
        raise HTTPException(status_code=422, detail="A category cannot be its own parent")
    await get_or_404(db, EventCategory, parent_id, "Parent category")


@router.post("", response_model=EventCategoryOut, status_code=status.HTTP_201_CREATED)
async def create_category(payload: EventCategoryCreate, admin: AdminUser, db: DbSession):
    slug = payload.slug or slugify(payload.name).replace("-", "_")
    await _ensure_unique(db, payload.name, slug)
    await _check_parent(db, payload.parent_id)
    category = EventCategory(name=payload.name, slug=slug, is_active=payload.is_active)
    apply_changes(category, payload, skip=frozenset({"slug"}))
    db.add(category)
    await db.flush()
    return category


@router.patch("/{category_id}", response_model=EventCategoryOut)
async def update_category(
    category_id: uuid.UUID, payload: EventCategoryUpdate, admin: AdminUser, db: DbSession
):
    category = await get_or_404(db, EventCategory, category_id, "Category", lock=True)
    if "name" in payload.model_fields_set and not payload.name:
        raise HTTPException(status_code=422, detail="name cannot be empty")
    await _ensure_unique(db, payload.name, None, category.id)
    await _check_parent(db, payload.parent_id, category.id)
    apply_changes(category, payload)
    await db.flush()
    return category


@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_category(category_id: uuid.UUID, admin: AdminUser, db: DbSession):
    category = await get_or_404(db, EventCategory, category_id, "Category", lock=True)
    in_use = await db.scalar(select(exists().where(DisasterEvent.category_id == category.id)))
    if in_use:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Events use this category. Deactivate it instead (is_active: false).",
        )
    await db.delete(category)
    await db.flush()
