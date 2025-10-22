from __future__ import annotations
from pathlib import Path
import ffmpeg  # type: ignore


def extract_audio_to_wav(input_media: Path, output_wav: Path, sample_rate: int = 16000) -> Path:
    output_wav.parent.mkdir(parents=True, exist_ok=True)
    stream = ffmpeg.input(str(input_media))
    audio = stream.audio
    (
        ffmpeg
        .output(audio, str(output_wav), acodec="pcm_s16le", ac=1, ar=sample_rate)
        .overwrite_output()
        .run(quiet=True)
    )
    return output_wav
