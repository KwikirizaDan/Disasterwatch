"""Response assignments: staff assign people to events; assignees update their own progress."""

from datetime import UTC, datetime
import uuid

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import exists, select

from app.dependencies import STAFF_ROLES, CurrentUser, DbSession, StaffUser
from app.models.disaster_event import DisasterEvent
from app.models.response_assignment import ResponseAssignment
from app.models.user_profile import UserProfile
from app.routers._crud import apply_changes, get_or_404
from app.schemas.disaster_event import (
    ResponseAssignmentCreate,
    ResponseAssignmentOut,
    ResponseAssignmentUpdate,
)


#: Mounted at ``/v1/events``.
event_router = APIRouter()
#: Mounted at ``/v1/assignments``.
router = APIRouter()

ASSIGNEE_FIELDS = frozenset({"status", "completion_notes"})
STATUS_TIMESTAMPS = {
    "acknowledged": "acknowledged_at",
    "in_progress": "started_at",
    "completed": "completed_at",
}


@event_router.get("/{event_id}/assignments", response_model=list[ResponseAssignmentOut])
async def list_assignments(event_id: uuid.UUID, user: CurrentUser, db: DbSession):
    await get_or_404(db, DisasterEvent, event_id, "Event")
    query = select(ResponseAssignment).where(ResponseAssignment.event_id == event_id)
    if user.role not in STAFF_ROLES:
        query = query.where(ResponseAssignment.assignee_id == user.id)
    return (await db.scalars(query.order_by(ResponseAssignment.priority.desc()))).all()


@event_router.post(
    "/{event_id}/assignments",
    response_model=ResponseAssignmentOut,
    status_code=status.HTTP_201_CREATED,
)
async def create_assignment(
    event_id: uuid.UUID, payload: ResponseAssignmentCreate, staff: StaffUser, db: DbSession
):
    event = await get_or_404(db, DisasterEvent, event_id, "Event", lock=True)
    if not event.is_active:
        raise HTTPException(status_code=409, detail="Archived events cannot be assigned")
    assignee = await db.get(UserProfile, payload.assignee_id)
    if assignee is None or not assignee.is_active:
        raise HTTPException(status_code=422, detail="Unknown or inactive assignee")
    duplicate = await db.scalar(
        select(
            exists().where(
                ResponseAssignment.event_id == event_id,
                ResponseAssignment.assignee_id == payload.assignee_id,
            )
        )
    )
    if duplicate:
        raise HTTPException(status_code=409, detail="This person is already assigned to the event")
    assignment = ResponseAssignment(event_id=event_id, assignee_id=payload.assignee_id, assigned_by_id=staff.id)
    apply_changes(assignment, payload, skip=frozenset({"assignee_id"}))
    db.add(assignment)
    if event.response_status == "unassigned":
        event.response_status = "assigned"
    await db.flush()
    await db.refresh(assignment)
    return assignment


@router.get("/{assignment_id}", response_model=ResponseAssignmentOut)
async def get_assignment(assignment_id: uuid.UUID, user: CurrentUser, db: DbSession):
    assignment = await get_or_404(db, ResponseAssignment, assignment_id, "Assignment")
    if user.role not in STAFF_ROLES and assignment.assignee_id != user.id:
        raise HTTPException(status_code=404, detail="Assignment not found")
    return assignment


@router.patch("/{assignment_id}", response_model=ResponseAssignmentOut)
async def update_assignment(
    assignment_id: uuid.UUID, payload: ResponseAssignmentUpdate, user: CurrentUser, db: DbSession
):
    assignment = await get_or_404(db, ResponseAssignment, assignment_id, "Assignment", lock=True)
    is_staff = user.role in STAFF_ROLES
    if not is_staff:
        if assignment.assignee_id != user.id:
            raise HTTPException(status_code=404, detail="Assignment not found")
        extra = payload.model_fields_set - ASSIGNEE_FIELDS
        if extra:
            raise HTTPException(
                status_code=403,
                detail=f"Assignees can change only status and completion notes, not: {', '.join(sorted(extra))}",
            )
    for required in ("status", "priority"):
        if required in payload.model_fields_set and getattr(payload, required) is None:
            raise HTTPException(status_code=422, detail=f"{required} cannot be empty")
    apply_changes(assignment, payload)
    stamp = STATUS_TIMESTAMPS.get(assignment.status)
    if "status" in payload.model_fields_set and stamp and getattr(assignment, stamp) is None:
        setattr(assignment, stamp, datetime.now(UTC))
    await db.flush()
    await db.refresh(assignment)
    return assignment


@router.delete("/{assignment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_assignment(assignment_id: uuid.UUID, staff: StaffUser, db: DbSession):
    assignment = await get_or_404(db, ResponseAssignment, assignment_id, "Assignment", lock=True)
    await db.delete(assignment)
    await db.flush()
