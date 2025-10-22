from pydantic_settings import BaseSettings, SettingsConfigDict
from pathlib import Path

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    # Paths
    BASE_DIR: Path = Path(__file__).resolve().parents[2]
    DATA_DIR: Path = BASE_DIR / "backend" / "data"
    UPLOAD_DIR: Path = DATA_DIR / "uploads"
    TRANSCRIPT_DIR: Path = DATA_DIR / "transcripts"
    SUMMARY_DIR: Path = DATA_DIR / "summaries"
    CHROMA_DIR: Path = DATA_DIR / "chroma"

    # Database
    DATABASE_URL: str = f"sqlite:///{(DATA_DIR / 'app.db').as_posix()}"

    # OpenAI configuration
    OPENAI_API_KEY: str = ""
    OPENAI_TRANSCRIPTION_MODEL: str = "whisper-1"
    OPENAI_CHAT_MODEL: str = "gpt-4o-mini"

settings = Settings()

# Ensure directories exist
settings.DATA_DIR.mkdir(parents=True, exist_ok=True)
settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
settings.TRANSCRIPT_DIR.mkdir(parents=True, exist_ok=True)
settings.SUMMARY_DIR.mkdir(parents=True, exist_ok=True)
settings.CHROMA_DIR.mkdir(parents=True, exist_ok=True)
