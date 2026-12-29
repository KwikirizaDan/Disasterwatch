"""Application configuration loaded from environment variables."""

from functools import lru_cache
from typing import Literal
from urllib.parse import urlparse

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
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://localhost:3001"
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

    # Report photos. "local" keeps files in MEDIA_ROOT and the API serves them at MEDIA_URL_PATH;
    # it is meant for development until a storage service is chosen (app/services/storage.py).
    MEDIA_STORAGE: Literal["local"] = "local"
    MEDIA_ROOT: str = "media"
    MEDIA_URL_PATH: str = "/media"
    MEDIA_MAX_BYTES: int = Field(default=8 * 1024 * 1024, ge=1024)
    MEDIA_MAX_DIMENSION: int = Field(default=2048, ge=256)
    MEDIA_UPLOADS_PER_HOUR: int = Field(default=30, ge=1)

    NEO4J_URI: str = ""
    NEO4J_USERNAME: str = "neo4j"
    NEO4J_PASSWORD: str = ""

    # SuperTokens core (self-hosted in Compose, or a managed connection URI).
    SUPERTOKENS_CONNECTION_URI: str = "http://localhost:3567"
    SUPERTOKENS_API_KEY: str = ""
    SUPERTOKENS_APP_NAME: str = "Action For Disaster"
    SUPERTOKENS_API_DOMAIN: str = "http://localhost:8000"
    SUPERTOKENS_WEBSITE_DOMAIN: str = "http://localhost:3001"
    SUPERTOKENS_API_BASE_PATH: str = "/auth"
    SUPERTOKENS_WEBSITE_BASE_PATH: str = "/auth"
    SUPERTOKENS_COOKIE_DOMAIN: str = ""
    SUPERTOKENS_ALLOW_SIGN_UP: bool = True
    SUPERTOKENS_AUTO_PROVISION_USERS: bool = True
    # Phone one-time-code login (passwordless recipe) for public users.
    SUPERTOKENS_PHONE_LOGIN_ENABLED: bool = True
    # Email sign-in links and codes (passwordless recipe), sent through Resend.
    SUPERTOKENS_EMAIL_LINK_LOGIN_ENABLED: bool = True
    # Development only, when no SMS provider is configured: every code is this value.
    SUPERTOKENS_DEV_FIXED_OTP: str = ""
    # Social sign-in. A provider shows on the login page only when its client ID
    # and secret are both set. Redirect URI to register with each provider:
    # <SUPERTOKENS_WEBSITE_DOMAIN>/auth/callback/<provider id>.
    SUPERTOKENS_GOOGLE_CLIENT_ID: str = ""
    SUPERTOKENS_GOOGLE_CLIENT_SECRET: str = ""
    SUPERTOKENS_MICROSOFT_CLIENT_ID: str = ""
    SUPERTOKENS_MICROSOFT_CLIENT_SECRET: str = ""
    # "common" accepts personal Outlook/Hotmail and work or school accounts.
    SUPERTOKENS_MICROSOFT_DIRECTORY_ID: str = "common"
    SUPERTOKENS_GITHUB_CLIENT_ID: str = ""
    SUPERTOKENS_GITHUB_CLIENT_SECRET: str = ""
    OTP_ALLOWED_COUNTRY_CODES: str = "+256"
    OTP_PER_PHONE_PER_HOUR: int = Field(default=3, ge=1)
    OTP_PER_IP_PER_HOUR: int = Field(default=10, ge=1)
    OTP_DAILY_LIMIT: int = Field(default=500, ge=1)

    # Resend (https://resend.com) delivers sign-in links and alert emails.
    # EMAIL_FROM must use a domain verified in Resend, e.g. "Action For Disaster <alerts@example.org>".
    RESEND_API_KEY: str = ""
    RESEND_BASE_URL: str = "https://api.resend.com"
    EMAIL_FROM: str = ""
    EMAIL_REPLY_TO: str = ""

    EGOSMS_USERNAME: str = ""
    EGOSMS_PASSWORD: str = ""
    EGOSMS_SENDER_ID: str = "DISASTERMAP"
    EGOSMS_BASE_URL: str = "https://comms.egosms.co"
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
    # WeatherAPI.com forecasts (optional). When the key is set, its forecasts are
    # preferred over Open-Meteo's for the same day.
    WEATHERAPI_KEY: str = ""
    WEATHERAPI_BASE_URL: str = "https://api.weatherapi.com/v1"
    WEATHERAPI_FORECAST_DAYS: int = Field(default=3, ge=1, le=14)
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
    INGEST_WEATHERAPI_INTERVAL: int = Field(default=180, ge=1)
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

    @field_validator(
        "INGEST_OPEN_METEO_INTERVAL",
        "INGEST_WEATHERAPI_INTERVAL",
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
    def is_production(self) -> bool:
        return self.APP_ENV == "production"

    @property
    def social_providers(self) -> list[str]:
        """Provider IDs (SuperTokens third-party IDs) with complete credentials."""
        pairs = (
            ("google", self.SUPERTOKENS_GOOGLE_CLIENT_ID, self.SUPERTOKENS_GOOGLE_CLIENT_SECRET),
            (
                "active-directory",
                self.SUPERTOKENS_MICROSOFT_CLIENT_ID,
                self.SUPERTOKENS_MICROSOFT_CLIENT_SECRET,
            ),
            ("github", self.SUPERTOKENS_GITHUB_CLIENT_ID, self.SUPERTOKENS_GITHUB_CLIENT_SECRET),
        )
        return [pid for pid, cid, secret in pairs if cid.strip() and secret.strip()]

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
            if not self.SUPERTOKENS_API_KEY:
                raise ValueError("production requires SUPERTOKENS_API_KEY")
            if self.SUPERTOKENS_EMAIL_LINK_LOGIN_ENABLED and not (
                self.RESEND_API_KEY and self.EMAIL_FROM
            ):
                raise ValueError(
                    "email sign-in links need RESEND_API_KEY and EMAIL_FROM in production"
                )
            if self.SUPERTOKENS_DEV_FIXED_OTP:
                raise ValueError("SUPERTOKENS_DEV_FIXED_OTP must be empty in production")
            for name in ("SUPERTOKENS_API_DOMAIN", "SUPERTOKENS_WEBSITE_DOMAIN"):
                if urlparse(getattr(self, name)).scheme != "https":
                    raise ValueError(f"production requires an HTTPS {name}")
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
