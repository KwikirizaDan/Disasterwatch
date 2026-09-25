"""DeepSeek-backed event briefings and classification."""

import json
from typing import Any

import httpx
import structlog

from app.config import settings


logger = structlog.get_logger(__name__)


class AIService:
    def __init__(self) -> None:
        self.enabled = bool(settings.DEEPSEEK_API_KEY)

    async def generate_briefing(
        self,
        title: str,
        description: str | None,
        district: str | None,
        severity: int,
    ) -> str | None:
        if not self.enabled:
            return None
        prompt = (
            "Write a neutral, public-safety briefing of at most 90 words for an emergency map. "
            "Do not invent facts, casualties, locations, or actions. State uncertainty explicitly.\n"
            f"Title: {title}\nDistrict: {district or 'Unknown'}\nSeverity (1-4): {severity}\n"
            f"Description: {description or 'No description supplied.'}"
        )
        return await self._chat(
            "You are DisasterMap's emergency-information editor. Return only the briefing text.",
            prompt,
        )

    async def classify(self, text: str) -> dict[str, Any] | None:
        if not self.enabled:
            return None
        prompt = (
            "Classify this Uganda emergency report. Return strict JSON with category_slug, "
            "category_name and severity (integer 1-4). Allowed slugs: flood, landslide, storm, "
            "drought, wildfire, disease_outbreak, food_insecurity, infrastructure_failure, other.\n"
            f"Report: {text[:6000]}"
        )
        content = await self._chat(
            "Return valid JSON only. Do not wrap JSON in Markdown.",
            prompt,
        )
        if not content:
            return None
        try:
            parsed = json.loads(content)
            severity = int(parsed.get("severity", 1))
            if not 1 <= severity <= 4:
                return None
            return {
                "category_slug": str(parsed["category_slug"]),
                "category_name": str(parsed["category_name"]),
                "severity": severity,
            }
        except (KeyError, TypeError, ValueError, json.JSONDecodeError) as exc:
            logger.warning("ai_classification_invalid", error=str(exc))
            return None

    async def _chat(self, system: str, prompt: str) -> str | None:
        try:
            async with httpx.AsyncClient(
                base_url=settings.DEEPSEEK_BASE_URL,
                timeout=settings.AI_REQUEST_TIMEOUT_SECONDS,
                headers={"Authorization": f"Bearer {settings.DEEPSEEK_API_KEY}"},
            ) as client:
                response = await client.post(
                    "/chat/completions",
                    json={
                        "model": settings.DEEPSEEK_MODEL,
                        "messages": [
                            {"role": "system", "content": system},
                            {"role": "user", "content": prompt},
                        ],
                        "temperature": 0.2,
                        "max_tokens": 350,
                    },
                )
                response.raise_for_status()
                data = response.json()
                return data["choices"][0]["message"]["content"].strip()
        except (httpx.HTTPError, KeyError, IndexError, TypeError, ValueError) as exc:
            logger.warning("ai_request_failed", error=str(exc))
            return None
