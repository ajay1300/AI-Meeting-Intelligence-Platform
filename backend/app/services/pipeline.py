from __future__ import annotations
from datetime import datetime
from pathlib import Path
from typing import List
from sqlmodel import Session, select
from ..config import settings
from ..db import engine
from ..models.meeting import Meeting, TranscriptSegment, ActionItem, Decision, TopicTag
from ..services.transcription import transcribe_to_segments
from ..services.llm import summarize_with_openai
from ..services.embeddings import upsert_meeting_docs
from ..utils.ffmpeg import extract_audio_to_wav


def run_pipeline(meeting_id: str, media_path: Path) -> None:
    # Create a fresh session in background task
    with Session(engine) as session:
        meeting = session.get(Meeting, meeting_id)
        if not meeting:
            return
        meeting.status = "processing"
        meeting.updated_at = datetime.utcnow()
        session.add(meeting)
        session.commit()

        audio_path = settings.DATA_DIR / "audio" / f"{meeting_id}.wav"
        extract_audio_to_wav(media_path, audio_path)

        transcript_json = settings.TRANSCRIPT_DIR / f"{meeting_id}.json"  # reserved if needed
        full_text, segments_raw = transcribe_to_segments(audio_path, transcript_json)

        segments: List[TranscriptSegment] = []
        for seg in segments_raw:
            segments.append(
                TranscriptSegment(
                    meeting_id=meeting_id,
                    start=float(seg.get("start", 0.0)),
                    end=float(seg.get("end", 0.0)),
                    speaker=seg.get("speaker"),
                    text=seg.get("text", ""),
                )
            )

        # Persist segments
        for s in segments:
            session.add(s)
        meeting.transcript_text = full_text

        # Summarize with OpenAI Chat
        summary_payload = summarize_with_openai(full_text)
        meeting.summary_text = summary_payload.get("summary") or summary_payload.get("content")
        meeting.title = summary_payload.get("title") or meeting.title or meeting.filename
        meeting.sentiment_label = summary_payload.get("sentiment")
        topics = summary_payload.get("topics") or []
        meeting.topics_csv = ", ".join(topics) if isinstance(topics, list) else str(topics)

        # Derived items
        for t in topics if isinstance(topics, list) else []:
            session.add(TopicTag(meeting_id=meeting_id, tag=str(t)))
        for d in summary_payload.get("decisions", []) or []:
            session.add(Decision(meeting_id=meeting_id, text=str(d)))
        for a in summary_payload.get("action_items", []) or []:
            if isinstance(a, dict):
                session.add(ActionItem(meeting_id=meeting_id, text=a.get("text", ""), assignee=a.get("assignee"), due_date=a.get("due_date")))
            else:
                session.add(ActionItem(meeting_id=meeting_id, text=str(a)))

        meeting.status = "completed"
        meeting.updated_at = datetime.utcnow()

        session.add(meeting)
        session.commit()

        # Index into Chroma
        chunks = [{"text": s.text, "start": s.start, "end": s.end, "type": "segment"} for s in segments]
        if meeting.summary_text:
            chunks.append({"text": meeting.summary_text, "start": 0.0, "end": 0.0, "type": "summary"})
        upsert_meeting_docs(meeting_id, chunks)
