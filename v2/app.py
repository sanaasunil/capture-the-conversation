
import base64
import sys
import tempfile
from pathlib import Path

import streamlit as st


# 1. Configure the application
st.set_page_config(
    page_title="Speech to Text",
    page_icon="🎙️",
    layout="wide"
)
# Apply the Stitch background to the entire Streamlit page
st.markdown("""
<style>
html, body, .stApp,
[data-testid="stAppViewContainer"],
[data-testid="stMain"] {
    background-color: #FFFBEB !important;

    background-image:
        radial-gradient(
            #e7d9a7 0.85px,
            transparent 0.85px
        ) !important;

    background-size: 14px 14px !important;
}

[data-testid="stHeader"] {
    background: transparent !important;
}

[data-testid="stMainBlockContainer"] {
    max-width: 100% !important;
    padding-top: 0 !important;
}
</style>
""", unsafe_allow_html=True)


# 2. Locate project files
APP_DIR = Path(__file__).resolve().parent

if str(APP_DIR) not in sys.path:
    sys.path.insert(0, str(APP_DIR))

from modules.transcription import transcribe_audio


RECORDER_DIR = APP_DIR / "components" / "audio_recorder"

HTML_FILE = RECORDER_DIR / "index.html"
CSS_FILE = RECORDER_DIR / "styles.css"
JS_FILE = RECORDER_DIR / "recorder.js"


# 3. Verify frontend files
for file_path in [HTML_FILE, CSS_FILE, JS_FILE]:
    if not file_path.exists():
        st.error(f"Missing file: {file_path}")
        st.stop()


# 4. Read the frontend files
HTML = HTML_FILE.read_text(encoding="utf-8")
CSS = CSS_FILE.read_text(encoding="utf-8")
JS = JS_FILE.read_text(encoding="utf-8")


# 5. Register the custom component
audio_recorder = st.components.v2.component(
    name="speech_to_text_recorder",
    html=HTML,
    css=CSS,
    js=JS
)


# 6. Initialise application state
st.session_state.setdefault("recording_bytes", None)
st.session_state.setdefault(
    "recording_file_name",
    "recording.webm"
)
st.session_state.setdefault("recording_mime_type", "audio/webm")
st.session_state.setdefault("recording_duration", 0.0)
st.session_state.setdefault("transcription_result", None)


# 7. Send transcript data to the Stitch interface
result = audio_recorder(
    key="main_audio_recorder",
    width="stretch",

    data={
        "transcription": st.session_state.transcription_result
    },

    on_clear_requested_change=lambda: None,
    on_recording_ready_change=lambda: None,
    on_audio_uploaded_change=lambda: None,
    on_transcribe_requested_change=lambda: None
)


# 8. Receive recorded audio from JavaScript
recording_data = getattr(result, "recording_ready", None)

if recording_data:

    try:
        audio_base64 = recording_data["dataBase64"]

        audio_bytes = base64.b64decode(
            audio_base64,
            validate=True
        )

        if not audio_bytes:
            raise ValueError("The recording is empty.")

        st.session_state.recording_bytes = audio_bytes

        st.session_state.recording_mime_type = (
            recording_data.get("mimeType", "audio/webm")
        )

        st.session_state.recording_duration = float(
            recording_data.get("durationSeconds", 0)
        )

        # Clear previous transcript for a new recording
        st.session_state.transcription_result = None

    except Exception as error:
        st.error(f"Could not receive recording: {error}")
# Receive uploaded audio from JavaScript
uploaded_data = getattr(result, "audio_uploaded", None)

if uploaded_data:

    try:
        audio_bytes = base64.b64decode(
            uploaded_data["dataBase64"],
            validate=True
        )

        if not audio_bytes:
            raise ValueError("The uploaded file is empty.")

        st.session_state.recording_bytes = audio_bytes

        st.session_state.recording_mime_type = (
            uploaded_data.get("mimeType") or "application/octet-stream"
        )

        st.session_state.recording_duration = 0.0

        st.session_state.transcription_result = None

        st.session_state.recording_file_name = (
            uploaded_data.get("fileName", "uploaded_audio")
        )

        st.success(
            f"Uploaded successfully: "
            f"{st.session_state.recording_file_name}"
        )

    except Exception as error:
        st.error(f"Could not receive uploaded audio: {error}")

# Handle Clear button event
clear_requested = getattr(
    result,
    "clear_requested",
    None
)

if clear_requested:

    # Clear stored recording
    st.session_state.recording_bytes = None
    st.session_state.recording_mime_type = "audio/webm"
    st.session_state.recording_duration = 0.0

    # Clear uploaded filename
    st.session_state.recording_file_name = "recording.webm"

    # Clear transcription
    st.session_state.transcription_result = None

    # Refresh the component with empty data
    st.rerun()
# 9. Handle Transcribe Audio event
transcribe_requested = getattr(
    result,
    "transcribe_requested",
    None
)

if transcribe_requested:

    if not st.session_state.recording_bytes:

        st.error("Please record audio before transcribing.")

    else:

        audio_path = None

        try:
            audio_bytes = st.session_state.recording_bytes
            mime_type = st.session_state.recording_mime_type.lower()

            # Select the temporary file extension
            # Preserve the original uploaded audio extension
            file_name = st.session_state.get(
                "recording_file_name",
                "recording.webm"
            )

            suffix = Path(file_name).suffix.lower()

            allowed_extensions = {
                ".wav", ".mp3", ".m4a",
                ".flac", ".ogg", ".webm", ".mp4"
            }

            # Fall back to detecting the format from MIME type
            if suffix not in allowed_extensions:

                if "mpeg" in mime_type:
                    suffix = ".mp3"
                elif "mp4" in mime_type:
                    suffix = ".m4a"
                elif "wav" in mime_type:
                    suffix = ".wav"
                elif "flac" in mime_type:
                    suffix = ".flac"
                elif "ogg" in mime_type:
                    suffix = ".ogg"
                else:
                    suffix = ".webm"

            # Save audio temporarily
            with tempfile.NamedTemporaryFile(
                delete=False,
                suffix=suffix
            ) as temp_audio:

                temp_audio.write(audio_bytes)
                audio_path = temp_audio.name

            # Run Faster-Whisper
            with st.spinner("Transcribing your recording..."):

                transcription = transcribe_audio(audio_path)

            # Store the transcription
            st.session_state.transcription_result = transcription

            # Rerun so the updated transcript reaches the component
            st.rerun()

        except Exception as error:

            st.error(f"Transcription failed: {error}")

        finally:

            if audio_path and Path(audio_path).exists():
                Path(audio_path).unlink()


# No separate transcript output below the component.
# The JavaScript frontend displays it in the right-hand panel.
