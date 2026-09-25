"""Security helper tests."""

import uuid

import pytest

from app.utils.idempotency import validate_idempotency_key
from app.utils.security import (
    create_access_token,
    create_api_key,
    decode_jwt,
    hash_api_key,
    mask_destination,
    normalize_ug_phone,
    verify_api_key_hash,
)


def test_ugandan_phone_normalization():
    assert normalize_ug_phone("0772123456") == "+256772123456"
    assert normalize_ug_phone("+256772123456") == "+256772123456"
    assert normalize_ug_phone("256772123456") == "+256772123456"


def test_invalid_phone_is_rejected():
    with pytest.raises(ValueError):
        normalize_ug_phone("12345")


def test_jwt_round_trip():
    subject = uuid.uuid4()
    payload = decode_jwt(create_access_token(subject))
    assert payload is not None
    assert payload["sub"] == str(subject)


def test_api_key_hash_round_trip():
    raw_key, key_id, prefix, encoded = create_api_key("Tests", mode="test")
    assert raw_key.startswith(f"dm_test_{key_id}_")
    assert prefix == f"dm_test_{key_id[:8]}"
    assert verify_api_key_hash(raw_key, encoded)
    assert not verify_api_key_hash(raw_key + "tampered", encoded)
    assert raw_key not in hash_api_key(raw_key)


def test_destination_masking():
    assert mask_destination("+256772123456") == "+25*****456"


def test_idempotency_key_validation():
    assert validate_idempotency_key("request-1234") == "request-1234"
    with pytest.raises(ValueError):
        validate_idempotency_key("short")
