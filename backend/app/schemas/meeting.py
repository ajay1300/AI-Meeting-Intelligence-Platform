from __future__ import annotations
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class TranscriptSegmentOut(BaseModel):
    id: int
    start: float
    end: float
    speaker: Optional[str] = None
    text: str

    class Config:
        from_attributes = True


class ActionItemOut(BaseModel):
    id: int
    text: str
    assignee: Optional[str] = None
    due_date: Optional[str] = None
    status: str

    class Config:
        from_attributes = True


class DecisionOut(BaseModel):
    id: int
    text: str

    class Config:
        from_attributes = True


class TopicTagOut(BaseModel):
    id: int
    tag: str

    class Config:
        from_attributes = True


class MeetingOut(BaseModel):
    id: str
    title: Optional[str] = None
    filename: str
    mime_type: Optional[str] = None
    size_bytes: Optional[int] = None
    status: str
    created_at: datetime
    updated_at: datetime
    duration_sec: Optional[float] = None
    sentiment_label: Optional[str] = None
    topics_csv: Optional[str] = None

    class Config:
        from_attributes = True


class MeetingDetailOut(MeetingOut):
    transcript_text: Optional[str] = None
    summary_text: Optional[str] = None
    segments: List[TranscriptSegmentOut] = []
    action_items: List[ActionItemOut] = []
    decisions: List[DecisionOut] = []
    topics: List[TopicTagOut] = []
