"""Application configuration loaded from environment variables."""

from functools import lru_cache
from urllib.parse import urlparse

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.rsa import RSAPublicKey
from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime settings.

    Integration credentials are optional so the API can boot without every
    external provider configured. Production rejects the development secrets.
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    APP_ENV: str = "development"
    APP_SECRET_KEY: str = "development-only-app-secret-change-me-now"
    APP_PORT: int = Field(default=8000, ge=1, le=65535)
    ALLOWED_ORIGINS: str = "http://localhost:3000"
    SENTRY_DSN: str = ""
    LOG_LEVEL: str = "INFO"
    RUN_SCHEDULER_IN_API: bool = False
    CREATE_TABLES_ON_STARTUP: bool = False

    DATABASE_URL: str = (
        "postgresql+asyncpg://disastermap:disastermap_dev_password@localhost:5432/disastermap"
    )
    DATABASE_POOL_SIZE: int = Field(default=10, ge=1)
    DATABASE_MAX_OVERFLOW: int = Field(default=20, ge=0)
    DATABASE_ECHO: bool = False

    REDIS_URL: str = "redis://localhost:6379/0"

    NEO4J_URI: str = ""
    NEO4J_USERNAME: str = "neo4j"
    NEO4J_PASSWORD: str = ""

    CLERK_SECRET_KEY: str = ""
    CLERK_JWT_KEY: str = ""
    CLERK_JWT_AUDIENCE: str = "disastermap-api"
    CLERK_AUTHORIZED_PARTIES: str = ""
    CLERK_API_BASE_URL: str = "https://api.clerk.com/v1"
    CLERK_AUTO_PROVISION_USERS: bool = True
    CLERK_CLOCK_SKEW_SECONDS: int = Field(default=5, ge=0, le=60)
    CLERK_HTTP_TIMEOUT_SECONDS: int = Field(default=10, ge=1, le=60)
    CLERK_JWKS_CACHE_SECONDS: int = Field(default=300, ge=30, le=3600)

    EGOSMS_USERNAME: str = ""
    EGOSMS_PASSWORD: str = ""
    EGOSMS_SENDER_ID: str = "DISASTERMAP"
    EGOSMS_BASE_URL: str = "https://egosms.com"
    EGOSMS_WEBHOOK_TOKEN: str = ""

    GREENAPI_INSTANCE_ID: str = ""
    GREENAPI_TOKEN: str = ""
    GREENAPI_BASE_URL: str = "https://api.greenapi.com"
    GREENAPI_WEBHOOK_TOKEN: str = ""

    TELEGRAM_BOT_TOKEN: str = ""
    TELEGRAM_WEBHOOK_SECRET: str = ""

    AT_API_KEY: str = ""
    AT_USERNAME: str = ""
    AT_SHORTCODE: str = ""
    AT_BASE_URL: str = "https://api.africastalking.com/version1"
    USSD_SESSION_TTL_SECONDS: int = Field(default=900, ge=60)

    FLUTTERWAVE_SECRET_KEY: str = ""
    FLUTTERWAVE_PUBLIC_KEY: str = ""
    FLUTTERWAVE_WEBHOOK_SECRET: str = ""
    FLUTTERWAVE_BASE_URL: str = "https://api.flutterwave.com/v3"

    DEEPSEEK_API_KEY: str = ""
    DEEPSEEK_MODEL: str = "deepseek-chat"
    DEEPSEEK_BASE_URL: str = "https://api.deepseek.com/v1"
    AI_REQUEST_TIMEOUT_SECONDS: int = Field(default=45, ge=5)

    OPEN_METEO_BASE_URL: str = "https://api.open-meteo.com/v1"
    RELIEFWEB_BASE_URL: str = "https://api.reliefweb.int/v1"
    WHO_ALERTS_URL: str = "https://www.who.int/feeds/entity/csr/don/en/rss.xml"
    FAO_GIEWS_BASE_URL: str = "https://www.fao.org/giews/food-prices/tool/public/#/home"
    NASA_FIRMS_API_KEY: str = ""
    NASA_EONET_BASE_URL: str = "https://eonet.gsfc.nasa.gov/api/v3"
    EXTERNAL_HTTP_TIMEOUT_SECONDS: int = Field(default=30, ge=5)

    # NASA EONET is a global feed with no country filter, so records are clipped
    # to a Uganda bounding box (WGS84) before ingestion.
    EONET_LOOKBACK_DAYS: int = Field(default=7, ge=1, le=120)
    EONET_UGANDA_MIN_LAT: float = Field(default=-1.6, ge=-90, le=90)
    EONET_UGANDA_MAX_LAT: float = Field(default=4.3, ge=-90, le=90)
    EONET_UGANDA_MIN_LON: float = Field(default=29.4, ge=-180, le=180)
    EONET_UGANDA_MAX_LON: float = Field(default=35.2, ge=-180, le=180)

    INGEST_OPEN_METEO_INTERVAL: int = Field(default=60, ge=1)
    INGEST_RELIEFWEB_INTERVAL: int = Field(default=60, ge=1)
    INGEST_WHO_INTERVAL: int = Field(default=120, ge=1)
    INGEST_FAO_INTERVAL: int = Field(default=360, ge=1)
    INGEST_EONET_INTERVAL: int = Field(default=60, ge=1)
    DAILY_DIGEST_HOUR_UTC: int = Field(default=3, ge=0, le=23)
    RENEWAL_REMINDER_DAYS_BEFORE: int = Field(default=3, ge=0, le=90)

    @field_validator("APP_ENV")
    @classmethod
    def validate_app_env(cls, value: str) -> str:
        value = value.strip().lower()
        if value not in {"development", "test", "production"}:
            raise ValueError("APP_ENV must be development, test, or production")
        return value

    @field_validator("CLERK_JWT_KEY")
    @classmethod
    def normalize_clerk_jwt_key(cls, value: str) -> str:
        normalized = value.replace("\\n", "\n").strip()
        if not normalized:
            return normalized
        try:
            public_key = serialization.load_pem_public_key(normalized.encode())
        except (TypeError, ValueError) as exc:
            raise ValueError("CLERK_JWT_KEY must be a valid PEM public key") from exc
        if not isinstance(public_key, RSAPublicKey):
            raise ValueError("CLERK_JWT_KEY must contain an RSA public key")
        return normalized

    @field_validator(
        "INGEST_OPEN_METEO_INTERVAL",
        "INGEST_RELIEFWEB_INTERVAL",
        "INGEST_WHO_INTERVAL",
        "INGEST_FAO_INTERVAL",
    )
    @classmethod
    def validate_intervals(cls, value: int) -> int:
        if value < 1:
            raise ValueError("scheduler intervals must be at least one minute")
        return value

    @property
    def allowed_origins(self) -> list[str]:
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]

    @property
    def clerk_authorized_parties(self) -> list[str]:
        return [
            origin.strip()
            for origin in self.CLERK_AUTHORIZED_PARTIES.split(",")
            if origin.strip()
        ]

    @property
    def is_production(self) -> bool:
        return self.APP_ENV == "production"

    @model_validator(mode="after")
    def validate_production_secrets(self) -> "Settings":
        if self.is_production:
            weak_markers = ("development-only", "change-me", "replace-with", "changeme")
            weak_app_secret = (
                len(self.APP_SECRET_KEY) < 32
                or any(marker in self.APP_SECRET_KEY.lower() for marker in weak_markers)
            )
            if weak_app_secret:
                raise ValueError("production requires a strong APP_SECRET_KEY value")
            clerk_api = urlparse(self.CLERK_API_BASE_URL)
            if clerk_api.scheme != "https" or clerk_api.hostname != "api.clerk.com":
                raise ValueError("production requires the official Clerk HTTPS API base URL")
            if not self.CLERK_JWT_KEY and not self.CLERK_SECRET_KEY:
                raise ValueError("production requires CLERK_JWT_KEY or CLERK_SECRET_KEY")
            if not self.CLERK_JWT_AUDIENCE:
                raise ValueError("production requires CLERK_JWT_AUDIENCE")
            if not self.clerk_authorized_parties:
                raise ValueError("production requires CLERK_AUTHORIZED_PARTIES")
            if self.CLERK_AUTO_PROVISION_USERS and not self.CLERK_SECRET_KEY:
                raise ValueError(
                    "automatic Clerk user provisioning requires CLERK_SECRET_KEY"
                )
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
