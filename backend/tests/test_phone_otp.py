"""Phone one-time-code login rules (no SuperTokens core, Redis or SMS provider)."""

from types import SimpleNamespace

import pytest
from pydantic import ValidationError
from supertokens_python.recipe.passwordless.types import PasswordlessLoginSMSTemplateVars
from supertokens_python.types import LoginMethod, User

from app.auth.otp import (
    RATE_LIMITED_MESSAGE,
    UNAVAILABLE_MESSAGE,
    EgoSmsCodeDelivery,
    check_otp_limits,
    format_code_message,
    make_api_override,
    make_phone_validator,
    phone_key,
)
from app.auth.supertokens import SessionIdentity, get_or_create_profile, user_details
from app.config import Settings

SECRET = "test-app-secret-that-is-long-enough-for-validation-0001"
UG_MOBILE = "+256772123456"
KE_MOBILE = "+254712345678"


def make_settings(**overrides) -> Settings:
    return Settings(_env_file=None, APP_ENV="test", APP_SECRET_KEY=SECRET, **overrides)


class MemoryCounter:
    def __init__(self) -> None:
        self.counts: dict[str, int] = {}

    async def hit(self, key: str, ttl_seconds: int) -> int:
        self.counts[key] = self.counts.get(key, 0) + 1
        return self.counts[key]


class BrokenCounter:
    async def hit(self, key: str, ttl_seconds: int) -> int:
        raise ConnectionError("redis down")


@pytest.mark.parametrize(
    "phone, allowed, ok",
    [
        (UG_MOBILE, "+256", True),
        (KE_MOBILE, "+256", False),
        (KE_MOBILE, "+256,+254", True),
        (KE_MOBILE, "", True),  # empty list allows every country
        ("0772123456", "+256", False),  # must be international format
        ("+2567", "+256", False),
    ],
)
async def test_phone_validator(phone: str, allowed: str, ok: bool):
    validate = make_phone_validator(make_settings(OTP_ALLOWED_COUNTRY_CODES=allowed))
    assert (await validate(phone, "public") is None) is ok


async def test_per_phone_limit():
    config = make_settings(OTP_PER_PHONE_PER_HOUR=3)
    counter = MemoryCounter()
    results = [await check_otp_limits(counter, phone=UG_MOBILE, ip=None, config=config) for _ in range(4)]
    assert results == [None, None, None, RATE_LIMITED_MESSAGE]


async def test_per_ip_limit():
    config = make_settings(OTP_PER_IP_PER_HOUR=2)
    counter = MemoryCounter()
    results = [await check_otp_limits(counter, phone=None, ip="203.0.113.9", config=config) for _ in range(3)]
    assert results[-1] == RATE_LIMITED_MESSAGE


async def test_daily_budget():
    config = make_settings(OTP_DAILY_LIMIT=1)
    counter = MemoryCounter()
    assert await check_otp_limits(counter, phone=UG_MOBILE, ip=None, config=config) is None
    assert await check_otp_limits(counter, phone=KE_MOBILE, ip=None, config=config) == UNAVAILABLE_MESSAGE


async def test_limits_fail_closed_without_redis():
    assert await check_otp_limits(BrokenCounter(), phone=UG_MOBILE, ip=None, config=make_settings()) == UNAVAILABLE_MESSAGE


def test_rate_limit_keys_do_not_contain_phone_numbers():
    counter = MemoryCounter()
    import asyncio

    asyncio.run(check_otp_limits(counter, phone=UG_MOBILE, ip=None, config=make_settings()))
    assert all("772123456" not in key for key in counter.counts)
    assert f"otp:phone:{phone_key(UG_MOBILE, make_settings())}" in counter.counts


async def test_create_code_is_blocked_when_limited():
    calls = []

    async def original_create(*args):
        calls.append(args)
        return "created"

    api = SimpleNamespace(create_code_post=original_create, resend_code_post=original_create)
    config = make_settings(OTP_PER_PHONE_PER_HOUR=1)
    make_api_override(MemoryCounter(), config)(api)
    options = SimpleNamespace(request=SimpleNamespace(request=SimpleNamespace(client=SimpleNamespace(host="198.51.100.1"))))

    assert await api.create_code_post(None, UG_MOBILE, None, False, "public", options, {}) == "created"
    blocked = await api.create_code_post(None, UG_MOBILE, None, False, "public", options, {})
    assert blocked.to_json() == {"status": "GENERAL_ERROR", "message": RATE_LIMITED_MESSAGE}
    assert len(calls) == 1


async def test_code_sms_is_sent_without_logging_the_code():
    sent = []

    async def sender(recipient: str, message: str):
        sent.append((recipient, message))

    delivery = EgoSmsCodeDelivery(make_settings(), sender=sender)
    template = PasswordlessLoginSMSTemplateVars(
        tenant_id="public", code_life_time=300_000, pre_auth_session_id="p",
        phone_number=UG_MOBILE, is_first_factor=True, user_input_code="123456",
    )
    await delivery.send_sms(template, {})
    assert sent == [(UG_MOBILE, format_code_message("123456", 300_000, make_settings()))]
    assert "expires in 5 minutes" in sent[0][1]


def test_fixed_dev_code_is_rejected_in_production():
    with pytest.raises(ValidationError, match="SUPERTOKENS_DEV_FIXED_OTP"):
        Settings(
            _env_file=None, APP_ENV="production", APP_SECRET_KEY="x" * 40,
            SUPERTOKENS_API_KEY="k", SUPERTOKENS_API_DOMAIN="https://api.example.org",
            SUPERTOKENS_WEBSITE_DOMAIN="https://example.org", SUPERTOKENS_DEV_FIXED_OTP="111111",
            RESEND_API_KEY="re_k", EMAIL_FROM="AFD <a@example.org>",
        )


def phone_user() -> User:
    method = LoginMethod(
        recipe_id="passwordless", recipe_user_id="st-phone-1", tenant_ids=["public"],
        email=None, phone_number=UG_MOBILE, third_party=None, webauthn=None,
        time_joined=0, verified=True,
    )
    return User(
        user_id="st-phone-1", is_primary_user=False, tenant_ids=["public"], emails=[],
        phone_numbers=[UG_MOBILE], third_party=[], webauthn=None,
        login_methods=[method], time_joined=0,
    )


async def test_phone_user_becomes_subscriber_without_storing_phone():
    details = user_details(phone_user())
    assert details.email is None and details.has_phone_login

    added = []
    db = SimpleNamespace(
        execute=lambda q: _async(SimpleNamespace(scalar_one_or_none=lambda: None)),
        scalar=lambda q: _async(None),
        add=added.append,
        flush=lambda: _async(None),
    )

    async def fetch(_user_id):
        return details

    profile = await get_or_create_profile(
        db, SessionIdentity("st-phone-1", "h"), make_settings(), fetch_user=fetch
    )
    assert profile.role == "subscriber"
    assert profile.email is None
    assert profile.phone is None  # the number stays in SuperTokens only


async def _async(value):
    return value
