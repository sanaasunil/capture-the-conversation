# MakeyTranscript

**Challenge:** Week 1
**Team:** Sana Sunil · **City:** Kochi

## The problem

Transcribing conversations, lectures and meetings manually can be time-consuming. Cloud-based transcription services can also raise privacy concerns when recordings contain personal or confidential information.

**MakeyTranscript** is a locally running, AI-powered speech-to-text application that converts recorded speech into editable text.

Users can record audio directly through their microphone or upload an existing audio file. The application processes the audio using Faster-Whisper and generates a transcript with sentence-level timestamps.

The aim is to provide a practical transcription tool that can run on a personal computer without relying on an external transcription API.

## Demo (video link + photos)

**Application screenshots**

The following screenshots will be included in the `media/screenshots/` directory:

- Application interface and two-column layout.
- Microphone recording with consent confirmation.
- Audio upload and playback.
- Generated timestamped transcript.
- Transcript copy and download functionality.

**Demonstration video:** To be added before final submission.

The demonstration will show the complete workflow, from recording or uploading audio to generating and exporting a transcript.

*Reviewer-only proof videos will be shared separately and will not be uploaded to this public repository.*

## How it works (diagram)

The application uses a browser-based frontend connected to a locally running Python backend.

```mermaid
flowchart TD
    A["User"] --> B["Streamlit Interface"]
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
6. The transcript is displayed in the results panel.
7. Users can edit, copy and download the generated transcript.

## Bill of materials (part | qty | ₹ | link)

This is a software-only project. No additional electronic components or physical hardware were required.

| Part / Resource               | Qty |      Cost (₹) | Source                                                |
| ----------------------------- | --: | ------------: | ----------------------------------------------------- |
| Development laptop (existing) |   1 | ₹0 additional | Existing hardware                                     |
| Python 3.12                   |   1 |            ₹0 | [Python](https://www.python.org/)                     |
| Streamlit 1.69.0              |   1 |            ₹0 | [Streamlit](https://streamlit.io/)                    |
| Faster-Whisper 1.2.1          |   1 |            ₹0 | [GitHub](https://github.com/SYSTRAN/faster-whisper)   |
| PyAV 18.1.1                   |   1 |            ₹0 | [PyAV](https://github.com/PyAV-Org/PyAV)              |
| CTranslate2 4.9.5             |   1 |            ₹0 | [CTranslate2](https://github.com/OpenNMT/CTranslate2) |

**Total additional hardware and software acquisition cost: ₹0.**

The development laptop was already available. The cost calculation excludes existing equipment, internet usage and any optional paid subscriptions.

## Build steps

### 1. Development environment

- Installed Python 3.12.
- Created a dedicated Python virtual environment.
- Installed Faster-Whisper and Streamlit.
- Verified that the required libraries could be imported successfully.

### 2. AI transcription setup

- Selected the Whisper `base.en` model through Faster-Whisper.
- Configured CPU inference with INT8 computation.
- Used two CPU threads for inference.
- Tested the model using a sample audio recording.
- Verified that local transcription worked.

### 3. User interface

- Created the initial interface design using Google Stitch.
- Exported the design and integrated it into Streamlit.
- Used HTML for interface structure and CSS for styling.
- Created a two-column workspace for audio input and transcript results.

### 4. Audio recording

- Implemented browser-based microphone access using JavaScript.
- Added a participant consent confirmation.
- Implemented recording controls: Start, Pause, Resume and Stop.
- Added a recording timer and waveform visualisation.
- Implemented audio playback after recording.
- Connected the browser recorder to the Python backend.

### 5. Transcription and transcript management

- Connected recorded and uploaded audio to Faster-Whisper.
- Implemented sentence-level timestamps.
- Displayed the generated transcript in the right-hand results panel.
- Added an editable transcript area.
- Implemented Copy Text and Download Transcript.
- Added Clear functionality to reset the recording and transcript.

### 6. Testing

- Tested microphone recording.
- Tested audio transfer from the browser to Python.
- Tested speech transcription and timestamp generation.
- Tested the transcript editor, copy and download controls.
- Tested clearing the recording and transcript.

### 7. Screenshots and build documentation

Application screenshots and publicly shareable demonstration material will be added to the repository before final submission.

## Code and files

The project source code and frontend assets are organised as follows:

```text
Capture-the-Conversation/
│
├── README.md
├── requirements.txt
├── .gitignore
├── LICENSE
│
├── .streamlit/
│   └── config.toml
│
├── v2/
│   ├── app.py
│   │
│   ├── modules/
│   │   └── transcription.py
│   │
│   └── components/
│       └── audio_recorder/
│           ├── index.html
│           ├── styles.css
│           └── recorder.js
│
└── media/
    └── screenshots/
```

**Main technologies**

- **Python:** Application logic and backend processing.
- **Streamlit:** Application interface.
- **Faster-Whisper:** Speech recognition.
- **CTranslate2:** Efficient AI model inference.
- **PyAV:** Audio decoding.
- **JavaScript:** Microphone recording and waveform visualisation.
- **HTML and CSS:** Frontend structure and styling.

**Dependencies:** Refer to `requirements.txt` for the pinned Python package versions.

**Source code:** The GitHub repository link will be added after publication.

## Proof it works (keep reviewer-only proof video out of this repo)

The application has been developed and tested locally.

Evidence to include in the public repository:

- Screenshot of the completed application interface.
- Screenshot of microphone recording and audio playback.
- Screenshot of a successful transcription with timestamps.
- Screenshot of audio upload.
- Screenshot showing transcript copy and download functionality.

A public demonstration video will show the application being used from audio input through transcript generation and export.

**Privacy and consent:** Appropriate permission should be obtained from all participants before recording conversations. Private voice recordings and personal transcripts will not be committed to the public repository.

Reviewer-only proof videos will be kept separate and shared through the submission channel where required.

## What I learned

During development, I worked through several technical challenges:

- Connecting a browser-based interface with a Python backend.
- Accessing microphone input through browser JavaScript.
- Capturing and transferring audio between JavaScript and Python.
- Handling different audio formats.
- Running speech recognition locally using Faster-Whisper and CTranslate2.
- Generating and displaying timestamps alongside recognised speech.
- Maintaining synchronisation between frontend component state and Python application state.
- Debugging dependency compatibility, indentation issues and frontend integration errors.

One of the main lessons was that building an AI-powered application involves much more than integrating an AI model. Audio capture, file handling, application state, user experience, testing and error handling are equally important.

The project also demonstrated how AI-assisted development tools can help with planning and implementation, while requiring the developer to integrate, understand and test the resulting code.

## Credits and AI use

### AI models used in the application

- **Whisper `base.en` model:** Used for English speech recognition through Faster-Whisper. The model runs locally through the CTranslate2 inference engine.

### AI tools used during development

- **ChatGPT (OpenAI):** Used for technical explanations, development planning, Python and JavaScript code assistance, debugging, problem-solving and documentation.
- **Google Stitch:** Used to generate the initial application interface and screen layouts. The exported design was subsequently integrated and adapted for the application.

### Libraries and software

- [Faster-Whisper](https://github.com/SYSTRAN/faster-whisper)
- [CTranslate2](https://github.com/OpenNMT/CTranslate2)
- [Streamlit](https://streamlit.io/)
- [PyAV](https://github.com/PyAV-Org/PyAV)
- [Python](https://www.python.org/)

**AI use disclosure:** AI tools assisted with interface design, programming guidance, code generation assistance, debugging and documentation. The application was assembled, integrated and tested during development. ChatGPT was used as a development assistant; it is not part of the application's runtime transcription pipeline.

## Project status

The core audio recording, audio upload and transcription workflow has been implemented locally. Timestamped transcript generation, editing, copying, downloading and clearing have also been implemented and tested.

The current finalisation work focuses on source-code publication, documentation, application packaging and testing the installer so that another user can install and run the tool independently.
