"""External data ingestion services."""

from app.services.ingest.base import BaseIngestService, IngestRecord
from app.services.ingest.fao_giews import FAOGIEWSIngest
from app.services.ingest.open_meteo import OpenMeteoIngest
from app.services.ingest.reliefweb import ReliefWebIngest
from app.services.ingest.who_alerts import WHOAlertsIngest

__all__ = [
    "BaseIngestService",
    "FAOGIEWSIngest",
    "IngestRecord",
    "OpenMeteoIngest",
    "ReliefWebIngest",
    "WHOAlertsIngest",
]
