"""Open-Meteo observation and forecast ingestion."""

from datetime import UTC, date, datetime
from decimal import Decimal
from typing import Any

import httpx
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from geoalchemy2.shape import to_shape

from app.config import settings
from app.db.engine import AsyncSessionLocal
from app.models.data_source import DataSource
from app.models.district import District
from app.models.district_forecast import DistrictForecast
from app.models.weather_snapshot import WeatherSnapshot
from app.services.ingest.base import BaseIngestService, IngestRecord
from app.utils.geo import wkt_point


class OpenMeteoIngest(BaseIngestService):
    slug = "open-meteo"
    name = "Open-Meteo"
    source_type = "weather"

    async def fetch(self) -> list[IngestRecord]:
        """Open-Meteo yields weather snapshots and forecasts, not events.

        ``run`` stores those per district, so the event pipeline gets nothing.
        """
        return []

    async def run(self) -> dict[str, int]:
        counts = {"districts": 0, "observations": 0, "forecasts": 0, "failed": 0}
        async with AsyncSessionLocal() as session:
            source = await self._get_source(session)
            source.last_fetched_at = datetime.now(UTC)
            districts = (
                await session.scalars(
                    select(District).where(District.is_active.is_(True)).order_by(District.name)
                )
            ).all()

            async with httpx.AsyncClient(
                base_url=settings.OPEN_METEO_BASE_URL,
                timeout=settings.EXTERNAL_HTTP_TIMEOUT_SECONDS,
                headers={"User-Agent": "DisasterMap/1.0 (Binary Labs Solutions)"},
            ) as client:
                for district in districts:
                    try:
                        async with session.begin_nested():
                            coordinates = to_shape(district.center_location)
                            payload = await self._fetch(client, coordinates.y, coordinates.x)
                            await self._store(session, source, district, payload)
                        counts["districts"] += 1
                        counts["observations"] += 1
                        counts["forecasts"] += len(payload.get("daily", {}).get("time", []))
                    except Exception:
                        counts["failed"] += 1
                        continue

            source.last_success_at = datetime.now(UTC)
            source.last_error = None if counts["failed"] == 0 else f"{counts['failed']} district fetches failed"
            await session.commit()
        return counts

    async def _fetch(self, client: httpx.AsyncClient, latitude: float, longitude: float) -> dict[str, Any]:
        params = {
            "latitude": latitude,
            "longitude": longitude,
            "timezone": "UTC",
            "forecast_days": 7,
            "current": ",".join(
                [
                    "temperature_2m",
                    "apparent_temperature",
                    "relative_humidity_2m",
                    "precipitation",
                    "rain",
                    "showers",
                    "snowfall",
                    "weather_code",
                    "cloud_cover",
                    "pressure_msl",
                    "wind_speed_10m",
                    "wind_direction_10m",
                ]
            ),
            "daily": ",".join(
                [
                    "weather_code",
                    "temperature_2m_max",
                    "temperature_2m_min",
                    "apparent_temperature_max",
                    "precipitation_sum",
                    "precipitation_probability_max",
                    "rain_sum",
                    "showers_sum",
                    "snowfall_sum",
                    "wind_speed_10m_max",
                ]
            ),
        }
        response = await client.get("/forecast", params=params)
        response.raise_for_status()
        return response.json()

    async def _store(
        self,
        session: Any,
        source: DataSource,
        district: District,
        payload: dict[str, Any],
    ) -> None:
        current = payload.get("current", {})
        observed_at = self._datetime(current.get("time")) or datetime.now(UTC)
        longitude = float(payload["longitude"])
        latitude = float(payload["latitude"])
        values = {
            "district_id": district.id,
            "data_source_id": source.id,
            "observed_at": observed_at,
            "temperature_c": self._decimal(current.get("temperature_2m")),
            "feels_like_c": self._decimal(current.get("apparent_temperature")),
            "humidity_percent": self._decimal(current.get("relative_humidity_2m")),
            "precipitation_mm": self._decimal(current.get("precipitation")),
            "rain_mm": self._decimal(current.get("rain")),
            "snowfall_mm": self._decimal(current.get("snowfall")),
            "wind_speed_kmh": self._decimal(current.get("wind_speed_10m")),
            "wind_direction_degrees": self._decimal(current.get("wind_direction_10m")),
            "pressure_hpa": self._decimal(current.get("pressure_msl")),
            "cloud_cover_percent": self._decimal(current.get("cloud_cover")),
            "condition": self._condition(current.get("weather_code")),
            "weather_code": str(current.get("weather_code") or "") or None,
            "source": self.slug,
            "model": "open-meteo-default",
            "location": wkt_point(longitude, latitude),
            "raw_data": current,
            "updated_at": datetime.now(UTC),
        }
        statement = insert(WeatherSnapshot).values(**values)
        statement = statement.on_conflict_do_update(
            index_elements=["district_id", "observed_at", "source"],
            set_={
                key: statement.excluded[key]
                for key in values
                if key not in {"district_id", "observed_at", "source"}
            },
        )
        await session.execute(statement)

        daily = payload.get("daily", {})
        dates = daily.get("time", [])
        for index, day in enumerate(dates):
            precipitation = self._value(daily, "precipitation_sum", index) or Decimal("0")
            probability = self._value(daily, "precipitation_probability_max", index) or Decimal("0")
            flood_probability = min(Decimal("100"), probability * 2) if precipitation >= 20 else probability / 2
            severity = "high" if flood_probability >= 75 else "medium" if flood_probability >= 45 else "low"
            risk_level = "high" if severity == "high" else "moderate" if severity == "medium" else "low"
            forecast_values = {
                "district_id": district.id,
                "forecast_date": date.fromisoformat(day),
                "generated_at": datetime.now(UTC),
                "valid_from": datetime.combine(date.fromisoformat(day), datetime.min.time(), tzinfo=UTC),
                "valid_until": datetime.combine(date.fromisoformat(day), datetime.max.time(), tzinfo=UTC),
                "severity": severity,
                "risk_level": severity,
                "confidence": Decimal("0.75"),
                "temperature_min_c": self._value(daily, "temperature_2m_min", index),
                "temperature_max_c": self._value(daily, "temperature_2m_max", index),
                "precipitation_mm": precipitation,
                "precipitation_probability": probability,
                "flood_probability": flood_probability,
                "wind_speed_kmh": self._value(daily, "wind_speed_10m_max", index),
                "condition": self._condition(self._value(daily, "weather_code", index)),
                "summary": self._forecast_summary(precipitation, probability),
                "source": self.slug,
                "model": "open-meteo-default",
                "forecast_data": self._daily_row(daily, index),
                "updated_at": datetime.now(UTC),
            }
            forecast_statement = insert(DistrictForecast).values(**forecast_values)
            forecast_statement = forecast_statement.on_conflict_do_update(
                index_elements=["district_id", "forecast_date", "model"],
                set_={
                    key: forecast_statement.excluded[key]
                    for key in forecast_values
                    if key not in {"district_id", "forecast_date", "model"}
                },
            )
            await session.execute(forecast_statement)
        await session.flush()

    @staticmethod
    def _value(data: dict[str, Any], key: str, index: int) -> Decimal | None:
        values = data.get(key) or []
        if index >= len(values) or values[index] is None:
            return None
        return Decimal(str(values[index]))

    @staticmethod
    def _decimal(value: Any) -> Decimal | None:
        return Decimal(str(value)) if value is not None else None

    @staticmethod
    def _datetime(value: Any) -> datetime | None:
        if not value:
            return None
        try:
            parsed = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
            return parsed if parsed.tzinfo else parsed.replace(tzinfo=UTC)
        except ValueError:
            return None

    @staticmethod
    def _daily_row(data: dict[str, Any], index: int) -> dict[str, Any]:
        return {key: values[index] for key, values in data.items() if index < len(values)}

    @staticmethod
    def _forecast_summary(precipitation: Decimal, probability: Decimal) -> str:
        if probability >= 70 and precipitation >= 20:
            return "Heavy rainfall may increase local flood and landslide risk."
        if probability >= 40:
            return "Showers are possible; monitor low-lying and flood-prone areas."
        return "No significant severe-weather signal in this forecast period."

    @staticmethod
    def _condition(code: Any) -> str:
        mapping = {
            0: "Clear sky",
            1: "Mainly clear",
            2: "Partly cloudy",
            3: "Overcast",
            45: "Fog",
            48: "Depositing rime fog",
            51: "Light drizzle",
            61: "Light rain",
            63: "Moderate rain",
            65: "Heavy rain",
            80: "Rain showers",
            95: "Thunderstorm",
        }
        try:
            return mapping.get(int(code), "Mixed conditions")
        except (TypeError, ValueError):
            return "Mixed conditions"
