from geoalchemy2.shape import from_shape
from shapely.geometry import Polygon

from app.models.disaster_event import DisasterEvent


def test_affected_area_geojson_is_none_without_area():
    assert DisasterEvent(affected_area=None).affected_area_geojson is None


def test_affected_area_geojson_returns_polygon_in_lon_lat():
    ring = [(34.30, 1.00), (34.36, 1.00), (34.36, 1.03), (34.30, 1.03), (34.30, 1.00)]
    event = DisasterEvent(affected_area=from_shape(Polygon(ring), srid=4326))

    geojson = event.affected_area_geojson

    assert geojson["type"] == "Polygon"
    assert [tuple(p) for p in geojson["coordinates"][0]] == ring
