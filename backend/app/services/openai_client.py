from __future__ import annotations
from openai import OpenAI
from ..config import settings

_client: OpenAI | None = None


def get_openai_client() -> OpenAI:
    global _client
    if _client is None:
        if not settings.OPENAI_API_KEY:
            raise RuntimeError("OPENAI_API_KEY is not set in environment or .env file")
        _client = OpenAI(api_key=settings.OPENAI_API_KEY)
    return _client
