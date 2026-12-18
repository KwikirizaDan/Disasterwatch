"""SQLAlchemy mapper configuration smoke test."""

from sqlalchemy.orm import configure_mappers

import app.models  # noqa: F401


def test_all_mappers_configure():
    configure_mappers()
    assert set(app.models.__all__) >= {
        "DisasterEvent",
        "District",
        "Subscription",
        "Payment",
        "NotificationQueue",
        "APIKey",
    }
