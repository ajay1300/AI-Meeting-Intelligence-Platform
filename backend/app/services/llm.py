from __future__ import annotations
from .openai_client import get_openai_client
from ..config import settings

SYSTEM_PROMPT = (
    "You are an expert meeting analyst. Produce a concise, structured JSON with keys: "
    "title (string), summary (string, 3-6 paragraphs), decisions (array of strings), "
    "action_items (array of {text, assignee?, due_date?}), topics (array of strings), sentiment (string label). "
    "If speaker names are inferable, normalize to generic labels (Speaker 1, Speaker 2)."
)


def build_prompt(transcript: str) -> list[dict]:
    return [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": (
            "Analyze the following meeting transcript and return strictly a JSON object with the required keys.\n\n" + transcript[:20000]
        )},
    ]


def summarize_with_openai(transcript: str) -> dict:
    client = get_openai_client()
    resp = client.chat.completions.create(
        model=settings.OPENAI_CHAT_MODEL,
        messages=build_prompt(transcript),
        temperature=0.2,
        response_format={"type": "json_object"},
    )
    content = resp.choices[0].message.content or "{}"
    import json
    try:
        return json.loads(content)
    except Exception:
        return {"summary": content}
