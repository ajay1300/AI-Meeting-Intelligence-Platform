from sqlmodel import SQLModel, create_engine, Session
from .config import settings
from pathlib import Path

engine = create_engine(settings.DATABASE_URL, echo=False)


def init_db() -> None:
    # Ensure DB directory exists
    db_path = Path(settings.DATABASE_URL.replace("sqlite:///", ""))
    db_path.parent.mkdir(parents=True, exist_ok=True)
    # Import models so metadata is populated
    from .models.meeting import Meeting, TranscriptSegment, ActionItem, Decision, TopicTag  # noqa: F401
    SQLModel.metadata.create_all(engine)


def get_session():
    with Session(engine) as session:
        yield session
