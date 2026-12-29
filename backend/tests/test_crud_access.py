"""Role checks on the create/update/delete routes, with no database or auth core.

The session dependency is replaced by a fixed profile, so these tests prove the
API refuses the wrong roles before it touches data.
"""

import uuid

import pytest
from httpx import ASGITransport, AsyncClient

from app.dependencies import get_current_user, get_db
from app.main import create_app
from app.models.user_profile import UserProfile


def _client(role: str | None):
    app = create_app()

    async def no_db():
        yield None

    app.dependency_overrides[get_db] = no_db
    if role is not None:
        user = UserProfile(id=uuid.uuid4(), email="person@example.org", role=role, is_active=True)
        app.dependency_overrides[get_current_user] = lambda: user
    return AsyncClient(transport=ASGITransport(app=app), base_url="http://test")


ID = str(uuid.uuid4())
EVENT = {"category_id": ID, "title": "River burst its banks", "event_date": "2026-12-20"}

STAFF_ROUTES = [
    ("post", "/v1/events", EVENT),
    ("patch", f"/v1/events/{ID}", {"title": "New title"}),
    ("get", "/v1/staff/events", None),
    ("get", f"/v1/field-reports/{ID}", None),
    ("patch", f"/v1/field-reports/{ID}", {"title": "Corrected title"}),
    ("post", f"/v1/events/{ID}/assignments", {"assignee_id": ID}),
    ("delete", f"/v1/assignments/{ID}", None),
]
ADMIN_ROUTES = [
    ("delete", f"/v1/events/{ID}", None),
    ("post", "/v1/categories", {"name": "Hailstorm"}),
    ("patch", f"/v1/categories/{ID}", {"name": "Hail"}),
    ("delete", f"/v1/categories/{ID}", None),
    ("post", "/v1/districts", {"name": "Kasese"}),
    ("patch", f"/v1/districts/{ID}", {"population": 10}),
    ("delete", f"/v1/districts/{ID}", None),
    ("delete", f"/v1/field-reports/{ID}", None),
    ("get", "/v1/admin/users", None),
    ("patch", f"/v1/admin/users/{ID}", {"role": "admin"}),
    ("delete", f"/v1/admin/users/{ID}", None),
]


async def _call(client, method, path, body):
    kwargs = {"json": body} if body is not None else {}
    return await getattr(client, method)(path, **kwargs)


@pytest.mark.parametrize(("method", "path", "body"), STAFF_ROUTES + ADMIN_ROUTES)
async def test_signed_out_requests_are_refused(method, path, body):
    async with _client(None) as client:
        response = await _call(client, method, path, body)
    assert response.status_code == 401


@pytest.mark.parametrize("role", ["viewer", "subscriber", "reporter", "responder"])
@pytest.mark.parametrize(("method", "path", "body"), STAFF_ROUTES + ADMIN_ROUTES)
async def test_non_staff_roles_are_refused(role, method, path, body):
    async with _client(role) as client:
        response = await _call(client, method, path, body)
    assert response.status_code == 403


@pytest.mark.parametrize(("method", "path", "body"), ADMIN_ROUTES)
async def test_moderators_cannot_use_admin_routes(method, path, body):
    async with _client("moderator") as client:
        response = await _call(client, method, path, body)
    assert response.status_code == 403


@pytest.mark.parametrize(
    "body",
    [
        {**EVENT, "severity": 5},
        {**EVENT, "latitude": 0.3},
        {**EVENT, "verification_count": 99},
        {**EVENT, "status": "deleted"},
        {**EVENT, "event_start": "2026-12-20T10:00:00Z", "event_end": "2026-12-19T10:00:00Z"},
        {"title": "No category or date"},
    ],
)
async def test_invalid_event_bodies_are_rejected(body):
    async with _client("admin") as client:
        response = await client.post("/v1/events", json=body)
    assert response.status_code == 422


async def test_people_cannot_change_their_own_role():
    async with _client("viewer") as client:
        response = await client.patch("/v1/auth/me", json={"role": "admin"})
    assert response.status_code in {401, 422}
