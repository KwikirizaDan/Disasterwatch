"""Application factory smoke tests (no external services required)."""

from httpx import ASGITransport, AsyncClient

from app.main import create_app


def test_core_routes_are_registered():
    app = create_app()
    paths = {route.path for route in app.routes}
    assert "/v1/auth/me" in paths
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


async def test_auth_me_rejects_missing_session_token():
    transport = ASGITransport(app=create_app())
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/v1/auth/me")

    assert response.status_code == 401
    assert response.headers["www-authenticate"] == "Bearer"


def test_openapi_generation_succeeds():
    schema = create_app().openapi()
    assert schema["info"]["title"] == "DisasterMap API"
    assert schema["info"]["version"] == "1.0.0"
