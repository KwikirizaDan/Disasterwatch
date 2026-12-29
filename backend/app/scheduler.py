"""APScheduler jobs for ingestion, scoring, digests, and renewals."""

import asyncio

import structlog
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from apscheduler.triggers.interval import IntervalTrigger

from app.config import settings


logger = structlog.get_logger(__name__)
scheduler = AsyncIOScheduler(timezone="UTC")


def start_scheduler() -> None:
    if scheduler.running:
        return

    from app.services.flutterwave import send_renewal_reminders
    from app.services.ingest.eonet import EONETIngest
    from app.services.ingest.fao_giews import FAOGIEWSIngest
    from app.services.ingest.open_meteo import OpenMeteoIngest
    from app.services.ingest.reliefweb import ReliefWebIngest
    from app.services.ingest.weatherapi import WeatherApiIngest
    from app.services.ingest.who_alerts import WHOAlertsIngest
    from app.services.risk_score import recalculate_district_risk
    from app.workers.digest_worker import trigger_daily_digest

    common = {
        "coalesce": True,
        "max_instances": 1,
        "misfire_grace_time": 300,
    }
    scheduler.add_job(
        OpenMeteoIngest().run,
        IntervalTrigger(minutes=settings.INGEST_OPEN_METEO_INTERVAL),
        id="ingest_open_meteo",
        replace_existing=True,
        **common,
    )
    if WeatherApiIngest.enabled():
        scheduler.add_job(
            WeatherApiIngest().run,
            IntervalTrigger(minutes=settings.INGEST_WEATHERAPI_INTERVAL),
            id="ingest_weatherapi",
            replace_existing=True,
            **common,
        )
    scheduler.add_job(
        ReliefWebIngest().run,
        IntervalTrigger(minutes=settings.INGEST_RELIEFWEB_INTERVAL),
        id="ingest_reliefweb",
        replace_existing=True,
        **common,
    )
    scheduler.add_job(
        WHOAlertsIngest().run,
        IntervalTrigger(minutes=settings.INGEST_WHO_INTERVAL),
        id="ingest_who",
        replace_existing=True,
        **common,
    )
    scheduler.add_job(
        FAOGIEWSIngest().run,
        IntervalTrigger(minutes=settings.INGEST_FAO_INTERVAL),
        id="ingest_fao",
        replace_existing=True,
        **common,
    )
    scheduler.add_job(
        EONETIngest().run,
        IntervalTrigger(minutes=settings.INGEST_EONET_INTERVAL),
        id="ingest_eonet",
        replace_existing=True,
        **common,
    )
    scheduler.add_job(
        recalculate_district_risk,
        CronTrigger(hour=23, minute=0),
        id="risk_recalc",
        replace_existing=True,
        **common,
    )
    scheduler.add_job(
        trigger_daily_digest,
        CronTrigger(hour=settings.DAILY_DIGEST_HOUR_UTC, minute=0),
        id="daily_digest",
        replace_existing=True,
        **common,
    )
    scheduler.add_job(
        send_renewal_reminders,
        CronTrigger(hour=5, minute=0),
        id="renewal_reminders",
        replace_existing=True,
        **common,
    )
    scheduler.start()
    logger.info("scheduler_started", jobs=len(scheduler.get_jobs()))


def shutdown_scheduler() -> None:
    if scheduler.running:
        scheduler.shutdown(wait=False)
        logger.info("scheduler_stopped")


async def run_forever() -> None:
    start_scheduler()
    logger.info("scheduler_process_ready")
    await asyncio.Event().wait()


if __name__ == "__main__":
    try:
        asyncio.run(run_forever())
    except KeyboardInterrupt:
        shutdown_scheduler()
