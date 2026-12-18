"""Pydantic contract tests."""

import pytest
from pydantic import ValidationError

from app.schemas.disaster_event import EventVerificationCreate
from app.schemas.field_report import FieldReportCreate
from app.schemas.subscription import SubscriptionUpsert


def test_sms_verification_requires_dispute_context():
    with pytest.raises(ValidationError):
        EventVerificationCreate(
            phone="0772123456",
            verdict="dispute",
        )


def test_subscription_channel_destination_validation():
    with pytest.raises(ValidationError):
        SubscriptionUpsert(channels=["telegram"], telegram_chat_id=None)
    value = SubscriptionUpsert(phone="0772123456", channels=["sms"])
    assert value.channels == ["sms"]


def test_field_report_coordinate_pair_validation():
    with pytest.raises(ValidationError):
        FieldReportCreate(
            district_id="4f88fda8-786b-4d59-a4dc-90f3862d0425",
            title="Flooded road",
            description="Water is covering the road near the bridge.",
            latitude=0.3,
            is_anonymous=True,
        )
