from fastapi import APIRouter
from ..config import settings
from ..db import init_db

router = APIRouter(prefix="/health", tags=["health"]) 

@router.get("/")
async def health_check():
    try:
        init_db()
        ok = all([
            settings.UPLOAD_DIR.exists(),
            settings.TRANSCRIPT_DIR.exists(),
            settings.SUMMARY_DIR.exists(),
            settings.CHROMA_DIR.exists(),
        ])
        return {"ok": ok, "database": True, "paths": True}
    except Exception as e:
        return {"ok": False, "error": str(e)}
