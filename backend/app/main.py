"""FastAPI application factory and process lifecycle."""

from contextlib import asynccontextmanager
from pathlib import Path

from arq.connections import RedisSettings, create_pool
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse, ORJSONResponse
import sentry_sdk
import structlog
from sqlalchemy import text
from supertokens_python import get_all_cors_headers
from supertokens_python.framework.fastapi import get_middleware

from app.auth.supertokens import init_supertokens
from app.config import settings
from app.db.base import Base
from app.db.engine import dispose_engine, engine
from app.routers import (
    api_access,
    api_keys,
    assignments,
    auth,
    categories,
    districts,
    events,
    field_reports,
    payments,
    subscriptions,
    users,
    verifications,
)
from app.routers.webhooks import egosms, flutterwave, greenapi, ussd
from app.scheduler import shutdown_scheduler, start_scheduler


logger = structlog.get_logger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    import app.models as _models  # noqa: F401 - register metadata; keeps `app` bound to FastAPI

    if settings.CREATE_TABLES_ON_STARTUP:
        async with engine.begin() as connection:
            await connection.execute(text("CREATE EXTENSION IF NOT EXISTS postgis"))
            await connection.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
            await connection.run_sync(Base.metadata.create_all)

    app.state.arq = await create_pool(RedisSettings.from_dsn(settings.REDIS_URL))
    if settings.RUN_SCHEDULER_IN_API:
        start_scheduler()
    logger.info("application_started", environment=settings.APP_ENV)
    try:
        yield
    finally:
        if settings.RUN_SCHEDULER_IN_API:
            shutdown_scheduler()
        redis = getattr(app.state, "arq", None)
        if redis is not None:
            await redis.aclose()
        from app.services.neo4j import close_driver

        await close_driver()
        await dispose_engine()
        logger.info("application_stopped")


def create_app() -> FastAPI:
    if settings.SENTRY_DSN:
        sentry_sdk.init(
            dsn=settings.SENTRY_DSN,
            environment=settings.APP_ENV,
            traces_sample_rate=0.2 if settings.is_production else 1.0,
        )

    docs_url = None if settings.is_production else "/docs"
    redoc_url = None if settings.is_production else "/redoc"
    app = FastAPI(
        title="DisasterMap API",
        description="Disaster intelligence and multi-channel alerting for Uganda.",
        version="1.0.0",
        docs_url=docs_url,
        redoc_url=redoc_url,
        openapi_url=None if settings.is_production else "/openapi.json",
        default_response_class=ORJSONResponse,
        lifespan=lifespan,
    )

    # SuperTokens serves its auth routes (``/auth/*``) and turns session
    # errors from ``verify_session`` into 401 responses. Add CORS last so it
    # is the outermost middleware and also covers SuperTokens responses.
    init_supertokens()
    app.add_middleware(get_middleware())

    origins = settings.allowed_origins
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials="*" not in origins,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=[
            "Authorization",
            "Content-Type",
            "X-API-Key",
            "Idempotency-Key",
            *get_all_cors_headers(),
        ],
    )

    app.include_router(auth.router, prefix="/v1/auth", tags=["Authentication"])
    app.include_router(events.router, prefix="/v1/events", tags=["Events"])
    app.include_router(districts.router, prefix="/v1/districts", tags=["Districts"])
    app.include_router(verifications.router, prefix="/v1/events", tags=["Verifications"])
    app.include_router(subscriptions.router, prefix="/v1/me", tags=["Subscriptions"])
    app.include_router(payments.router, prefix="/v1/payments", tags=["Payments"])
    app.include_router(field_reports.router, prefix="/v1/field-reports", tags=["Field Reports"])
    if settings.MEDIA_STORAGE == "local":
        # Development photo storage: random file names, re-encoded JPEGs only.
        media_root = Path(settings.MEDIA_ROOT)
        media_root.mkdir(parents=True, exist_ok=True)
        app.mount(settings.MEDIA_URL_PATH, StaticFiles(directory=media_root), name="media")
    app.include_router(api_access.router, prefix="/v1/api", tags=["API Access"])
    app.include_router(events.staff_router, prefix="/v1/staff/events", tags=["Events"])
    app.include_router(categories.router, prefix="/v1/categories", tags=["Categories"])
    app.include_router(users.router, prefix="/v1/admin/users", tags=["Users"])
    app.include_router(api_keys.router, prefix="/v1/me/api-keys", tags=["API Keys"])
    app.include_router(assignments.event_router, prefix="/v1/events", tags=["Assignments"])
    app.include_router(assignments.router, prefix="/v1/assignments", tags=["Assignments"])

    app.include_router(flutterwave.router, prefix="/webhooks", tags=["Webhooks"])
    app.include_router(greenapi.router, prefix="/webhooks", tags=["Webhooks"])
    app.include_router(egosms.router, prefix="/webhooks", tags=["Webhooks"])
    app.include_router(ussd.router, prefix="", tags=["USSD"])

    @app.get("/", tags=["System"], include_in_schema=False)
    async def root():
        return {
            "service": "DisasterMap API",
            "version": "1.0.0",
            "health": "/health/ready",
        }

    @app.get("/health/live", tags=["System"], include_in_schema=False)
    async def liveness():
        return {"status": "ok"}

    @app.get("/health/ready", tags=["System"], include_in_schema=False)
    async def readiness():
        checks: dict[str, str] = {}
        try:
            async with engine.connect() as connection:
                await connection.execute(text("SELECT 1"))
            checks["database"] = "ok"
        except Exception as exc:
            checks["database"] = f"error: {type(exc).__name__}"
        redis = getattr(app.state, "arq", None)
        try:
            await redis.ping()
            checks["redis"] = "ok"
        except Exception as exc:
            checks["redis"] = f"error: {type(exc).__name__}"
        ready = all(value == "ok" for value in checks.values())
        return JSONResponse(status_code=200 if ready else 503, content={"status": "ready" if ready else "degraded", "checks": checks})

    return app


app = create_app()
