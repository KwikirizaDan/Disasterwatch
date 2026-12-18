"""ReliefWeb disaster-report ingestion."""

import re
from typing import Any

import httpx

from app.config import settings
from app.services.ingest.base import BaseIngestService, IngestRecord


class ReliefWebIngest(BaseIngestService):
    slug = "reliefweb"
    name = "ReliefWeb"
    source_type = "relief"

    async def fetch(self) -> list[IngestRecord]:
        params = {
            "appname": "disastermap-uganda",
            "query[value]": "country.iso3:UGA",
            "sort[]": "date:desc",
            "limit": 100,
            "profile": "full",
        }
        async with httpx.AsyncClient(
            base_url=settings.RELIEFWEB_BASE_URL,
            timeout=settings.EXTERNAL_HTTP_TIMEOUT_SECONDS,
            headers={"User-Agent": "DisasterMap/1.0 (Binary Labs Solutions)"},
        ) as client:
            response = await client.get("/reports", params=params)
            response.raise_for_status()
            payload = response.json()

        records: list[IngestRecord] = []
        for item in payload.get("data", []):
            fields = item.get("fields", {})
            title = str(fields.get("title") or "ReliefWeb report").strip()
            if not self._is_ugandan(fields):
                continue
            coordinates = fields.get("location") or {}
            latitude, longitude = self._coordinates(coordinates)
            category_slug, category_name, severity = self._classify(f"{title} {fields.get('body', '')}")
            event_data = {
                "title": title[:500],
                "description": fields.get("body") or fields.get("description"),
                "severity": severity,
                "event_date": (
                    fields["date"].get("created")
                    if isinstance(fields.get("date"), dict)
                    else fields.get("date")
                ),
                "location_name": fields.get("location", {}).get("name")
                if isinstance(fields.get("location"), dict)
                else None,
                "district_name": self._district_hint(fields),
                "latitude": latitude,
                "longitude": longitude,
                "confidence": 0.65,
            }
            occurred = self._date(event_data["event_date"])
            records.append(
                IngestRecord(
                    external_id=str(item.get("id") or fields.get("id")),
                    payload=item,
                    event_data=event_data,
                    category_slug=category_slug,
                    category_name=category_name,
                    occurred_at=occurred,
                )
            )
        return records

    @staticmethod
    def _is_ugandan(fields: dict[str, Any]) -> bool:
        country = fields.get("country") or []
        if isinstance(country, list):
            return any(str(item.get("iso3", "")).upper() == "UGA" for item in country)
        return str(fields.get("country", "")).upper() in {"UGA", "UGANDA"}

    @staticmethod
    def _coordinates(location: Any) -> tuple[float | None, float | None]:
        if not isinstance(location, dict):
            return None, None
        try:
            latitude = float(location["lat"])
            longitude = float(location["lon"])
            return latitude, longitude
        except (KeyError, TypeError, ValueError):
            return None, None

    @staticmethod
    def _district_hint(fields: dict[str, Any]) -> str | None:
        location = fields.get("location")
        if isinstance(location, dict):
            value = location.get("name")
            if isinstance(value, str):
                return value.split(",", 1)[0]
        return None

    @staticmethod
    def _date(value: Any):
        from datetime import datetime

        if not value:
            return None
        try:
            return datetime.fromisoformat(str(value).replace("Z", "+00:00"))
        except ValueError:
            return None

    @staticmethod
    def _classify(text: str) -> tuple[str, str, int]:
        lowered = text.lower()
        if any(word in lowered for word in ("flood", "flash", "dam overflow")):
            return "flood", "Flood", 3
        if any(word in lowered for word in ("landslide", "landslip", "erosion")):
            return "landslide", "Landslide", 3
        if any(word in lowered for word in ("cholera", "ebola", "outbreak", "epidemic")):
            return "disease_outbreak", "Disease outbreak", 3
        if any(word in lowered for word in ("drought", "hunger", "food insecurity")):
            return "drought", "Drought", 2
        if any(word in lowered for word in ("storm", "cyclone", "wind")):
            return "storm", "Storm", 2
        return "other", "Other", 1

    @staticmethod
    def clean_html(value: str) -> str:
        return re.sub(r"<[^>]+>", " ", value).strip()
