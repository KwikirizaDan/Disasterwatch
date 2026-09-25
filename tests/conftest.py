"""Shared test configuration."""

import os


os.environ["APP_ENV"] = "test"
os.environ["APP_SECRET_KEY"] = "test-app-secret-that-is-long-enough-for-validation-0001"
os.environ["CLERK_SECRET_KEY"] = ""
os.environ["CLERK_JWT_KEY"] = ""
os.environ["CLERK_JWT_AUDIENCE"] = "disastermap-api"
os.environ["CLERK_AUTHORIZED_PARTIES"] = "http://localhost:3000"
os.environ["RUN_SCHEDULER_IN_API"] = "false"
os.environ["CREATE_TABLES_ON_STARTUP"] = "false"
