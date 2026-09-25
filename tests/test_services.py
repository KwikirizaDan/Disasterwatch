"""Business-rule unit tests."""

from datetime import date
from decimal import Decimal

from app.services.flutterwave import FlutterwaveService
from app.services.risk_score import recalculate_district_risk


def test_billing_period_end_clips_month_end():
    assert FlutterwaveService._period_end(date(2026, 1, 31), "monthly") == date(2026, 2, 28)
    assert FlutterwaveService._period_end(date(2026, 12, 15), "yearly") == date(2027, 12, 15)


def test_risk_levels():
    assert recalculate_district_risk._level(Decimal("0")) == "low"
    assert recalculate_district_risk._level(Decimal("25")) == "moderate"
    assert recalculate_district_risk._level(Decimal("45")) == "elevated"
    assert recalculate_district_risk._level(Decimal("65")) == "high"
    assert recalculate_district_risk._level(Decimal("85")) == "critical"
