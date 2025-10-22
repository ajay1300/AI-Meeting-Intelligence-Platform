from __future__ import annotations
from pathlib import Path
from typing import List, Tuple
from ..config import settings
from .openai_client import get_openai_client


class TranscriptionError(Exception):
    pass


def transcribe_to_segments(audio_path: Path, output_json: Path | None = None, prompt: str | None = None) -> Tuple[str, List[dict]]:
    client = get_openai_client()
    with open(audio_path, "rb") as f:
        resp = client.audio.transcriptions.create(
            model=settings.OPENAI_TRANSCRIPTION_MODEL,
            file=f,
            response_format="verbose_json",
            temperature=0,
            prompt=prompt or "Meeting audio transcription. Use punctuation and paragraphs.",
        )
    # resp has .text and .segments
    full_text = resp.text or ""
    segments = []
    for seg in getattr(resp, "segments", []) or []:
        segments.append({
            "start": float(seg.get("start", 0.0)),
            "end": float(seg.get("end", 0.0)),
            "text": seg.get("text", ""),
            # Whisper API lacks diarization; downstream LLM can infer speakers if needed
        })
    return full_text, segments
