"""PostGIS helper functions."""

from collections.abc import Mapping
from typing import Any

from geoalchemy2.shape import to_shape
from shapely.geometry import mapping
from shapely.geometry.base import BaseGeometry


def wkt_point(longitude: float, latitude: float) -> Any:
    from geoalchemy2 import WKTElement

    if not -180 <= longitude <= 180 or not -90 <= latitude <= 90:
        raise ValueError("invalid longitude/latitude")
    return WKTElement(f"POINT({longitude} {latitude})", srid=4326)


def geometry_to_geojson(value: Any) -> Mapping[str, Any] | None:
    if value is None:
        return None
    if isinstance(value, BaseGeometry):
        return mapping(value)
    try:
        return mapping(to_shape(value))
    except (AttributeError, TypeError, ValueError):
        return None
