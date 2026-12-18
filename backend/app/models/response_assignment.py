"""Assignments connecting disaster events to response personnel or teams."""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING
import uuid

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models._common import new_uuid, utcnow

if TYPE_CHECKING:
    from app.models.disaster_event import DisasterEvent
    from app.models.user_profile import UserProfile


class ResponseAssignment(Base):
    """A responder's ownership and progress for an event."""

    __tablename__ = "response_assignments"
    __table_args__ = (
        UniqueConstraint(
            "event_id", "assignee_id", name="uq_response_assignments_event_assignee"
        ),
        CheckConstraint(
            "status IN ('assigned', 'acknowledged', 'in_progress', 'on_hold', 'completed', 'cancelled')",
            name="status",
        ),
        CheckConstraint("priority >= 0 AND priority <= 10", name="priority_range"),
        Index("ix_response_assignments_assignee_status", "assignee_id", "status"),
        Index("ix_response_assignments_event_status", "event_id", "status"),
        Index("ix_response_assignments_due_at", "due_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=new_uuid
    )
    event_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("disaster_events.id", ondelete="CASCADE"),
        nullable=False,
    )
    assignee_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("user_profiles.id", ondelete="RESTRICT"),
        nullable=False,
    )
    assigned_by_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("user_profiles.id", ondelete="SET NULL"),
        nullable=True,
    )
    team: Mapped[str | None] = mapped_column(String(150), nullable=True)
    organization: Mapped[str | None] = mapped_column(String(255), nullable=True)
    status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="assigned", server_default=text("'assigned'")
    )
    priority: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0, server_default=text("0")
    )
    assigned_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now()
    )
    acknowledged_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    due_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    completion_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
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

    event: Mapped["DisasterEvent"] = relationship(
        "DisasterEvent",
        back_populates="response_assignments",
        foreign_keys=[event_id],
        lazy="raise",
    )
    assignee: Mapped["UserProfile"] = relationship(
        "UserProfile",
        back_populates="response_assignments",
        foreign_keys=[assignee_id],
        lazy="raise",
    )
    assigned_by: Mapped["UserProfile | None"] = relationship(
        "UserProfile",
        back_populates="assigned_responses",
        foreign_keys=[assigned_by_id],
        lazy="raise",
    )

    def __repr__(self) -> str:
        return f"<ResponseAssignment {self.event_id}:{self.assignee_id}>"
