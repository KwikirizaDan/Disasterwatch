"""Where report photos are kept.

Only ``LocalMediaStorage`` exists today: files go to ``MEDIA_ROOT`` and the API serves them at
``MEDIA_URL_PATH``. To move to a storage service, add a class with the same two methods and
select it in ``get_media_storage``; nothing else needs to change.
"""

import asyncio
import re
from functools import lru_cache
from pathlib import Path
from typing import Protocol

from app.config import Settings, settings

# Stored names are server-made: a folder, a random hex id and an extension. Nothing a client
# sends ever becomes part of a path.
_KEY = re.compile(r"^reports/[0-9a-f]{32}\.jpg$")


class MediaStorage(Protocol):
    async def save(self, key: str, data: bytes) -> str:
        """Store ``data`` under ``key`` and return the URL to save on the report."""

    def owns(self, url: str) -> bool:
        """True when ``url`` names a file this storage holds."""


class LocalMediaStorage:
    def __init__(self, root: str | Path, url_path: str) -> None:
        self.root = Path(root).resolve()
        self.url_path = "/" + url_path.strip("/")

    async def save(self, key: str, data: bytes) -> str:
        if not _KEY.match(key):
            raise ValueError("invalid media key")
        path = self.root / key
        await asyncio.to_thread(_write, path, data)
        return f"{self.url_path}/{key}"

    def owns(self, url: str) -> bool:
        prefix = f"{self.url_path}/"
        if not url.startswith(prefix):
            return False
        key = url[len(prefix):]
        return bool(_KEY.match(key)) and (self.root / key).is_file()


def _write(path: Path, data: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


@lru_cache
def _local(root: str, url_path: str) -> LocalMediaStorage:
    return LocalMediaStorage(root, url_path)


def media_storage_for(config: Settings) -> MediaStorage:
    return _local(config.MEDIA_ROOT, config.MEDIA_URL_PATH)


def get_media_storage() -> MediaStorage:
    """FastAPI dependency. Takes no arguments, so nothing is read from the request."""
    return media_storage_for(settings)
