"""Neo4j graph of events, districts and hazard categories.

PostgreSQL is the source of truth; this graph is derived and can be rebuilt at
any time with ``python -m app.services.neo4j rebuild``. Only ids, staff-written
titles, severity, status, dates and names go into it: never phone numbers,
report text or descriptions.
"""

from __future__ import annotations

import asyncio
import uuid
from collections.abc import Iterable
from typing import Any

import structlog
from neo4j import AsyncDriver, AsyncGraphDatabase
from sqlalchemy import event as sa_event
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.config import settings
from app.models.disaster_event import DisasterEvent

logger = structlog.get_logger(__name__)

UPSERT = """
UNWIND $rows AS row
MERGE (event:DisasterEvent {id: row.id})
SET event.title = row.title,
    event.severity = row.severity,
    event.status = row.status,
    event.eventDate = row.event_date,
    event.active = row.active
WITH event, row
OPTIONAL MATCH (event)-[old:IN_DISTRICT|HAS_CATEGORY]->()
DELETE old
WITH DISTINCT event, row
CALL (event, row) {
  WITH event, row WHERE row.district_id IS NOT NULL
  MERGE (district:District {id: row.district_id})
  SET district.name = row.district_name, district.region = row.region
  MERGE (event)-[:IN_DISTRICT]->(district)
}
MERGE (category:Category {id: row.category_id})
SET category.name = row.category_name, category.slug = row.category_slug
MERGE (event)-[:HAS_CATEGORY]->(category)
"""

RELATED = """
MATCH (event:DisasterEvent {id: $id})
MATCH (event)-[:IN_DISTRICT|HAS_CATEGORY]->(shared)<-[:IN_DISTRICT|HAS_CATEGORY]-(other:DisasterEvent)
WHERE other.id <> event.id AND other.active
WITH other, collect(DISTINCT labels(shared)[0]) AS via
RETURN other.id AS id, other.title AS title, other.severity AS severity,
       other.status AS status, other.eventDate AS event_date,
       'District' IN via AS same_district, 'Category' IN via AS same_hazard
ORDER BY size(via) DESC, other.eventDate DESC
LIMIT $limit
"""

_driver: AsyncDriver | None = None
_tasks: set[asyncio.Task] = set()


def graph_enabled() -> bool:
    return all((settings.NEO4J_URI, settings.NEO4J_USERNAME, settings.NEO4J_PASSWORD))


def driver() -> AsyncDriver:
    global _driver
    if _driver is None:
        _driver = AsyncGraphDatabase.driver(
            settings.NEO4J_URI, auth=(settings.NEO4J_USERNAME, settings.NEO4J_PASSWORD)
        )
    return _driver


async def close_driver() -> None:
    global _driver
    if _driver is not None:
        await _driver.close()
        _driver = None


def graph_row(event: DisasterEvent) -> dict[str, Any]:
    """The only fields copied to the graph."""
    district = event.district
    category = event.category
    return {
        "id": str(event.id),
        "title": event.title,
        "severity": event.severity,
        "status": event.status,
        "event_date": event.event_date.isoformat() if event.event_date else None,
        # Publicly visible, matching the public event endpoints.
        "active": bool(event.is_active) and event.status not in ("false_alarm", "archived"),
        "district_id": str(event.district_id) if event.district_id else None,
        "district_name": district.name if district else None,
        "region": getattr(district, "region", None) if district else None,
        "category_id": str(event.category_id),
        "category_name": category.name if category else None,
        "category_slug": category.slug if category else None,
    }


async def _load(session: AsyncSession, ids: Iterable[uuid.UUID] | None) -> list[DisasterEvent]:
    query = select(DisasterEvent).options(
        selectinload(DisasterEvent.district), selectinload(DisasterEvent.category)
    )
    if ids is not None:
        query = query.where(DisasterEvent.id.in_(list(ids)))
    return list((await session.scalars(query)).all())


async def sync_events(ids: Iterable[uuid.UUID] | None = None) -> int:
    """Copy events (all when ``ids`` is None) from PostgreSQL to the graph."""
    if not graph_enabled():
        return 0
    from app.db.engine import AsyncSessionLocal

    async with AsyncSessionLocal() as session:
        rows = [graph_row(e) for e in await _load(session, ids)]
    if not rows:
        return 0
    try:
        async with driver().session() as graph:
            for start in range(0, len(rows), 500):
                await graph.run(UPSERT, rows=rows[start : start + 500])
    except Exception as exc:
        logger.warning("neo4j_sync_failed", events=len(rows), error=type(exc).__name__)
        return 0
    return len(rows)


def sync_after_commit(db: AsyncSession, event_id: uuid.UUID) -> None:
    """Sync an event to the graph once this request's transaction commits.

    Nothing happens on rollback, and a graph failure never fails the request.
    """
    if not graph_enabled():
        return
    info = db.sync_session.info
    pending: set[uuid.UUID] = info.setdefault("graph_sync", set())
    pending.add(event_id)
    if info.get("graph_listener"):
        return
    info["graph_listener"] = True

    def after_commit(sync_session) -> None:
        ids = set(sync_session.info.pop("graph_sync", set()))
        sync_session.info.pop("graph_listener", None)
        if ids:
            task = asyncio.get_running_loop().create_task(sync_events(ids))
            _tasks.add(task)
            task.add_done_callback(_tasks.discard)

    def after_rollback(sync_session) -> None:
        sync_session.info.pop("graph_sync", None)
        sync_session.info.pop("graph_listener", None)

    sa_event.listen(db.sync_session, "after_commit", after_commit, once=True)
    sa_event.listen(db.sync_session, "after_rollback", after_rollback, once=True)


async def related_events(event_id: uuid.UUID, limit: int = 6) -> list[dict[str, Any]] | None:
    """Events sharing a district or hazard, or None when the graph is unavailable."""
    if not graph_enabled():
        return None
    try:
        async with driver().session() as graph:
            result = await graph.run(RELATED, id=str(event_id), limit=max(1, min(limit, 50)))
            return await result.data()
    except Exception as exc:
        logger.warning("neo4j_query_failed", error=type(exc).__name__)
        return None


async def rebuild() -> int:
    """Wipe and rebuild the graph from PostgreSQL."""
    if not graph_enabled():
        raise SystemExit("NEO4J_URI, NEO4J_USERNAME and NEO4J_PASSWORD must be set")
    async with driver().session() as graph:
        await graph.run("MATCH (n) DETACH DELETE n")
        for statement in (
            "CREATE CONSTRAINT event_id IF NOT EXISTS FOR (e:DisasterEvent) REQUIRE e.id IS UNIQUE",
            "CREATE CONSTRAINT district_id IF NOT EXISTS FOR (d:District) REQUIRE d.id IS UNIQUE",
            "CREATE CONSTRAINT category_id IF NOT EXISTS FOR (c:Category) REQUIRE c.id IS UNIQUE",
        ):
            await graph.run(statement)
    count = await sync_events(None)
    await close_driver()
    return count


if __name__ == "__main__":
    import sys

    if sys.argv[1:] != ["rebuild"]:
        raise SystemExit("usage: python -m app.services.neo4j rebuild")
    print(f"Synced {asyncio.run(rebuild())} events to Neo4j")
