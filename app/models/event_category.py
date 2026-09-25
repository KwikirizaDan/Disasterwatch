"""Categories used to classify disaster events."""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING
import uuid

from sqlalchemy import Boolean, DateTime, ForeignKey, Index, String, Text, func, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models._common import new_uuid, utcnow

if TYPE_CHECKING:
    from app.models.disaster_event import DisasterEvent
    from app.models.field_report import FieldReport


class EventCategory(Base):
    """A stable, user-facing taxonomy for events."""

    __tablename__ = "event_categories"
    __table_args__ = (
        Index("ix_event_categories_parent_id", "parent_id"),
        Index("ix_event_categories_active_name", "is_active", "name"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=new_uuid
    )
    name: Mapped[str] = mapped_column(String(120), nullable=False, unique=True)
    slug: Mapped[str] = mapped_column(String(140), nullable=False, unique=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    icon: Mapped[str | None] = mapped_column(String(100), nullable=True)
    color: Mapped[str | None] = mapped_column(String(20), nullable=True)
    parent_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("event_categories.id", ondelete="SET NULL"), nullable=True
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True, server_default=text("true")
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=utcnow,
        server_default=func.now(),
        onupdate=func.now(),
    )

    events: Mapped[list["DisasterEvent"]] = relationship(
        "DisasterEvent",
        back_populates="category",
        foreign_keys="DisasterEvent.category_id",
        lazy="raise",
    )
    field_reports: Mapped[list["FieldReport"]] = relationship(
        "FieldReport",
        back_populates="category",
        foreign_keys="FieldReport.category_id",
        lazy="raise",
    )
    parent: Mapped["EventCategory | None"] = relationship(
        "EventCategory",
        remote_side="EventCategory.id",
        foreign_keys=[parent_id],
        back_populates="children",
        lazy="selectin",
    )
    children: Mapped[list["EventCategory"]] = relationship(
        "EventCategory",
        foreign_keys=[parent_id],
        back_populates="parent",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<EventCategory {self.name}>"
