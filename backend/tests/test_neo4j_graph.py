"""Graph sync rules (no Neo4j server needed)."""

import uuid
from datetime import date
from types import SimpleNamespace

from app.config import settings
from app.services import neo4j as graph


def make_event(**overrides):
    values = dict(
        id=uuid.uuid4(), title="Flooding from Kirumya stream", severity=3, status="active",
        event_date=date(2026, 12, 29), is_active=True, district_id=uuid.uuid4(),
        district=SimpleNamespace(name="Bundibugyo", region="Western"), category_id=uuid.uuid4(),
        category=SimpleNamespace(name="Flood", slug="flood"),
        description="Residents report water in homes", phone="+256700111222",
    )
    values.update(overrides)
    return SimpleNamespace(**values)


def test_graph_row_copies_only_safe_fields():
    row = graph.graph_row(make_event())
    assert set(row) == {
        "id", "title", "severity", "status", "event_date", "active", "district_id",
        "district_name", "region", "category_id", "category_name", "category_slug",
    }
    assert "Residents" not in str(row) and "256700" not in str(row)


def test_hidden_events_are_not_active():
    assert graph.graph_row(make_event(status="false_alarm"))["active"] is False
    assert graph.graph_row(make_event(is_active=False))["active"] is False


async def test_disabled_graph_is_a_no_op(monkeypatch):
    monkeypatch.setattr(settings, "NEO4J_URI", "")
    assert graph.graph_enabled() is False
    assert await graph.related_events(uuid.uuid4()) is None
    assert await graph.sync_events([uuid.uuid4()]) == 0
    graph.sync_after_commit(SimpleNamespace(), uuid.uuid4())  # must not touch the session
