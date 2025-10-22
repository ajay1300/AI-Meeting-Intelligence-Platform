from __future__ import annotations
from fastapi import APIRouter, UploadFile, File, BackgroundTasks, Depends, HTTPException
from fastapi.responses import JSONResponse
from pathlib import Path
from sqlmodel import Session
from ..config import settings
from ..db import get_session
from ..models.meeting import Meeting
from ..utils.files import generate_meeting_id, save_upload, safe_filename
from ..services.pipeline import run_pipeline

router = APIRouter(prefix="/upload", tags=["upload"]) 


@router.post("/")
async def upload_meeting(background_tasks: BackgroundTasks, file: UploadFile = File(...), session: Session = Depends(get_session)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Missing filename")
    meeting_id = generate_meeting_id()
    filename = f"{meeting_id}_{safe_filename(file.filename)}"
    saved_path = save_upload(settings.UPLOAD_DIR, filename, file.file)

    meeting = Meeting(
        id=meeting_id,
        title=None,
        filename=file.filename,
        mime_type=file.content_type,
        size_bytes=None,
        status="uploaded",
    )
    session.add(meeting)
    session.commit()

    background_tasks.add_task(run_pipeline, meeting_id, saved_path)

    return {"id": meeting_id, "status": meeting.status}
