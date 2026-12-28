import sys
from functools import lru_cache
from pathlib import Path
from typing import Any

from faster_whisper import WhisperModel


# Load the model only once and reuse it.
@lru_cache(maxsize=1)
def load_whisper_model() -> WhisperModel:
    print("Loading Whisper Base English model...")

    # Locate the bundled model
    if getattr(sys, "_MEIPASS", None):
        model_path = Path(sys._MEIPASS) / "models" / "base.en"
    else:
        model_path = (
            Path(__file__).resolve().parents[2]
            / "models"
            / "base.en"
        )

    if not model_path.exists():
        raise FileNotFoundError(
            f"Whisper model not found: {model_path}"
        )

    model = WhisperModel(
        str(model_path),
        device="cpu",
        compute_type="int8",
        cpu_threads=2
    )

    print("Whisper model loaded successfully!")

    return model


def transcribe_audio(audio_path: str | Path) -> dict[str, Any]:
    """
    Transcribe an audio file and return:
    - Complete transcript
    - Sentence-level timestamps
    - Word-level timestamps
    - Audio duration
    """

    audio_path = Path(audio_path)

    if not audio_path.exists():
        raise FileNotFoundError(
            f"Audio file not found: {audio_path}"
        )

    model = load_whisper_model()

    print("Starting transcription...")

    segments, info = model.transcribe(
        str(audio_path),
        language="en",
        beam_size=3,
        word_timestamps=True
    )

    segments = list(segments)

    transcript_segments = []
    complete_text = []

    for segment in segments:
        segment_words = []

        if segment.words:
            for word in segment.words:
                segment_words.append({
                    "word": word.word.strip(),
                    "start": word.start,
                    "end": word.end
                })

        transcript_segments.append({
            "start": segment.start,
            "end": segment.end,
            "text": segment.text.strip(),
            "words": segment_words
        })

        complete_text.append(segment.text.strip())

    return {
        "text": " ".join(complete_text),
        "language": info.language,
        "duration": info.duration,
        "segments": transcript_segments
    }