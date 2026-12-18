"""Redis-backed Africa's Talking USSD state machine."""

from datetime import UTC, datetime
import hashlib
import json
from typing import Any
from uuid import UUID

from redis.asyncio import Redis
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.config import settings
from app.db.engine import AsyncSessionLocal
from app.models.disaster_event import DisasterEvent
from app.models.district import District
from app.models.district_forecast import DistrictForecast
from app.models.subscription import Subscription
from app.utils.security import normalize_ug_phone


class USSDService:
    async def handle(self, session_id: str, phone: str, text: str) -> str:
        try:
            normalized_phone = normalize_ug_phone(phone)
        except ValueError:
            return "END Invalid phone number."

        redis = Redis.from_url(settings.REDIS_URL, decode_responses=True)
        key = self._key(session_id, normalized_phone)
        try:
            raw_state = await redis.get(key)
            state: dict[str, Any] = json.loads(raw_state) if raw_state else {"menu": "main"}
            response = await self._route(normalized_phone, text.strip(), state)
            await redis.set(key, json.dumps(state), ex=settings.USSD_SESSION_TTL_SECONDS)
            return response
        finally:
            await redis.aclose()

    async def _route(self, phone: str, text: str, state: dict[str, Any]) -> str:
        if state.get("menu") == "main":
            if text == "":
                return (
                    "CON DisasterMap\n"
                    "1 Flood alerts\n"
                    "2 Landslide alerts\n"
                    "3 District weather\n"
                    "4 Free SMS alerts\n"
                    "0 Exit"
                )
            if text == "0":
                state["menu"] = "exit"
                return "END Thank you for using DisasterMap."
            if text in {"1", "2"}:
                return await self._show_events(phone, text, state)
            if text == "3":
                return await self._show_districts(phone, state)
            if text == "4":
                return await self._subscribe(phone, state)
            return "END Invalid choice. Dial again to restart."

        if state.get("menu") == "events":
            option = text.split()[0] if text else ""
            event_ids = state.get("event_ids", [])
            if not option.isdigit() or not 1 <= int(option) <= len(event_ids):
                return "END Invalid event selection."
            await self._show_event(UUID(event_ids[int(option) - 1]), state)
            return f"END {' '.join(state['event_message'].split())[:160]}"

        if state.get("menu") == "districts":
            option = text.split()[0] if text else ""
            district_ids = state.get("district_ids", [])
            if not option.isdigit() or not 1 <= int(option) <= len(district_ids):
                return "END Invalid district selection."
            await self._show_forecast(UUID(district_ids[int(option) - 1]), state)
            return f"END {' '.join(state['weather_message'].split())[:160]}"

        return "END Your session has ended. Dial again to restart."

    async def _show_events(self, phone: str, category: str, state: dict[str, Any]) -> str:
        slug = "flood" if category == "1" else "landslide"
        async with AsyncSessionLocal() as session:
            events = (
                await session.scalars(
                    select(DisasterEvent)
                    .options(selectinload(DisasterEvent.category), selectinload(DisasterEvent.district))
                    .join(DisasterEvent.category)
                    .where(
                        DisasterEvent.is_active.is_(True),
                        DisasterEvent.status.not_in(("false_alarm", "archived", "resolved")),
                        DisasterEvent.category.has(slug=slug),
                    )
                    .order_by(DisasterEvent.event_date.desc())
                    .limit(3)
                )
            ).all()
        if not events:
            return f"END No active {slug} alerts are currently available."
        state["menu"] = "events"
        state["event_ids"] = [str(event.id) for event in events]
        lines = [f"CON Latest {slug.title()} alerts"]
        for index, event in enumerate(events, 1):
            district = event.district.name if event.district else "Unknown district"
            lines.append(f"{index}. {event.title[:50]} - {district}")
        lines.append("0 Back")
        return "\n".join(lines)

    async def _show_event(self, event_id: UUID, state: dict[str, Any]) -> None:
        async with AsyncSessionLocal() as session:
            event = await session.scalar(
                select(DisasterEvent)
                .options(selectinload(DisasterEvent.category), selectinload(DisasterEvent.district))
                .where(DisasterEvent.id == event_id)
            )
            if not event:
                state["event_message"] = "This alert is no longer available."
                return
            district = event.district.name if event.dist else "Unknown district"
            state["event_message"] = (
                f"Severity {event.severity}: {event.title}. District: {district}. "
                f"{event.description or 'Open the DisasterMap app for details.'}"
            )

    async def _show_districts(self, phone: str, state: dict[str, Any]) -> str:
        async with AsyncSessionLocal() as session:
            districts = (
                await session.scalars(
                    select(District)
                    .where(District.is_active.is_(True))
                    .order_by(District.name)
                    .limit(10)
                )
            ).all()
        if not districts:
            return "END District weather is not available yet."
        state["menu"] = "districts"
        state["district_ids"] = [str(district.id) for district in districts]
        lines = ["CON Select a district"]
        lines.extend(f"{index}. {district.name}" for index, district in enumerate(districts, 1))
        return "\n".join(lines)

    async def _show_forecast(self, district_id: UUID, state: dict[str, Any]) -> None:
        async with AsyncSessionLocal() as session:
            district = await session.get(District, district_id)
            forecast = await session.scalar(
                select(DistrictForecast)
                .where(
                    DistrictForecast.district_id == district_id,
                    DistrictForecast.forecast_date >= datetime.now(UTC).date(),
                )
                .order_by(DistrictForecast.forecast_date)
                .limit(1)
            )
            name = district.name if district else "Selected district"
            if not forecast:
                state["weather_message"] = f"No forecast is currently available for {name}."
                return
            rain = float(forecast.precipitation_mm or 0)
            state["weather_message"] = (
                f"{name}: {forecast.condition or forecast.summary or 'Mixed conditions'}. "
                f"Rainfall {rain:.1f} mm, risk {forecast.risk_level}."
            )

    async def _subscribe(self, phone: str, state: dict[str, Any]) -> str:
        async with AsyncSessionLocal() as session:
            subscription = await session.scalar(
                select(Subscription).where(
                    Subscription.phone == phone,
                    Subscription.status == "active",
                    Subscription.is_active.is_(True),
                )
            )
            if subscription is None:
                subscription = Subscription(
                    user_id=None,
                    phone=phone,
                    phone_number=phone,
                    plan="free",
                    status="active",
                    is_active=True,
                    channels=["sms"],
                    district_ids=[],
                    categories=[],
                    min_severity="2",
                )
                session.add(subscription)
                await session.commit()
            else:
                subscription.is_active = True
                subscription.status = "active"
                subscription.unsubscribed_at = None
                await session.commit()
        state["menu"] = "exit"
        return "END You are subscribed to important DisasterMap SMS alerts. Reply STOP to opt out."

    @staticmethod
    def _key(session_id: str, phone: str) -> str:
        digest = hashlib.sha256(f"{session_id}:{phone}".encode()).hexdigest()
        return f"ussd:session:{digest}"
