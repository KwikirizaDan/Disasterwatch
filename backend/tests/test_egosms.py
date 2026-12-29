"""EgoSMS client against recorded responses (no live calls)."""

import json

import httpx
import pytest

from app.config import settings
from app.services import sms
from app.services.sms import SmsSendError, egosms_number, send_sms, sms_balance


@pytest.fixture(autouse=True)
def credentials(monkeypatch):
    monkeypatch.setattr(settings, "EGOSMS_USERNAME", "fixture-user")
    monkeypatch.setattr(settings, "EGOSMS_PASSWORD", "fixture-key")
    monkeypatch.setattr(settings, "EGOSMS_SENDER_ID", "DISASTERMAP")


def transport(reply: dict, seen: list):
    def handler(request: httpx.Request) -> httpx.Response:
        seen.append(request)
        return httpx.Response(200, json=reply)

    return httpx.MockTransport(handler)


@pytest.mark.parametrize(
    "raw, expected",
    [("+256700111222", "256700111222"), ("0700111222", "256700111222"), ("00256700111222", "256700111222")],
)
def test_number_format(raw, expected):
    assert egosms_number(raw) == expected


async def test_send_builds_documented_body():
    seen = []
    reply = {"Status": "OK", "Cost": 35, "MsgFollowUpUniqueCode": "abc123"}
    code = await send_sms("+256700111222", "Flood warning", transport=transport(reply, seen))
    assert code == "abc123"
    request = seen[0]
    assert request.url.path == "/api/v1/json/"
    body = json.loads(request.content)
    assert body["method"] == "SendSms"
    assert body["userdata"] == {"username": "fixture-user", "password": "fixture-key"}
    assert body["msgdata"] == [
        {"number": "256700111222", "message": "Flood warning", "senderid": "DISASTERMAP", "priority": 0}
    ]


async def test_failed_status_raises_without_leaking_recipient():
    seen = []
    reply = {"Status": "Failed", "Message": "Wrong Username or Password."}
    with pytest.raises(SmsSendError) as info:
        await send_sms("+256700111222", "secret 123456", transport=transport(reply, seen))
    assert "Wrong Username" in str(info.value)
    assert "256700111222" not in str(info.value) and "123456" not in str(info.value)


async def test_balance():
    seen = []
    value = await sms_balance(transport=transport({"Status": "OK", "Balance": 2700}, seen))
    assert value == 2700
    assert json.loads(seen[0].content) == {
        "method": "Balance",
        "userdata": {"username": "fixture-user", "password": "fixture-key"},
    }


async def test_not_configured(monkeypatch):
    monkeypatch.setattr(settings, "EGOSMS_PASSWORD", "")
    with pytest.raises(sms.SmsNotConfiguredError):
        await send_sms("+256700111222", "x")
