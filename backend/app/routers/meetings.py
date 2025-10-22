from __future__ import annotations
from fastapi import APIRouter, Depends, HTTPException
from typing import List
from sqlmodel import Session, select
from ..db import get_session
from ..models.meeting import Meeting, TranscriptSegment, ActionItem, Decision, TopicTag
from ..schemas.meeting import MeetingOut, MeetingDetailOut, TranscriptSegmentOut, ActionItemOut, DecisionOut, TopicTagOut

router = APIRouter(prefix="/meetings", tags=["meetings"]) 


@router.get("/", response_model=List[MeetingOut])
async def list_meetings(session: Session = Depends(get_session)):
    meetings = session.exec(select(Meeting).order_by(Meeting.created_at.desc())).all()
    return meetings


@router.get("/{meeting_id}", response_model=MeetingDetailOut)
async def get_meeting(meeting_id: str, session: Session = Depends(get_session)):
    meeting = session.get(Meeting, meeting_id)
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    segments = session.exec(select(TranscriptSegment).where(TranscriptSegment.meeting_id == meeting_id)).all()
    action_items = session.exec(select(ActionItem).where(ActionItem.meeting_id == meeting_id)).all()
    decisions = session.exec(select(Decision).where(Decision.meeting_id == meeting_id)).all()
    topics = session.exec(select(TopicTag).where(TopicTag.meeting_id == meeting_id)).all()

    return MeetingDetailOut(
        **MeetingOut.model_validate(meeting).model_dump(),
        transcript_text=meeting.transcript_text,
        summary_text=meeting.summary_text,
        segments=[TranscriptSegmentOut.model_validate(s) for s in segments],
        action_items=[ActionItemOut.model_validate(a) for a in action_items],
        decisions=[DecisionOut.model_validate(d) for d in decisions],
        topics=[TopicTagOut.model_validate(t) for t in topics],
    )
