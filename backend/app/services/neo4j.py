"""Neo4j AuraDB synchronization and graph queries."""

from typing import Any

import structlog
from neo4j import AsyncGraphDatabase

from app.config import settings


logger = structlog.get_logger(__name__)


class Neo4jService:
    def __init__(self) -> None:
        self.enabled = all(
            (settings.NEO4J_URI, settings.NEO4J_USERNAME, settings.NEO4J_PASSWORD)
        )

    async def sync_event(self, event: Any) -> bool:
        if not self.enabled:
            return False
        driver = AsyncGraphDatabase.driver(
            settings.NEO4J_URI,
            auth=(settings.NEO4J_USERNAME, settings.NEO4J_PASSWORD),
        )
        try:
            async with driver.session() as session:
                await session.run(
                    """
                    MERGE (event:DisasterEvent {id: $id})
                    SET event.title = $title,
                        event.severity = $severity,
                        event.status = $status,
                        event.eventDate = $event_date
                    MERGE (district:District {id: $district_id})
                    SET district.name = $district_name
                    MERGE (category:Category {id: $category_id})
                    SET category.name = $category_name, category.slug = $category_slug
                    MERGE (event)-[:IN_DISTRICT]->(district)
                    MERGE (event)-[:HAS_CATEGORY]->(category)
                    """,
                    id=str(event.id),
                    title=event.title,
                    severity=event.severity,
                    status=event.status,
                    event_date=event.event_date.isoformat(),
                    district_id=str(event.district_id) if event.district_id else None,
                    district_name=event.district.name if event.district else None,
                    category_id=str(event.category_id),
                    category_name=event.category.name if event.category else None,
                    category_slug=event.category.slug if event.category else None,
                )
            return True
        except Exception as exc:
            logger.warning("neo4j_sync_failed", event_id=str(event.id), error=str(exc))
            return False
        finally:
            await driver.close()

    async def related_events(
        self,
        district_id: str | None = None,
        category_id: str | None = None,
        limit: int = 20,
    ) -> list[dict[str, Any]]:
        if not self.enabled:
            return []
        driver = AsyncGraphDatabase.driver(
            settings.NEO4J_URI,
            auth=(settings.NEO4J_USERNAME, settings.NEO4J_PASSWORD),
        )
        try:
            async with driver.session() as session:
                result = await session.run(
                    """
                    MATCH (event:DisasterEvent)
                    OPTIONAL MATCH (event)-[:IN_DISTRICT]->(district:District)
                    OPTIONAL MATCH (event)-[:HAS_CATEGORY]->(category:Category)
                    WHERE ($district_id IS NULL OR district.id = $district_id)
                       OR ($category_id IS NULL OR category.id = $category_id)
                    RETURN event { .id, .title, .severity, .status, .eventDate } AS event
                    ORDER BY event.eventDate DESC
                    LIMIT $limit
                    """,
                    district_id=district_id,
                    category_id=category_id,
                    limit=max(1, min(limit, 100)),
                )
                records = await result.data()
                return [record["event"] for record in records]
        except Exception as exc:
            logger.warning("neo4j_query_failed", error=str(exc))
            return []
        finally:
            await driver.close()
