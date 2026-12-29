"""Business-rule unit tests."""

from datetime import date
from decimal import Decimal

from app.services.flutterwave import FlutterwaveService
from app.services.risk_score import risk_level


def test_billing_period_end_clips_month_end():
    assert FlutterwaveService._period_end(date(2026, 1, 31), "monthly") == date(2026, 2, 28)
    assert FlutterwaveService._period_end(date(2026, 12, 15), "yearly") == date(2027, 12, 15)


def test_risk_levels():
    assert risk_level(Decimal("0")) == "low"
    assert risk_level(Decimal("25")) == "moderate"
    assert risk_level(Decimal("45")) == "elevated"
    assert risk_level(Decimal("65")) == "high"
    assert risk_level(Decimal("85")) == "critical"


def test_every_scheduled_ingest_service_can_be_created():
    """The scheduler builds each service at start-up; an abstract one crashes it."""
    import asyncio

    from app.services.ingest import (
        FAOGIEWSIngest,
        OpenMeteoIngest,
        ReliefWebIngest,
        WHOAlertsIngest,
    )
    from app.services.ingest.eonet import EONETIngest

    for service in (EONETIngest, FAOGIEWSIngest, OpenMeteoIngest, ReliefWebIngest, WHOAlertsIngest):
        service()
    assert asyncio.run(OpenMeteoIngest().fetch()) == []
