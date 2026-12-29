"""Resend email client, sign-in link emails and the alert email worker (no live calls)."""

import json
import uuid
from types import SimpleNamespace

import httpx
import pytest

from app.auth.otp import ResendLinkDelivery, contact_config
from app.config import Settings, settings
from app.services import email as email_service
from app.services.email import EmailSendError, alert_email, send_email, sign_in_email
from app.workers import email_worker

SECRET = "test-app-secret-that-is-long-enough-for-validation-0001"


@pytest.fixture(autouse=True)
def resend(monkeypatch):
    monkeypatch.setattr(settings, "RESEND_API_KEY", "re_fixture")
    monkeypatch.setattr(settings, "EMAIL_FROM", "Action For Disaster <alerts@example.org>")


def transport(status, reply, seen):
    def handler(request):
        seen.append(request)
        return httpx.Response(status, json=reply)

    return httpx.MockTransport(handler)


async def test_send_uses_documented_request():
    seen = []
    email_id = await send_email(
        "person@example.org", "Subject", "<p>Hi</p>", "Hi", idempotency_key="k1",
        transport=transport(200, {"id": "email-1"}, seen),
    )
    assert email_id == "email-1"
    request = seen[0]
    assert request.url.path == "/emails"
    assert request.headers["authorization"] == "Bearer re_fixture"
    assert request.headers["idempotency-key"] == "k1"
    body = json.loads(request.content)
    assert body["to"] == ["person@example.org"] and body["from"].endswith("<alerts@example.org>")
    assert body["html"] == "<p>Hi</p>" and body["text"] == "Hi"


async def test_refusal_hides_recipient():
    seen = []
    with pytest.raises(EmailSendError) as info:
        await send_email("person@example.org", "S", "h", "t",
                         transport=transport(422, {"name": "validation_error", "message": "Invalid `from` field."}, seen))
    assert "Invalid `from`" in str(info.value) and "person@example.org" not in str(info.value)


def test_sign_in_email_escapes_and_includes_link_and_code():
    subject, html, text = sign_in_email('http://localhost:3001/auth/verify?a=1&b="x"#code', "123456", 5)
    assert "sign-in link" in subject
    assert "&amp;b=&quot;x&quot;" in html and "123456" in html
    assert "expires in 5 minutes" in html and "123456" in text


def test_alert_email_escapes_text():
    _, html, text = alert_email("Flood <b>now</b>", "Water <script>x</script>", "http://x/events/1")
    assert "<script>" not in html and "&lt;script&gt;" in html
    assert "http://x/events/1" in text


async def test_link_delivery_sends_one_email_per_code():
    sent = []

    async def sender(to, subject, html, text, idempotency_key=None):
        sent.append((to, idempotency_key, html))

    delivery = ResendLinkDelivery(Settings(_env_file=None, APP_ENV="test", APP_SECRET_KEY=SECRET), sender=sender)
    template = SimpleNamespace(
        email="person@example.org", code_life_time=300_000, pre_auth_session_id="pre-1",
        user_input_code="654321", url_with_link_code="http://localhost:3001/auth/verify?preAuthSessionId=pre-1#lc",
    )
    await delivery.send_email(template, {})
    to, key, html = sent[0]
    assert to == "person@example.org" and key == "sign-in/pre-1/654321"
    assert "auth/verify?preAuthSessionId=pre-1#lc" in html


def test_contact_config_follows_settings():
    make = lambda **kw: Settings(_env_file=None, APP_ENV="test", APP_SECRET_KEY=SECRET, **kw)
    assert contact_config(make()).contact_method == "EMAIL_OR_PHONE"
    assert contact_config(make(SUPERTOKENS_PHONE_LOGIN_ENABLED=False)).contact_method == "EMAIL"
    assert contact_config(make(SUPERTOKENS_EMAIL_LINK_LOGIN_ENABLED=False)).contact_method == "PHONE"


def test_production_needs_resend_for_email_links():
    with pytest.raises(ValueError, match="RESEND_API_KEY"):
        Settings(
            _env_file=None, APP_ENV="production", APP_SECRET_KEY="x" * 48,
            SUPERTOKENS_API_KEY="k", SUPERTOKENS_API_DOMAIN="https://api.example.org",
            SUPERTOKENS_WEBSITE_DOMAIN="https://example.org",
        )


async def test_alert_worker_builds_email(monkeypatch):
    captured = {}

    async def fake_send(to, subject, html, text, idempotency_key=None):
        captured.update(to=to, subject=subject, text=text, key=idempotency_key)
        return "email-9"

    monkeypatch.setattr(email_worker, "send_email", fake_send)
    event_id = uuid.uuid4()
    item = SimpleNamespace(
        id=uuid.uuid4(), attempts=1, recipient="sub@example.org", event_id=event_id,
        payload={"kind": "event_alert", "title": "Flooding at Kirumya", "event_id": str(event_id)},
    )
    assert await email_worker._send_email(item, "Flood warning for Bundibugyo.") == "email-9"
    assert captured["subject"] == "Alert: Flooding at Kirumya"
    assert f"/events/{event_id}" in captured["text"]
    assert captured["key"] == f"alert/{item.id}/1"
