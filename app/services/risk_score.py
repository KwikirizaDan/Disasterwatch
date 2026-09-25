"""Explainable district risk-score calculation."""

from collections import defaultdict
from datetime import UTC, datetime, timedelta
from decimal import Decimal
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.dialects.postgresql import insert

from app.db.engine import AsyncSessionLocal
from app.models.disaster_event import DisasterEvent
from app.models.district import District
from app.models.district_risk_score import DistrictRiskScore
from app.models.weather_snapshot import WeatherSnapshot


async def recalculate_district_risk() -> dict[str, Any]:
    """Recalculate and persist one risk score per active district."""
    now = datetime.now(UTC)
    event_cutoff = now - timedelta(days=30)
    weather_cutoff = now - timedelta(hours=24)

    async with AsyncSessionLocal() as session:
        districts = (
            await session.scalars(
                select(District).where(District.is_active.is_(True)).order_by(District.id)
            )
        ).all()
        event_rows = (
            await session.execute(
                select(
                    DisasterEvent.district_id,
                    DisasterEvent.severity,
                    DisasterEvent.confidence_score,
                    DisasterEvent.dispute_count,
                    DisasterEvent.verification_count,
                ).where(
                    DisasterEvent.district_id.is_not(None),
                    DisasterEvent.is_active.is_(True),
                    DisasterEvent.status.not_in(("false_alarm", "archived")),
                    DisasterEvent.event_date >= event_cutoff.date(),
                )
            )
        ).all()
        weather_rows = (
            await session.execute(
                select(
                    WeatherSnapshot.district_id,
                    func.max(WeatherSnapshot.precipitation_mm),
                    func.max(WeatherSnapshot.humidity_percent),
                )
                .where(
                    WeatherSnapshot.district_id.is_not(None),
                    WeatherSnapshot.observed_at >= weather_cutoff,
                )
                .group_by(WeatherSnapshot.district_id)
            )
        ).all()

        events_by_district: dict[Any, list[tuple[int, Decimal | None, int, int]]] = defaultdict(list)
        for district_id, severity, confidence, disputes, verifications in event_rows:
            events_by_district[district_id].append(
                (severity, confidence, disputes, verifications)
            )
        weather_by_district = {
            district_id: (precipitation or Decimal("0"), humidity or Decimal("0"))
            for district_id, precipitation, humidity in weather_rows
        }

        results: list[dict[str, Any]] = []
        for district in districts:
            event_factors = events_by_district.get(district.id, [])
            precipitation, humidity = weather_by_district.get(district.id, (Decimal("0"), Decimal("0")))

            event_component = min(
                60.0,
                sum(
                    severity * 10 * (0.7 + float(confidence or Decimal("0.5")))
                    + min(5.0, disputes * 2.0)
                    - min(3.0, verifications * 0.25)
                    for severity, confidence, disputes, verifications in event_factors
                ),
            )
            rainfall_component = min(25.0, float(precipitation) * 0.5)
            humidity_component = min(10.0, max(0.0, float(humidity) - 70.0) * 0.3)
            unresolved_component = min(5.0, sum(1 for item in event_factors if item[2] > item[3]) * 1.5)
            score = Decimal(str(round(min(100.0, event_component + rainfall_component + humidity_component + unresolved_component), 2)))
            level = self._level(score)
            factors = {
                "event_component": round(event_component, 2),
                "rainfall_component": round(rainfall_component, 2),
                "humidity_component": round(humidity_component, 2),
                "unresolved_component": round(unresolved_component, 2),
                "event_count_30_days": len(event_factors),
                "rainfall_24h_mm": float(precipitation),
                "humidity_percent": float(humidity),
            }
            explanation = self._explanation(level, len(event_factors), float(precipitation))

            values = {
                "district_id": district.id,
                "risk_score": score,
                "risk_level": level,
                "confidence": Decimal("0.70") if event_factors else Decimal("0.40"),
                "calculated_at": now,
                "valid_until": now + timedelta(hours=24),
                "source": "risk-engine",
                "model": "explainable-v1",
                "factors": factors,
                "explanation": explanation,
                "updated_at": now,
            }
            statement = insert(DistrictRiskScore).values(**values)
            statement = statement.on_conflict_do_update(
                constraint="uq_district_risk_scores_calculated_at",
                set={key: statement.excluded[key] for key in values if key != "district_id"},
            )
            await session.execute(statement)
            results.append(
                {
                    "district_id": str(district.id),
                    "district": district.name,
                    "score": float(score),
                    "level": level,
                }
            )

        await session.commit()
        return {"calculated": len(results), "districts": results}

    @staticmethod
    def _level(score: Decimal) -> str:
        value = float(score)
        if value >= 80:
            return "critical"
        if value >= 60:
            return "high"
        if value >= 40:
            return "elevated"
        if value >= 20:
            return "moderate"
        return "low"

    @staticmethod
    def _explanation(level: str, event_count: int, rainfall: float) -> str:
        if event_count == 0 and rainfall < 10:
            return "No significant recent incident or rainfall signal detected."
        drivers = []
        if event_count:
            drivers.append(f"{event_count} active incident(s) in the last 30 days")
        if rainfall >= 20:
            drivers.append(f"{rainfall:.1f} mm of rain in the last 24 hours")
        return f"{level.title()} risk driven by " + " and ".join(drivers) + "."
