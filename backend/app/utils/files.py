from __future__ import annotations
import uuid
from pathlib import Path
from typing import Tuple


def generate_meeting_id() -> str:
    return uuid.uuid4().hex


def safe_filename(name: str) -> str:
    return "".join(c for c in name if c.isalnum() or c in (".", "_", "-", " ")).strip().replace(" ", "_")


def save_upload(temp_dir: Path, filename: str, data_iter) -> Path:
    temp_dir.mkdir(parents=True, exist_ok=True)
    path = temp_dir / filename
    with open(path, "wb") as f:
        for chunk in data_iter:
            f.write(chunk)
    return path
