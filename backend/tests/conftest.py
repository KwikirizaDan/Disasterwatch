"""Shared test configuration."""

import os


os.environ["APP_ENV"] = "test"
os.environ["APP_SECRET_KEY"] = "test-app-secret-that-is-long-enough-for-validation-0001"
# No SuperTokens core runs in tests; checks never reach this address.
os.environ["SUPERTOKENS_CONNECTION_URI"] = "http://localhost:3567"
os.environ["SUPERTOKENS_API_KEY"] = ""
os.environ["RUN_SCHEDULER_IN_API"] = "false"
os.environ["CREATE_TABLES_ON_STARTUP"] = "false"
