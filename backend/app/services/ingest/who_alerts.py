"""WHO Disease Outbreak News RSS ingestion."""

from datetime import datetime
import xml.etree.ElementTree as ET

import httpx

from app.config import settings
from app.services.ingest.base import BaseIngestService, IngestRecord


class WHOAlertsIngest(BaseIngestService):
    slug = "who-alerts"
    name = "WHO Disease Outbreak News"
    source_type = "health"

    async def fetch(self) -> list[IngestRecord]:
        async with httpx.AsyncClient(
            timeout=settings.EXTERNAL_HTTP_TIMEOUT_SECONDS,
            follow_redirects=True,
            headers={"User-Agent": "DisasterMap/1.0 (Binary Labs Solutions)"},
        ) as client:
            response = await client.get(settings.WHO_ALERTS_URL)
            response.raise_for_status()

        root = ET.fromstring(response.content)
        records: list[IngestRecord] = []
        for item in root.findall(".//item"):
            title = self._text(item, "title")
            description = self._text(item, "description")
            link = self._text(item, "link")
            combined = f"{title} {description}".lower()
            if not any(term in combined for term in ("uganda", "east africa", "kivu")):
                continue
            guid = self._text(item, "guid") or link
            published = self._text(item, "pubDate")
            occurred = self._parse_date(published)
            records.append(
                IngestRecord(
                    external_id=guid,
                    payload={
                        "title": title,
                        "description": description,
                        "link": link,
                        "published": published,
                    },
                    event_data={
                        "title": title[:500],
                        "description": description,
                        "severity": 3,
                        "event_date": occurred,
                        "location_name": "Uganda / affected area",
                        "confidence": 0.7,
                    },
                    category_slug="disease_outbreak",
                    category_name="Disease outbreak",
                    occurred_at=occurred,
                )
            )
        return records

    @staticmethod
    def _text(item: ET.Element, tag: str) -> str:
        node = item.find(tag)
        return (node.text or "").strip() if node is not None else ""

    @staticmethod
    def _parse_date(value: str) -> datetime | None:
        if not value:
            return None
        try:
            from email.utils import parsedate_to_datetime

            return parsedate_to_datetime(value)
        except (TypeError, ValueError):
            return None
