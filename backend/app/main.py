from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .routers import health, upload, meetings, search

app = FastAPI(title="AI Meeting Intelligence API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api")
app.include_router(upload.router, prefix="/api")
app.include_router(meetings.router, prefix="/api")
app.include_router(search.router, prefix="/api")

@app.get("/")
async def root():
    return {"status": "ok", "name": app.title, "version": app.version}
