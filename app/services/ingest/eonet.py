"""NASA EONET natural-event ingestion.

EONET is a global feed with no country filter, so records are filtered to a
Uganda bounding box before they reach the database. EONET reports a geometry
as a chronological list of dated points; the most recent point is used.

See https://eonet.gsfc.nasa.gov/docs for the upstream contract.
"""

from datetime import UTC, datetime
from typing import Any

import httpx

from app.config import settings
from app.services.ingest.base import BaseIngestService, IngestRecord


# EONET category ids are camelCase; the canonical slugs seeded into
# event_categories are snake_case. Anything unmapped falls back to "other"
# and the original EONET category is preserved in event_metadata.
CATEGORY_MAP: dict[str, tuple[str, str, int]] = {
    "floods": ("flood", "Flood", 3),
    "severeStorms": ("storm", "Storm", 3),
    "tornadoes": ("storm", "Storm", 3),
    "hurricanes": ("storm", "Storm", 3),
    "wildfires": ("wildfire", "Wildfire", 2),
    "drought": ("drought", "Drought", 2),
    "landslides": ("landslide", "Landslide", 3),
    "earthquakes": ("other", "Other", 3),
    "volcanoes": ("other", "Other", 3),
}


class EONETIngest(BaseIngestService):
    slug = "nasa-eonet"
    name = "NASA EONET"
    source_type = "remote_sensing"

    async def fetch(self) -> list[IngestRecord]:
        params = {
            "days": settings.EONET_LOOKBACK_DAYS,
            "status": "open",
        }
        async with httpx.AsyncClient(
            base_url=settings.NASA_EONET_BASE_URL,
            timeout=settings.EXTERNAL_HTTP_TIMEOUT_SECONDS,
            headers={"User-Agent": "DisasterMap/1.0 (Binary Labs Solutions)"},
        ) as client:
            response = await client.get("/events", params=params)
            response.raise_for_status()
            payload = response.json()

        records: list[IngestRecord] = []
        for event in payload.get("events", []):
            longitude, latitude, observed = self._latest_geometry(event.get("geometry"))
            if longitude is None or latitude is None:
                continue
            if not self._in_uganda(latitude, longitude):
                continue

            categories = event.get("categories") or []
            eonet_category = str(categories[0].get("id")) if categories and categories[0] else "other"
            category_slug, category_name, severity = CATEGORY_MAP.get(
                eonet_category, ("other", "Other", 1)
            )
            title = str(event.get("title") or "EONET event").strip()
            event_data = {
                "title": title[:500],
                "description": self._description(event, eonet_category),
                "severity": severity,
                "event_date": observed,
                "location_name": self._location_name(latitude, longitude),
                "latitude": latitude,
                "longitude": longitude,
                # EONET is satellite-derived, not a field report.
                "confidence": 0.6,
                "is_active": True,
            }
            records.append(
                IngestRecord(
                    external_id=str(event.get("id") or "").strip(),
                    payload=event,
                    event_data=event_data,
                    category_slug=category_slug,
                    category_name=category_name,
                    occurred_at=self._parse_datetime(observed),
                    event_metadata={
                        "eonet_category": eonet_category,
                        "source_type": "satellite",
                        "geometry_point_count": len(event.get("geometry") or []),
                    },
                )
            )
        return records

    @staticmethod
    def _latest_geometry(geometry: Any) -> tuple[float | None, float | None, Any]:
        """EONET returns a chronological list; the last entry is the newest."""
        if not isinstance(geometry, list) or not geometry:
            return None, None, None
        newest = geometry[-1]
        if not isinstance(newest, dict):
            return None, None, None
        coordinates = newest.get("coordinates")
        if not isinstance(coordinates, (list, tuple)) or len(coordinates) < 2:
            return None, None, newest.get("date")
        try:
            # EONET emits GeoJSON order: [longitude, latitude].
            longitude = float(coordinates[0])
            latitude = float(coordinates[1])
        except (TypeError, ValueError):
            return None, None, newest.get("date")
        return longitude, latitude, newest.get("date")

    @staticmethod
    def _in_uganda(latitude: float, longitude: float) -> bool:
        return (
            settings.EONET_UGANDA_MIN_LAT <= latitude <= settings.EONET_UGANDA_MAX_LAT
            and settings.EONET_UGANDA_MIN_LON <= longitude <= settings.EONET_UGANDA_MAX_LON
        )

    @staticmethod
    def _description(event: dict[str, Any], category: str) -> str:
        description = str(event.get("description") or "").strip()
        if description:
            return description
        label = category.replace("([a-z])([A-Z])", r"\1 \2").strip()
        return f"NASA EONET {label} event detected by satellite."

    @staticmethod
    def _location_name(latitude: float, longitude: float) -> str | None:
        return f"{latitude:.3f}, {longitude:.3f}"

    @staticmethod
    def _parse_datetime(value: Any) -> datetime | None:
        if not value:
            return None
        try:
            parsed = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
        except ValueError:
            return None
        return parsed if parsed.tzinfo else parsed.replace(tzinfo=UTC)
