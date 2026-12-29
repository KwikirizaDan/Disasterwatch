"""WeatherAPI.com ingest against a recorded response (no live calls)."""

import json
import uuid
from decimal import Decimal
from pathlib import Path
from types import SimpleNamespace

import httpx
import pytest
from sqlalchemy.dialects import postgresql

from app.config import settings
from app.services.ingest.weatherapi import WeatherApiError, WeatherApiIngest, flood_signal

FIXTURE = json.loads((Path(__file__).parent / "fixtures" / "weatherapi_forecast.json").read_text())


@pytest.fixture(autouse=True)
def key(monkeypatch):
    monkeypatch.setattr(settings, "WEATHERAPI_KEY", "fixture-key")
    monkeypatch.setattr(settings, "WEATHERAPI_FORECAST_DAYS", 3)


class FakeSession:
    def __init__(self):
        self.rows = []

    async def execute(self, statement):
        compiled = statement.compile(dialect=postgresql.dialect())
        self.rows.append((statement.table.name, compiled.params))

    async def flush(self):
        pass


def test_flood_signal_bands():
    assert flood_signal(Decimal("62"), Decimal("92"), Decimal("24"))[1] == "high"
    assert flood_signal(Decimal("3"), Decimal("45"), Decimal("1"))[1] == "low"
    assert flood_signal(Decimal("25"), Decimal("70"), Decimal("5")) == (Decimal("56.00"), "medium")


async def test_fetch_sends_documented_params():
    seen = []

    def handler(request):
        seen.append(request)
        return httpx.Response(200, json=FIXTURE)

    ingest = WeatherApiIngest(transport=httpx.MockTransport(handler))
    async with ingest.client() as client:
        payload = await ingest.fetch_forecast(client, 0.7085, 30.0634)
    assert payload["location"]["name"] == "Bundibugyo"
    params = seen[0].url.params
    assert seen[0].url.path == "/v1/forecast.json"
    assert params["q"] == "0.7085,30.0634" and params["days"] == "3" and params["alerts"] == "yes"


async def test_invalid_key_error_hides_key():
    def handler(request):
        return httpx.Response(401, json={"error": {"code": 2006, "message": "API key provided is invalid"}})

    ingest = WeatherApiIngest(transport=httpx.MockTransport(handler))
    async with ingest.client() as client:
        with pytest.raises(WeatherApiError) as info:
            await ingest.fetch_forecast(client, 0.7, 30.0)
    assert "2006" in str(info.value) and "fixture-key" not in str(info.value)


async def test_store_maps_fields():
    session = FakeSession()
    district = SimpleNamespace(id=uuid.uuid4())
    source = SimpleNamespace(id=uuid.uuid4())
    stored = await WeatherApiIngest().store(session, source, district, FIXTURE)
    assert stored == 2
    snapshot = [p for t, p in session.rows if t == "weather_snapshots"][0]
    assert snapshot["condition"] == "Light rain shower" and snapshot["source"] == "weatherapi"
    days = [p for t, p in session.rows if t == "district_forecasts"]
    first, second = days
    assert first["precipitation_mm"] == Decimal("62.4")
    assert first["severity"] == "high" and first["condition"] == "Heavy rain"
    assert first["forecast_data"]["peak_hour_precip_mm"] == 24.0
    assert first["forecast_data"]["alerts"][0]["event"] == "Heavy rain"
    # Long provider texts are not copied.
    assert "desc" not in first["forecast_data"]["alerts"][0]
    assert first["summary"].startswith("Weather warning in effect")
    assert second["forecast_data"]["alerts"] == [] and second["severity"] == "low"


async def test_run_skips_without_key(monkeypatch):
    monkeypatch.setattr(settings, "WEATHERAPI_KEY", "")
    assert (await WeatherApiIngest().run())["skipped"] == 1
