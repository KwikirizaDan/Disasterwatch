"""Phone codes and email sign-in links (SuperTokens ``passwordless`` recipe).

Phones get a one-time code by SMS (EgoSMS). Email addresses get a sign-in
link plus the same code (Resend), so the link can be opened on another device
or the code typed in.

Abuse controls from docs/AUTH.md section 3, layered on top of the recipe:

- only allowed country calling codes (``OTP_ALLOWED_COUNTRY_CODES``)
- per-phone and per-IP hourly limits, and a global daily budget (Redis)
- 5-minute code lifetime and 5 attempts, enforced by the SuperTokens core
  (``PASSWORDLESS_CODE_LIFETIME`` / ``PASSWORDLESS_MAX_CODE_INPUT_ATTEMPTS``)

Phone numbers, email addresses, links and codes are never logged. Redis keys
use an HMAC of the phone number or email address.
"""

from __future__ import annotations

import hashlib
import hmac
from datetime import UTC, datetime
from typing import Any, Awaitable, Callable, Protocol

import phonenumbers
import structlog
from redis.asyncio import Redis
from supertokens_python.ingredients.emaildelivery.types import (
    EmailDeliveryConfig,
    EmailDeliveryInterface,
)
from supertokens_python.ingredients.smsdelivery.types import (
    SMSDeliveryConfig,
    SMSDeliveryInterface,
)
from supertokens_python.recipe import passwordless
from supertokens_python.recipe.passwordless.interfaces import APIInterface, APIOptions
from supertokens_python.recipe.passwordless.types import (
    PasswordlessLoginEmailTemplateVars,
    PasswordlessLoginSMSTemplateVars,
)
from supertokens_python.types.response import GeneralErrorResponse

from app.config import Settings, settings
from app.services.email import email_configured, send_email, sign_in_email
from app.services.sms import send_sms, sms_configured

logger = structlog.get_logger(__name__)

RATE_LIMITED_MESSAGE = "Too many code requests. Please wait and try again later."
UNAVAILABLE_MESSAGE = "Login codes are temporarily unavailable. Please try again later."


class Counter(Protocol):
    async def hit(self, key: str, ttl_seconds: int) -> int: ...


class RedisCounter:
    """Fixed-window counter: INCR, and set the expiry on the first hit."""

    def __init__(self, url: str) -> None:
        self._url = url
        self._redis: Redis | None = None

    async def hit(self, key: str, ttl_seconds: int) -> int:
        if self._redis is None:
            self._redis = Redis.from_url(self._url)
        pipe = self._redis.pipeline()
        pipe.incr(key)
        pipe.expire(key, ttl_seconds, nx=True)
        count, _ = await pipe.execute()
        return int(count)


def phone_key(phone: str, config: Settings = settings) -> str:
    return hmac.new(
        config.APP_SECRET_KEY.encode(), f"otp:{phone}".encode(), hashlib.sha256
    ).hexdigest()[:32]


def allowed_country_codes(config: Settings = settings) -> set[int]:
    codes = set()
    for raw in config.OTP_ALLOWED_COUNTRY_CODES.split(","):
        raw = raw.strip().lstrip("+")
        if raw.isdigit():
            codes.add(int(raw))
    return codes


def make_phone_validator(config: Settings = settings):
    async def validate(phone_number: str, _tenant_id: str) -> str | None:
        try:
            parsed = phonenumbers.parse(phone_number, None)
        except phonenumbers.NumberParseException:
            return "Enter the number in international format, for example +256 7XX XXX XXX"
        if not phonenumbers.is_valid_number(parsed):
            return "Enter a valid mobile number"
        allowed = allowed_country_codes(config)
        if allowed and parsed.country_code not in allowed:
            return "Phone login is not available for this country yet"
        number_type = phonenumbers.number_type(parsed)
        if number_type not in (
            phonenumbers.PhoneNumberType.MOBILE,
            phonenumbers.PhoneNumberType.FIXED_LINE_OR_MOBILE,
        ):
            return "Enter a mobile number"
        return None

    return validate


async def check_otp_limits(
    counter: Counter,
    *,
    phone: str | None,
    ip: str | None,
    config: Settings = settings,
) -> str | None:
    """Count one code request. Return an error message when over a limit."""
    day = datetime.now(UTC).strftime("%Y%m%d")
    try:
        if await counter.hit(f"otp:daily:{day}", 86_400) > config.OTP_DAILY_LIMIT:
            logger.warning("otp_daily_budget_exceeded")
            return UNAVAILABLE_MESSAGE
        if ip and await counter.hit(f"otp:ip:{ip}", 3600) > config.OTP_PER_IP_PER_HOUR:
            return RATE_LIMITED_MESSAGE
        if phone and (
            await counter.hit(f"otp:phone:{phone_key(phone, config)}", 3600)
            > config.OTP_PER_PHONE_PER_HOUR
        ):
            return RATE_LIMITED_MESSAGE
    except Exception:  # Fail closed: no limits means no codes.
        logger.exception("otp_rate_limit_unavailable")
        return UNAVAILABLE_MESSAGE
    return None


SIGN_UP_CLOSED_MESSAGE = (
    "Email sign-in links are for existing accounts. Ask an administrator for access."
)


async def email_has_account(tenant_id: str, email: str, user_context: dict[str, Any]) -> bool:
    from supertokens_python.asyncio import list_users_by_account_info
    from supertokens_python.types.base import AccountInfoInput

    users = await list_users_by_account_info(
        tenant_id, AccountInfoInput(email=email.strip().lower()), user_context=user_context
    )
    return bool(users)


def _client_ip(api_options: APIOptions) -> str | None:
    request = getattr(api_options.request, "request", None)
    client = getattr(request, "client", None)
    return getattr(client, "host", None)


def make_api_override(counter: Counter, config: Settings = settings):
    def override(original: APIInterface) -> APIInterface:
        original_create = original.create_code_post
        original_resend = original.resend_code_post

        async def create_code_post(
            email, phone_number, session, should_try_linking_with_session_user,
            tenant_id, api_options, user_context,
        ):
            contact = phone_number or (email.strip().lower() if email else None)
            error = await check_otp_limits(
                counter, phone=contact, ip=_client_ip(api_options), config=config
            )
            if error:
                return GeneralErrorResponse(error)
            if email and not config.SUPERTOKENS_ALLOW_SIGN_UP and not await email_has_account(
                tenant_id, email, user_context
            ):
                return GeneralErrorResponse(SIGN_UP_CLOSED_MESSAGE)
            return await original_create(
                email, phone_number, session, should_try_linking_with_session_user,
                tenant_id, api_options, user_context,
            )

        async def resend_code_post(
            device_id, pre_auth_session_id, session, should_try_linking_with_session_user,
            tenant_id, api_options, user_context,
        ):
            # The phone is not in the request; limit resends by IP and budget.
            error = await check_otp_limits(
                counter, phone=None, ip=_client_ip(api_options), config=config
            )
            if error:
                return GeneralErrorResponse(error)
            return await original_resend(
                device_id, pre_auth_session_id, session, should_try_linking_with_session_user,
                tenant_id, api_options, user_context,
            )

        original.create_code_post = create_code_post
        original.resend_code_post = resend_code_post
        return original

    return override


def format_code_message(code: str, lifetime_ms: int, config: Settings = settings) -> str:
    minutes = max(1, lifetime_ms // 60_000)
    return (
        f"{config.SUPERTOKENS_APP_NAME}: your login code is {code}. "
        f"It expires in {minutes} minutes. Never share this code."
    )


class EgoSmsCodeDelivery(SMSDeliveryInterface[PasswordlessLoginSMSTemplateVars]):
    def __init__(
        self,
        config: Settings = settings,
        sender: Callable[[str, str], Awaitable[Any]] = send_sms,
    ) -> None:
        self._config = config
        self._sender = sender

    async def send_sms(
        self, template_vars: PasswordlessLoginSMSTemplateVars, user_context: dict[str, Any]
    ) -> None:
        if not template_vars.user_input_code:
            return
        if self._sender is send_sms and not sms_configured():
            if self._config.is_production:
                raise RuntimeError("SMS provider is not configured")
            # Development without EgoSMS: use SUPERTOKENS_DEV_FIXED_OTP to sign in.
            logger.info("otp_sms_skipped_no_provider")
            return
        message = format_code_message(
            template_vars.user_input_code, template_vars.code_life_time, self._config
        )
        await self._sender(template_vars.phone_number, message)


class ResendLinkDelivery(EmailDeliveryInterface[PasswordlessLoginEmailTemplateVars]):
    def __init__(
        self,
        config: Settings = settings,
        sender: Callable[..., Awaitable[Any]] = send_email,
    ) -> None:
        self._config = config
        self._sender = sender

    async def send_email(
        self, template_vars: PasswordlessLoginEmailTemplateVars, user_context: dict[str, Any]
    ) -> None:
        if self._sender is send_email and not email_configured():
            if self._config.is_production:
                raise RuntimeError("Email provider is not configured")
            # Development without Resend: use SUPERTOKENS_DEV_FIXED_OTP as the code.
            logger.info("sign_in_email_skipped_no_provider")
            return
        minutes = max(1, template_vars.code_life_time // 60_000)
        subject, html, text = sign_in_email(
            template_vars.url_with_link_code, template_vars.user_input_code, minutes
        )
        await self._sender(
            template_vars.email,
            subject,
            html,
            text,
            # One email per code: a retried send must not deliver twice.
            idempotency_key=f"sign-in/{template_vars.pre_auth_session_id}/{template_vars.user_input_code}",
        )


def contact_config(config: Settings = settings):
    phone = config.SUPERTOKENS_PHONE_LOGIN_ENABLED
    email = config.SUPERTOKENS_EMAIL_LINK_LOGIN_ENABLED
    if phone and email:
        return passwordless.ContactEmailOrPhoneConfig(
            validate_phone_number=make_phone_validator(config),
        )
    if email:
        return passwordless.ContactEmailOnlyConfig()
    return passwordless.ContactPhoneOnlyConfig(validate_phone_number=make_phone_validator(config))


def passwordless_recipe(config: Settings = settings, counter: Counter | None = None):
    counter = counter or RedisCounter(config.REDIS_URL)

    fixed_code = config.SUPERTOKENS_DEV_FIXED_OTP

    async def dev_fixed_code(_tenant_id: str, _user_context: dict[str, Any]) -> str:
        return fixed_code

    email = config.SUPERTOKENS_EMAIL_LINK_LOGIN_ENABLED
    return passwordless.init(
        # SMS carries only the code; email carries the link and the code.
        flow_type="USER_INPUT_CODE_AND_MAGIC_LINK" if email else "USER_INPUT_CODE",
        contact_config=contact_config(config),
        sms_delivery=SMSDeliveryConfig(service=EgoSmsCodeDelivery(config)),
        email_delivery=EmailDeliveryConfig(service=ResendLinkDelivery(config)) if email else None,
        get_custom_user_input_code=dev_fixed_code if fixed_code else None,
        override=passwordless.InputOverrideConfig(apis=make_api_override(counter, config)),
    )
