"""Social sign-in configuration and the closed sign-up gate (no core required)."""

from types import SimpleNamespace

import pytest

import app.auth.supertokens as st
from app.auth.supertokens import (
    SIGN_UP_CLOSED,
    _override_third_party_functions,
    social_provider_inputs,
)
from app.config import Settings
from supertokens_python.recipe.thirdparty.interfaces import SignInUpNotAllowed

SECRET = "test-app-secret-that-is-long-enough-for-validation-0001"


def make_settings(**overrides) -> Settings:
    return Settings(_env_file=None, APP_ENV="test", APP_SECRET_KEY=SECRET, **overrides)


def test_no_providers_without_credentials():
    config = make_settings()
    assert config.social_providers == []
    assert social_provider_inputs(config) == []


def test_provider_needs_both_id_and_secret():
    config = make_settings(
        SUPERTOKENS_GOOGLE_CLIENT_ID="google-id",
        SUPERTOKENS_GITHUB_CLIENT_ID="github-id",
        SUPERTOKENS_GITHUB_CLIENT_SECRET="github-secret",
        SUPERTOKENS_MICROSOFT_CLIENT_ID="ms-id",
        SUPERTOKENS_MICROSOFT_CLIENT_SECRET="ms-secret",
    )
    assert config.social_providers == ["active-directory", "github"]
    inputs = social_provider_inputs(config)
    assert [p.config.third_party_id for p in inputs] == ["active-directory", "github"]
    microsoft = inputs[0].config.clients[0]
    assert microsoft.additional_config == {"directoryId": "common"}


ARGS = dict(
    third_party_id="google",
    third_party_user_id="g-1",
    email="person@example.org",
    is_verified=True,
    oauth_tokens={},
    raw_user_info_from_provider=None,
    session=None,
    should_try_linking_with_session_user=None,
    tenant_id="public",
    user_context={},
)


def _recipe():
    calls = []

    async def original(**kwargs):
        calls.append(kwargs)
        return "OK"

    async def positional(*args):
        return await original(**dict(zip(ARGS, args)))

    return SimpleNamespace(sign_in_up=positional), calls


@pytest.mark.parametrize("existing, allowed", [([], False), (["user"], True)])
async def test_closed_sign_up_only_admits_existing_identities(monkeypatch, existing, allowed):
    async def fake_lookup(tenant_id, account_info, user_context=None):
        assert account_info.third_party.id == "google"
        assert account_info.third_party.user_id == "g-1"
        return existing

    monkeypatch.setattr(st, "list_users_by_account_info", fake_lookup)
    recipe, calls = _recipe()
    _override_third_party_functions(make_settings(SUPERTOKENS_ALLOW_SIGN_UP=False))(recipe)
    result = await recipe.sign_in_up(*ARGS.values())
    if allowed:
        assert result == "OK" and len(calls) == 1
    else:
        assert isinstance(result, SignInUpNotAllowed)
        assert result.reason == SIGN_UP_CLOSED
        assert calls == []


async def test_open_sign_up_skips_lookup(monkeypatch):
    async def fail(*args, **kwargs):
        raise AssertionError("lookup should not run when sign-up is open")

    monkeypatch.setattr(st, "list_users_by_account_info", fail)
    recipe, calls = _recipe()
    _override_third_party_functions(make_settings())(recipe)
    assert await recipe.sign_in_up(*ARGS.values()) == "OK"
    assert len(calls) == 1
