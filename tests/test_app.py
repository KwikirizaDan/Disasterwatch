"""Application factory smoke tests (no external services required)."""

from app.main import create_app


def test_core_routes_are_registered():
    app = create_app()
    paths = {route.path for route in app.routes}
    assert "/v1/events" in paths
    assert "/v1/events/{event_id}" in paths
    assert "/v1/districts/{district_id}/forecast" in paths
    assert "/v1/me/subscription" in paths
    assert "/v1/payments/initiate" in paths
    assert "/v1/field-reports" in paths
    assert "/v1/api/events" in paths
    assert "/webhooks/flutterwave" in paths
    assert "/ussd" in paths
    assert "/health/live" in paths


def test_openapi_generation_succeeds():
    schema = create_app().openapi()
    assert schema["info"]["title"] == "DisasterMap API"
    assert schema["info"]["version"] == "1.0.0"
