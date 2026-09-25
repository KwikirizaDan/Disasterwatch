"""Shared test configuration."""

import os


os.environ.setdefault("APP_ENV", "test")
os.environ.setdefault(
    "APP_SECRET_KEY",
    "test-app-secret-that-is-long-enough-for-validation-0001",
)
os.environ.setdefault(
    "JWT_SECRET",
    "test-jwt-secret-that-is-at-least-sixty-four-characters-long-0000000000000000000000",
)
os.environ.setdefault("RUN_SCHEDULER_IN_API", "false")
os.environ.setdefault("CREATE_TABLES_ON_STARTUP", "false")
