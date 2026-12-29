"""WeatherAPI.com current conditions and daily forecasts per district.

API reference: https://www.weatherapi.com/docs/forecast-api/
Runs only when ``WEATHERAPI_KEY`` is set. Rows are stored with source and model
``weatherapi`` beside Open-Meteo's, and the forecast endpoint prefers them.
Provider weather alerts are kept as forecast context only: they never become
alerts, which a person must approve.
"""

from datetime import UTC, date, datetime, time
from decimal import Decimal
from typing import Any

import httpx
import structlog
from geoalchemy2.shape import to_shape
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert

from app.config import settings
from app.db.engine import AsyncSessionLocal
from app.models.data_source import DataSource
from app.models.district import District
from app.models.district_forecast import DistrictForecast
from app.models.weather_snapshot import WeatherSnapshot
from app.services.ingest.base import BaseIngestService, IngestRecord
from app.utils.geo import wkt_point

logger = structlog.get_logger(__name__)

SOURCE = "weatherapi"
ALERT_FIELDS = ("headline", "event", "severity", "urgency", "certainty", "areas", "effective", "expires")


class WeatherApiError(RuntimeError):
    """WeatherAPI returned an error. Never includes the API key."""


def _dec(value: Any) -> Decimal | None:
    if value is None or value == "":
        return None
    try:
        return Decimal(str(value))
    except ArithmeticError:
        return None


def _clamp_pct(value: Decimal | None) -> Decimal | None:
    return None if value is None else max(Decimal("0"), min(Decimal("100"), value))


def flood_signal(precip_mm: Decimal, chance: Decimal, peak_hour_mm: Decimal) -> tuple[Decimal, str]:
    """A rough rain-driven flood likelihood (0-100) and severity band.

    Heavy daily totals or intense hourly bursts raise it. This is a screening
    signal for staff, not a prediction of harm.
    """
    score = chance / 2
    if precip_mm >= 50 or peak_hour_mm >= 20:
        score = chance
    elif precip_mm >= 20 or peak_hour_mm >= 10:
        score = chance * Decimal("0.8")
    score = _clamp_pct(score.quantize(Decimal("0.01"))) or Decimal("0")
    severity = "high" if score >= 75 else "medium" if score >= 45 else "low"
    return score, severity


def summarise(precip_mm: Decimal, chance: Decimal, wind_kph: Decimal | None, alerts: list[dict]) -> str:
    if alerts:
        return f"Weather warning in effect: {alerts[0].get('event') or alerts[0].get('headline') or 'see details'}."
    if chance >= 70 and precip_mm >= 20:
        return "Heavy rain is likely. Watch rivers, streams and slopes."
    if wind_kph is not None and wind_kph >= 60:
        return "Strong winds are expected. Secure loose roofing."
    if chance >= 40:
        return "Showers are possible. Low-lying areas may see standing water."
    return "No significant severe-weather signal."


class WeatherApiIngest(BaseIngestService):
    slug = SOURCE
    name = "WeatherAPI.com"
    source_type = "weather"

    def __init__(self, transport: httpx.AsyncBaseTransport | None = None) -> None:
        self._transport = transport

    @staticmethod
    def enabled() -> bool:
        return bool(settings.WEATHERAPI_KEY)

    async def fetch(self) -> list[IngestRecord]:
        """Forecasts are stored per district by ``run``; no events come from here."""
        return []

    async def run(self) -> dict[str, int]:
        counts = {"districts": 0, "forecasts": 0, "failed": 0}
        if not self.enabled():
            return {**counts, "skipped": 1}
        async with AsyncSessionLocal() as session:
            source = await self._get_source(session)
            source.last_fetched_at = datetime.now(UTC)
            districts = (
                await session.scalars(
                    select(District)
                    .where(District.is_active.is_(True), District.center_location.is_not(None))
                    .order_by(District.name)
                )
            ).all()
            last_error = None
            async with self.client() as client:
                for district in districts:
                    try:
                        point = to_shape(district.center_location)
                        payload = await self.fetch_forecast(client, point.y, point.x)
                        async with session.begin_nested():
                            counts["forecasts"] += await self.store(session, source, district, payload)
                        counts["districts"] += 1
                    except Exception as exc:  # one district must not stop the rest
                        counts["failed"] += 1
                        last_error = (str(exc) or type(exc).__name__)[:500]
                        if isinstance(exc, WeatherApiError) and exc.args and "2006" in str(exc):
                            break  # invalid key: every call will fail
            if counts["districts"]:
                source.last_success_at = datetime.now(UTC)
            source.last_error = last_error if counts["failed"] else None
            await session.commit()
        logger.info("weatherapi_ingest", **counts)
        return counts

    def client(self) -> httpx.AsyncClient:
        return httpx.AsyncClient(
            base_url=settings.WEATHERAPI_BASE_URL,
            timeout=settings.EXTERNAL_HTTP_TIMEOUT_SECONDS,
            transport=self._transport,
        )

    async def fetch_forecast(self, client: httpx.AsyncClient, lat: float, lon: float) -> dict[str, Any]:
        response = await client.get(
            "/forecast.json",
            params={
                "key": settings.WEATHERAPI_KEY,
                "q": f"{lat:.4f},{lon:.4f}",
                "days": settings.WEATHERAPI_FORECAST_DAYS,
                "alerts": "yes",
                "aqi": "no",
            },
        )
        if response.status_code >= 400:
            try:
                error = response.json().get("error") or {}
            except ValueError:
                error = {}
            raise WeatherApiError(
                f"WeatherAPI error {error.get('code', response.status_code)}: "
                f"{error.get('message', 'request failed')}"
            )
        return response.json()

    async def store(
        self, session: Any, source: DataSource, district: District, payload: dict[str, Any]
    ) -> int:
        location = payload.get("location") or {}
        lat, lon = location.get("lat"), location.get("lon")
        now = datetime.now(UTC)
        alerts = [
            {key: alert.get(key) for key in ALERT_FIELDS}
            for alert in ((payload.get("alerts") or {}).get("alert") or [])
        ]

        current = payload.get("current") or {}
        if current:
            epoch = current.get("last_updated_epoch")
            observed = datetime.fromtimestamp(epoch, UTC) if epoch else now
            values = {
                "district_id": district.id,
                "data_source_id": source.id,
                "observed_at": observed,
                "temperature_c": _dec(current.get("temp_c")),
                "feels_like_c": _dec(current.get("feelslike_c")),
                "humidity_percent": _clamp_pct(_dec(current.get("humidity"))),
                "precipitation_mm": _dec(current.get("precip_mm")),
                "rain_mm": _dec(current.get("precip_mm")),
                "wind_speed_kmh": _dec(current.get("wind_kph")),
                "wind_direction_degrees": _dec(current.get("wind_degree")),
                "pressure_hpa": _dec(current.get("pressure_mb")),
                "cloud_cover_percent": _clamp_pct(_dec(current.get("cloud"))),
                "condition": ((current.get("condition") or {}).get("text") or None),
                "weather_code": str((current.get("condition") or {}).get("code") or "") or None,
                "source": SOURCE,
                "model": SOURCE,
                "location": wkt_point(float(lon), float(lat)) if lat is not None and lon is not None else None,
                "raw_data": current,
                "updated_at": now,
            }
            if values["location"] is None:
                values.pop("location")
            stmt = insert(WeatherSnapshot).values(**values)
            stmt = stmt.on_conflict_do_update(
                index_elements=["district_id", "observed_at", "source"],
                set_={k: stmt.excluded[k] for k in values if k not in {"district_id", "observed_at", "source"}},
            )
            await session.execute(stmt)

        stored = 0
        days = (payload.get("forecast") or {}).get("forecastday") or []
        for index, entry in enumerate(days):
            day_date = date.fromisoformat(entry["date"])
            day = entry.get("day") or {}
            hours = entry.get("hour") or []
            precip = _dec(day.get("totalprecip_mm")) or Decimal("0")
            chance = _clamp_pct(_dec(day.get("daily_chance_of_rain"))) or Decimal("0")
            wind = _dec(day.get("maxwind_kph"))
            peak_hour = max((_dec(h.get("precip_mm")) or Decimal("0") for h in hours), default=Decimal("0"))
            gust = max((_dec(h.get("gust_kph")) or Decimal("0") for h in hours), default=None)
            flood, severity = flood_signal(precip, chance, peak_hour)
            day_alerts = alerts if index == 0 else []
            t_min, t_max = _dec(day.get("mintemp_c")), _dec(day.get("maxtemp_c"))
            if t_min is not None and t_max is not None and t_min > t_max:
                t_min, t_max = t_max, t_min
            values = {
                "district_id": district.id,
                "forecast_date": day_date,
                "generated_at": now,
                "valid_from": datetime.combine(day_date, time.min, tzinfo=UTC),
                "valid_until": datetime.combine(day_date, time.max, tzinfo=UTC),
                "severity": severity,
                "risk_level": "high" if severity == "high" else "moderate" if severity == "medium" else "low",
                "confidence": Decimal("0.70") if index == 0 else Decimal("0.60"),
                "temperature_min_c": t_min,
                "temperature_max_c": t_max,
                "precipitation_mm": precip,
                "precipitation_probability": chance,
                "flood_probability": flood,
                "wind_speed_kmh": wind,
                "condition": ((day.get("condition") or {}).get("text") or None),
                "summary": summarise(precip, chance, wind, day_alerts),
                "source": SOURCE,
                "model": SOURCE,
                "forecast_data": {
                    "peak_hour_precip_mm": float(peak_hour),
                    "max_gust_kph": float(gust) if gust is not None else None,
                    "condition_code": (day.get("condition") or {}).get("code"),
                    "icon": (day.get("condition") or {}).get("icon"),
                    "alerts": day_alerts,
                },
                "updated_at": now,
            }
            stmt = insert(DistrictForecast).values(**values)
            stmt = stmt.on_conflict_do_update(
                index_elements=["district_id", "forecast_date", "model"],
                set_={k: stmt.excluded[k] for k in values if k not in {"district_id", "forecast_date", "model"}},
            )
            await session.execute(stmt)
            stored += 1
        await session.flush()
        return stored
