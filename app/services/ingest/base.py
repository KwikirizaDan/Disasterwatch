"""Base class and shared persistence helpers for provider ingestion."""

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from datetime import UTC, date, datetime
import hashlib
import json
from typing import Any

import structlog
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.engine import AsyncSessionLocal
from app.models.data_source import DataSource
from app.models.disaster_event import DisasterEvent
from app.models.district import District
from app.models.event_category import EventCategory
from app.models.raw_event import RawEvent
from app.utils.geo import wkt_point


logger = structlog.get_logger(__name__)


@dataclass(slots=True)
class IngestRecord:
    external_id: str
    payload: dict[str, Any]
    event_data: dict[str, Any] | None = None
    category_slug: str = "other"
    category_name: str = "Other"
    occurred_at: datetime | None = None
    event_metadata: dict[str, Any] = field(default_factory=dict)


class BaseIngestService(ABC):
    """Fetch provider records and normalize them into canonical events."""

    slug: str
    name: str
    source_type: str

    async def run(self) -> dict[str, int]:
        counts = {"fetched": 0, "created": 0, "updated": 0, "failed": 0}
        async with AsyncSessionLocal() as session:
            source = await self._get_source(session)
            source.last_fetched_at = datetime.now(UTC)
            try:
                records = await self.fetch()
            except Exception as exc:
                source.last_error = str(exc)[:2000]
                await session.commit()
                logger.warning("ingest_fetch_failed", provider=self.slug, error=str(exc))
                counts["failed"] = 1
                return counts

            counts["fetched"] = len(records)
            for record in records:
                try:
                    async with session.begin_nested():
                        raw_event, _ = await self._upsert_raw_event(session, source, record)
                        _, event_created = await self._upsert_event(
                            session, source, raw_event, record
                        )
                        raw_event.processing_status = "processed"
                        raw_event.processed_at = datetime.now(UTC)
                        raw_event.error_message = None
                    counts["created" if event_created else "updated"] += 1
                except Exception as exc:
                    counts["failed"] += 1
                    logger.exception(
                        "ingest_record_failed",
                        provider=self.slug,
                        external_id=record.external_id,
                        error=str(exc),
                    )

            source.last_success_at = datetime.now(UTC)
            source.last_error = None
            await session.commit()
        return counts

    @abstractmethod
    async def fetch(self) -> list[IngestRecord]:
        """Fetch and normalize provider data."""

    async def _get_source(self, session: AsyncSession) -> DataSource:
        source = await session.scalar(select(DataSource).where(DataSource.slug == self.slug))
        if source is None:
            source = DataSource(
                name=self.name,
                slug=self.slug,
                source_type=self.source_type,
                is_active=True,
            )
            session.add(source)
            await session.flush()
        else:
            source.last_error = None
        return source

    async def _upsert_raw_event(
        self,
        session: AsyncSession,
        source: DataSource,
        record: IngestRecord,
    ) -> tuple[RawEvent, bool]:
        encoded = json.dumps(record.payload, sort_keys=True, default=str).encode()
        content_hash = hashlib.sha256(encoded).hexdigest()
        raw_event = await session.scalar(
            select(RawEvent).where(
                RawEvent.data_source_id == source.id,
                RawEvent.external_id == record.external_id,
            )
        )
        if raw_event is None:
            raw_event = RawEvent(
                data_source_id=source.id,
                external_id=record.external_id,
                payload=record.payload,
                content_hash=content_hash,
                occurred_at=record.occurred_at,
                processing_status="pending",
            )
            session.add(raw_event)
            await session.flush()
            return raw_event, True

        raw_event.payload = record.payload
        raw_event.content_hash = content_hash
        raw_event.occurred_at = record.occurred_at
        raw_event.processing_status = "pending"
        return raw_event, False

    async def _upsert_event(
        self,
        session: AsyncSession,
        source: DataSource,
        raw_event: RawEvent,
        record: IngestRecord,
    ) -> tuple[DisasterEvent | None, bool]:
        if record.event_data is None:
            return None, False

        category_id = await self._get_category_id(
            session,
            record.category_slug,
            record.category_name,
            int(record.event_data.get("severity", 1)),
        )
        event = await session.scalar(
            select(DisasterEvent).where(
                DisasterEvent.source_id == source.id,
                DisasterEvent.source_external_id == record.external_id,
            )
        )
        created = event is None
        if event is None:
            event = DisasterEvent(
                category_id=category_id,
                source_id=source.id,
                raw_event_id=raw_event.id,
                source_external_id=record.external_id,
                status="unverified",
                event_date=date.today(),
            )
            session.add(event)

        event.title = str(record.event_data.get("title", "Untitled incident"))[:500]
        event.description = str(record.event_data.get("description") or "") or None
        event.severity = max(1, min(4, int(record.event_data.get("severity", 1))))
        event.event_date = self._parse_date(
            record.event_data.get("event_date")
            or record.event_data.get("date")
            or record.occurred_at
        )
        event.event_start = record.occurred_at
        event.location_name = str(record.event_data.get("location_name") or "") or None
        event.confidence_score = float(record.event_data.get("confidence", 0.5))
        event.is_active = bool(record.event_data.get("is_active", True))

        longitude = record.event_data.get("longitude")
        latitude = record.event_data.get("latitude")
        if longitude is not None and latitude is not None:
            try:
                event.location = wkt_point(float(longitude), float(latitude))
            except ValueError:
                event.location = None

        district_name = record.event_data.get("district_name")
        if district_name:
            district = await self._find_district(session, str(district_name))
            if district:
                event.district_id = district.id

        await session.flush()
        return event, created

    async def _get_category_id(
        self,
        session: AsyncSession,
        slug: str,
        name: str,
        severity: int,
    ) -> Any:
        category = await session.scalar(
            select(EventCategory).where(EventCategory.slug == slug.lower())
        )
        if category is None:
            category = EventCategory(name=name, slug=slug.lower())
            session.add(category)
            await session.flush()
        return category.id

    @staticmethod
    async def _find_district(session: AsyncSession, name: str) -> District | None:
        normalized = name.strip()
        if not normalized:
            return None
        exact = await session.scalar(
            select(District).where(func.lower(District.name) == normalized.lower())
        )
        if exact:
            return exact
        return await session.scalar(
            select(District)
            .where(District.name.ilike(f"%{normalized}%"), District.is_active.is_(True))
            .limit(1)
        )

    @staticmethod
    def _parse_date(value: Any) -> date:
        if isinstance(value, datetime):
            return value.date()
        if isinstance(value, date):
            return value
        if value:
            try:
                return datetime.fromisoformat(str(value).replace("Z", "+00:00")).date()
            except ValueError:
                pass
        return date.today()
