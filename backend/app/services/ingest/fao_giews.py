"""Configurable FAO GIEWS RSS/JSON adapter.

FAO changes its public GIEWS endpoints periodically. This adapter intentionally
uses an operator-supplied JSON or RSS URL instead of scraping a web page. When
no feed URL is configured it exits cleanly and records a configuration error.
"""

from datetime import datetime
from typing import Any
import xml.etree.ElementTree as ET

import httpx

from app.config import settings
from app.services.ingest.base import BaseIngestService, IngestRecord


class FAOGIEWSIngest(BaseIngestService):
    slug = "fao-giews"
    name = "FAO GIEWS"
    source_type = "food_security"

    async def fetch(self) -> list[IngestRecord]:
        if not settings.FAO_GIEWS_BASE_URL or "#" in settings.FAO_GIEWS_BASE_URL:
            raise RuntimeError("FAO_GIEWS_BASE_URL must be a machine-readable JSON or RSS URL")

        async with httpx.AsyncClient(
            timeout=settings.EXTERNAL_HTTP_TIMEOUT_SECONDS,
            follow_redirects=True,
            headers={"User-Agent": "DisasterMap/1.0 (Binary Labs Solutions)"},
        ) as client:
            response = await client.get(settings.FAO_GIEWS_BASE_URL)
            response.raise_for_status()

        if "json" in response.headers.get("content-type", ""):
            return self._parse_json(response.json())
        return self._parse_rss(response.content)

    def _parse_json(self, payload: Any) -> list[IngestRecord]:
        rows = payload.get("data", payload) if isinstance(payload, dict) else payload
        if not isinstance(rows, list):
            raise ValueError("FAO JSON feed must contain a list or a 'data' list")
        records: list[IngestRecord] = []
        for index, row in enumerate(rows):
            if not isinstance(row, dict) or not self._is_uganda(row):
                continue
            external_id = str(row.get("id") or row.get("date") or index)
            records.append(
                IngestRecord(
                    external_id=external_id,
                    payload=row,
                    event_data={
                        "title": str(row.get("title") or "Uganda food-security update")[:500],
                        "description": row.get("summary") or row.get("description"),
                        "severity": 2,
                        "event_date": row.get("date"),
                        "location_name": "Uganda",
                        "confidence": 0.6,
                    },
                    category_slug="food_insecurity",
                    category_name="Food insecurity",
                    occurred_at=self._date(row.get("date")),
                )
            )
        return records

    def _parse_rss(self, content: bytes) -> list[IngestRecord]:
        root = ET.fromstring(content)
        records: list[IngestRecord] = []
        for item in root.findall(".//item"):
            title = self._text(item, "title")
            description = self._text(item, "description")
            link = self._text(item, "link")
            combined = f"{title} {description}".lower()
            if "uganda" not in combined:
                continue
            published = self._text(item, "pubDate")
            records.append(
                IngestRecord(
                    external_id=self._text(item, "guid") or link,
                    payload={
                        "title": title,
                        "description": description,
                        "link": link,
                        "published": published,
                    },
                    event_data={
                        "title": title[:500],
                        "description": description,
                        "severity": 2,
                        "event_date": published,
                        "location_name": "Uganda",
                        "confidence": 0.55,
                    },
                    category_slug="food_insecurity",
                    category_name="Food insecurity",
                    occurred_at=self._date(published),
                )
            )
        return records

    @staticmethod
    def _is_uganda(row: dict[str, Any]) -> bool:
        value = row.get("country") or row.get("country_code") or row.get("iso3") or ""
        if isinstance(value, list):
            value = ",".join(map(str, value))
        return "uga" in str(value).lower() or "uganda" in str(value).lower()

    @staticmethod
    def _text(item: ET.Element, tag: str) -> str:
        node = item.find(tag)
        return (node.text or "").strip() if node is not None else ""

    @staticmethod
    def _date(value: Any) -> datetime | None:
        if not value:
            return None
        try:
            return datetime.fromisoformat(str(value).replace("Z", "+00:00"))
        except ValueError:
            return None
