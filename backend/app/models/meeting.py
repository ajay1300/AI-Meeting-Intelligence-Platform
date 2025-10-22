from __future__ import annotations
from datetime import datetime
from typing import Optional
from sqlmodel import SQLModel, Field, Relationship


class Meeting(SQLModel, table=True):
    id: str = Field(primary_key=True, index=True)
    title: Optional[str] = None
    filename: str
    mime_type: Optional[str] = None
    size_bytes: Optional[int] = None

    status: str = Field(default="uploaded", index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow, index=True)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    duration_sec: Optional[float] = None

    transcript_text: Optional[str] = None
    summary_text: Optional[str] = None
    sentiment_label: Optional[str] = None
    topics_csv: Optional[str] = None

    # relationships
    segments: list["TranscriptSegment"] = Relationship(back_populates="meeting")
    action_items: list["ActionItem"] = Relationship(back_populates="meeting")
    decisions: list["Decision"] = Relationship(back_populates="meeting")
    topics: list["TopicTag"] = Relationship(back_populates="meeting")


class TranscriptSegment(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    meeting_id: str = Field(foreign_key="meeting.id", index=True)

    start: float = 0.0
    end: float = 0.0
    speaker: Optional[str] = None
    text: str

    meeting: Optional[Meeting] = Relationship(back_populates="segments")


class ActionItem(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    meeting_id: str = Field(foreign_key="meeting.id", index=True)

    text: str
    assignee: Optional[str] = None
    due_date: Optional[str] = None
    status: str = Field(default="open")

    meeting: Optional[Meeting] = Relationship(back_populates="action_items")


class Decision(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    meeting_id: str = Field(foreign_key="meeting.id", index=True)

    text: str

    meeting: Optional[Meeting] = Relationship(back_populates="decisions")


class TopicTag(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    meeting_id: str = Field(foreign_key="meeting.id", index=True)

    tag: str

    meeting: Optional[Meeting] = Relationship(back_populates="topics")
