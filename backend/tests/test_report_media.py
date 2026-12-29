"""Report photo upload: cleaning, limits, and only our own photos on a report."""

from io import BytesIO

from fastapi.testclient import TestClient
from PIL import Image
import pytest

from app.config import settings
from app.main import create_app
from app.routers import field_reports
from app.services.media import MediaError, clean_photo
from app.services.storage import LocalMediaStorage, get_media_storage


def _jpeg_with_gps() -> bytes:
    image = Image.new("RGB", (3000, 1000), "red")
    exif = Image.Exif()
    exif[0x8825] = {2: (0.0, 18.0, 0.0)}  # GPSInfo: latitude
    exif[0x0110] = "Test phone"  # Model
    out = BytesIO()
    image.save(out, format="JPEG", exif=exif)
    return out.getvalue()


def test_clean_photo_strips_metadata_and_shrinks():
    cleaned = clean_photo(_jpeg_with_gps(), 2048)
    with Image.open(BytesIO(cleaned)) as image:
        assert image.format == "JPEG"
        assert max(image.size) == 2048
        assert not image.getexif()


def test_clean_photo_refuses_other_files():
    with pytest.raises(MediaError):
        clean_photo(b"<svg xmlns='http://www.w3.org/2000/svg'/>", 2048)
    gif = BytesIO()
    Image.new("RGB", (10, 10)).save(gif, format="GIF")
    with pytest.raises(MediaError):
        clean_photo(gif.getvalue(), 2048)


def test_storage_refuses_foreign_and_traversal_urls(tmp_path):
    storage = LocalMediaStorage(tmp_path, "/media")
    assert not storage.owns("https://example.org/a.jpg")
    assert not storage.owns("/media/../config.py")
    assert not storage.owns("/media/reports/" + "a" * 32 + ".jpg")  # well formed, but missing


class _Counter:
    def __init__(self):
        self.count = 0

    async def hit(self, key, ttl):
        self.count += 1
        return self.count


@pytest.fixture
def client(tmp_path):
    app = create_app()
    storage = LocalMediaStorage(tmp_path, "/media")
    counter = _Counter()
    app.dependency_overrides[get_media_storage] = lambda: storage
    app.dependency_overrides[field_reports.get_upload_counter] = lambda: counter
    with TestClient(app) as c:
        c.storage, c.counter = storage, counter
        yield c


def test_upload_returns_owned_url(client):
    res = client.post("/v1/field-reports/media", files={"file": ("p.jpg", _jpeg_with_gps(), "image/jpeg")})
    assert res.status_code == 201
    assert client.storage.owns(res.json()["url"])


def test_upload_refuses_non_image(client):
    res = client.post("/v1/field-reports/media", files={"file": ("x.jpg", b"not an image", "image/jpeg")})
    assert res.status_code == 422


def test_upload_size_and_rate_limits(client, monkeypatch):
    monkeypatch.setattr(settings, "MEDIA_MAX_BYTES", 1024)
    res = client.post("/v1/field-reports/media", files={"file": ("p.jpg", _jpeg_with_gps(), "image/jpeg")})
    assert res.status_code == 413
    client.counter.count = settings.MEDIA_UPLOADS_PER_HOUR
    res = client.post("/v1/field-reports/media", files={"file": ("p.jpg", b"x", "image/jpeg")})
    assert res.status_code == 429


def test_report_refuses_photos_from_elsewhere(client):
    body = {
        "district_id": "00000000-0000-0000-0000-000000000001",
        "title": "Flood near the market",
        "description": "Water is over the road by the market.",
        "is_anonymous": True,
        "media_urls": ["https://example.org/x.jpg"],
    }
    res = client.post("/v1/field-reports", json=body)
    assert res.status_code == 422
    assert "photo could not be found" in res.text


def test_report_body_is_not_nested(client):
    """Dependencies must not turn the report into a nested body (``{"payload": ...}``)."""
    schema = client.get("/openapi.json").json()
    ref = schema["paths"]["/v1/field-reports"]["post"]["requestBody"]["content"]["application/json"]["schema"]
    assert ref["$ref"].endswith("/FieldReportCreate")
