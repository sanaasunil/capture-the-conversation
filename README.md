# Capture the Conversation

**Challenge:** Week 1  
**Team:** Sana Sunil · **City:** Kochi

A locally running speech-to-text application that records or imports audio and converts speech into editable, timestamped text using Faster-Whisper.

[View source code](https://github.com/sanaasunil/capture-the-conversation) · [View releases and installer](https://github.com/sanaasunil/capture-the-conversation/releases)

## The problem

Transcribing conversations, lectures and meetings manually can be time-consuming. Cloud-based transcription services may also raise privacy concerns when recordings contain personal or confidential information.

**Capture the Conversation** is a local speech-to-text application designed to make transcription more accessible. Users can record audio through their microphone or upload an existing audio file. The application processes the audio using Faster-Whisper and generates an editable transcript with sentence-level timestamps.

The goal is to provide a practical transcription tool that can run on a personal Windows computer without relying on an external transcription API.

## Demo (video link + photos)

**Application screenshots**

Screenshots will be added to `media/screenshots/`:

- Main application interface.
- Microphone recording with participant consent confirmation.
- Audio upload and playback.
- Generated transcript with timestamps.
- Transcript editing and export.

**Demonstration video:** To be added before submission.

The demonstration will cover the complete workflow, from recording or uploading audio to generating and exporting a transcript.

Reviewer-only proof videos will be shared separately through the challenge submission channel and will not be uploaded to this public repository.

## How it works (diagram)

The application uses a browser-based frontend connected to a locally running Python backend. Speech recognition runs locally using the bundled Whisper model.

```mermaid
flowchart TD
    A["User"] --> B["Application Interface"]
    B --> C["Microphone Recording"]
    B --> D["Audio File Upload"]
    C --> E["JavaScript Audio Capture"]
    D --> F["Uploaded Audio"]
    E --> G["Local Python Backend"]
    F --> G
    G --> H["Faster-Whisper"]
    H --> I["CTranslate2 Inference"]
    I --> J["Timestamped Transcript"]
    J --> K["Editable Transcript"]
    K --> L["Copy / Download"]
```

**Processing workflow**

1. The user confirms participant consent before starting microphone recording, or selects an existing audio file.
2. JavaScript captures microphone audio or reads the selected file.
3. The audio is transferred to the local Python application.
4. Faster-Whisper processes the audio using the locally available Whisper model.
5. The application generates recognised text with sentence-level timestamps.
6. The transcript is displayed in the results panel, where it can be edited.
7. Users can copy or download the transcript.

## Bill of materials (part | qty | ₹ | link)

This is a software-only project. No additional electronic components or physical hardware were required.

| Part / Resource | Qty | Cost (₹) | Source |
|---|---:|---:|---|
| Development laptop (existing) | 1 | ₹0 additional | Existing hardware |
| Python 3.12 | 1 | ₹0 | [Python](https://www.python.org/) |
| Streamlit 1.69.0 | 1 | ₹0 | [Streamlit](https://streamlit.io/) |
| Faster-Whisper 1.2.1 | 1 | ₹0 | [GitHub](https://github.com/SYSTRAN/faster-whisper) |
| PyAV 18.1.1 | 1 | ₹0 | [PyAV](https://github.com/PyAV-Org/PyAV) |
| CTranslate2 4.9.5 | 1 | ₹0 | [CTranslate2](https://github.com/OpenNMT/CTranslate2) |

**Total additional hardware and software acquisition cost: ₹0.**

The development laptop was already available. This calculation excludes existing equipment, internet usage and optional paid subscriptions.

## Build steps

### 1. Development environment

- Installed Python 3.12.
- Created a dedicated Python virtual environment.
- Installed the required application dependencies.
- Verified the application in a clean environment.

### 2. AI transcription setup

- Selected the English Whisper `base.en` model through Faster-Whisper.
- Configured CPU inference with INT8 computation and two CPU threads.
- Tested transcription using sample audio.
- Bundled the local model for the Windows application build.

### 3. User interface

- Created the initial interface design using Google Stitch.
- Integrated and adapted the exported design for Streamlit.
- Used HTML for interface structure and CSS for styling.
- Created a two-column workspace for audio input and transcript results.

### 4. Audio recording

- Implemented browser-based microphone access using JavaScript.
- Added participant consent confirmation.
- Implemented Start, Pause, Resume and Stop controls.
- Added a recording timer and live waveform visualisation.
- Added audio playback after recording.

### 5. Transcription and transcript management

- Connected recorded and uploaded audio to Faster-Whisper.
- Implemented sentence-level timestamps.
- Displayed the generated transcript in the results panel.
- Added an editable transcript area.
- Implemented Copy Text, Download Transcript and Clear.

### 6. Packaging and testing

- Used PyInstaller to package the Python application and dependencies.
- Used Inno Setup to create a Windows installer.
- Included the local Whisper model in the packaged application.
- Tested the installed application on the development Windows machine.
- Verified audio upload, microphone recording, transcription and transcript management features.

## Code and files

The project is organised as follows:

```text
Capture-the-Conversation/
│
├── README.md
├── LICENSE
├── requirements.txt
├── .gitignore
├── launcher.py
├── installer.iss
│
├── .streamlit/
│   └── config.toml
│
├── v2/
│   ├── app.py
│   ├── modules/
│   │   └── transcription.py
│   └── components/
│       └── audio_recorder/
│           ├── index.html
│           ├── styles.css
│           └── recorder.js
│
├── models/                 # Local model files; excluded from Git
└── media/
    └── screenshots/
```

**Main technologies**

- **Python:** Application logic and backend processing.
- **Streamlit:** Application interface and local server.
- **Faster-Whisper:** Speech recognition.
- **CTranslate2:** Efficient model inference.
- **PyAV:** Audio decoding.
- **JavaScript:** Microphone recording, audio transfer and waveform visualisation.
- **HTML and CSS:** Frontend structure and styling.
- **PyInstaller:** Application packaging.
- **Inno Setup:** Windows installer creation.

**Dependencies:** See `requirements.txt` for the pinned Python runtime packages.

**Source code:** [GitHub repository](https://github.com/sanaasunil/capture-the-conversation).

## Running from source

The application is developed for Windows with Python 3.12.

1. Clone the repository.
2. Create and install the Python environment:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

3. Download and copy the Whisper model into `models/base.en`:

```powershell
.\.venv\Scripts\python.exe -c "from faster_whisper.utils import download_model; from pathlib import Path; import shutil; src=Path(download_model('base.en')); dst=Path('models/base.en'); shutil.copytree(src,dst,dirs_exist_ok=True); print(dst)"
```

4. Start the application:

```powershell
.\.venv\Scripts\python.exe -m streamlit run .\v2\app.py
```

The application opens in a web browser and runs locally on the computer.

## Installing the Windows application

A Windows x64 installer is being prepared for publication in the repository's **Releases** section.

The installer bundles the application, its Python dependencies and the Whisper model. The installed application starts a local Streamlit server and opens its interface in the browser.

[Check the GitHub Releases page](https://github.com/sanaasunil/capture-the-conversation/releases).

## Proof it works (keep reviewer-only proof video out of this repo)

The packaged and installed application has been tested on the development Windows machine.

The following workflows were verified:

- Microphone recording with participant consent confirmation.
- Audio file upload.
- Audio playback.
- Speech transcription using the local Whisper model.
- Sentence-level timestamps.
- Transcript editing.
- Copy Text and Download Transcript.
- Clear and reset functionality.

Public screenshots and a demonstration video will be added to this repository before submission.

Reviewer-only proof videos will be kept separate and shared through the challenge submission channel where required.

**Privacy and consent:** Participants should be informed and provide consent before their conversations are recorded. Audio transcription is performed locally using the bundled model; the application does not rely on an external transcription API.

## What I learned

During development, I worked through several technical challenges:

- Connecting a browser-based interface with a Python backend.
- Accessing microphone input through browser JavaScript.
- Capturing and transferring audio between JavaScript and Python.
- Handling different audio formats.
- Running speech recognition locally using Faster-Whisper and CTranslate2.
- Generating and displaying timestamps alongside recognised speech.
- Managing frontend component state and Python application state.
- Debugging dependency compatibility and integration problems.
- Packaging a Python application and creating a Windows installer.

One of the main lessons was that building an AI-powered application involves much more than integrating an AI model. Audio capture, file handling, application state, user experience, testing and packaging are equally important.

## Credits and AI use

### AI model used in the application

- **Whisper `base.en`:** Used for English speech recognition through Faster-Whisper. The model runs locally through the CTranslate2 inference engine.

### AI tools used during development

- **ChatGPT (OpenAI):** Used for technical explanations, development planning, code assistance, debugging, problem-solving and documentation.
- **Google Stitch:** Used to generate the initial application interface design. The exported design was subsequently integrated and adapted for the application.

### Libraries and software

- [Faster-Whisper](https://github.com/SYSTRAN/faster-whisper)
- [CTranslate2](https://github.com/OpenNMT/CTranslate2)
- [Streamlit](https://streamlit.io/)
- [PyAV](https://github.com/PyAV-Org/PyAV)
- [Python](https://www.python.org/)
- [PyInstaller](https://pyinstaller.org/)
- [Inno Setup](https://jrsoftware.org/isinfo.php)

**AI use disclosure:** AI tools assisted with interface design, programming guidance, code assistance, debugging and documentation. The application was assembled, integrated and tested during development. ChatGPT is not part of the application's runtime transcription pipeline.

## Project status

The core application has been implemented, packaged and tested on the development Windows machine. The source code is published in this repository. Final submission preparation includes publishing the installer as a GitHub Release and adding public screenshots and demonstration material.