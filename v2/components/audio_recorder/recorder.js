export default function (component) {
    const { parentElement, setTriggerValue, data } = component;

    // 1. Connect JavaScript to the Stitch HTML elements
    const $ = (id) => parentElement.querySelector(`#${id}`);

    const consent = $("consent-checkbox");
    const startBtn = $("start-button");
    const pauseBtn = $("pause-button");
    const stopBtn = $("stop-button");
    const transcribeBtn = $("transcribe-button");
    // Transcript action buttons
    const copyTranscriptBtn = $("copy-transcript-button");
    const downloadTranscriptBtn = $("download-transcript-button");
    const clearBtn = $("clear-button");

    // Audio upload elements
const uploadTab = $("upload-tab");
const recordTab = $("record-tab");
const audioFileInput = $("audio-file-input");

    const status = $("recording-status");
    const recordingLabel = $("recording-label");
    const liveLabel = $("recording-live-label");
    const recordingDot = $("recording-dot");
    const timer = $("recording-timer");

    const canvas = $("waveform-canvas");
    const placeholder = $("waveform-placeholder");
    const levelLabel = $("audio-level-label");
    const errorBox = $("recorder-error");

    // Transcript panel elements
const transcriptEmpty = $("transcript-empty");
const transcriptContent = $("transcript-content");
const transcriptStatus = $("transcript-status");
const transcriptWordCount = $("transcript-word-count");
const transcriptDuration = $("transcript-duration");
const transcriptEditor = $("transcript-editor");

    // 2. Check that the required HTML elements exist
    const requiredElements = {
        consent,
        startBtn,
        pauseBtn,
        stopBtn,
        transcribeBtn,
        status,
        recordingLabel,
        liveLabel,
        recordingDot,
        timer,
        canvas,
        placeholder,
        levelLabel,
        errorBox
    };

    for (const [name, element] of Object.entries(requiredElements)) {
        if (!element) {
            throw new Error(`Recorder HTML element is missing: ${name}`);
        }
    }

    // 3. Recording variables
    let mediaStream = null;
    let mediaRecorder = null;
    let audioContext = null;
    let analyser = null;

    let animationFrame = null;
    let timerInterval = null;

    let audioChunks = [];
    let audioURL = null;

    let elapsed = 0;
    let startedAt = 0;

    let isRecording = false;
    let isPaused = false;
    let isStarting = false;
    let hasRecording = false;

    // Display transcription inside the right-hand panel
function formatTranscriptTime(seconds) {
    const total = Math.floor(Number(seconds) || 0);

    const minutes = Math.floor(total / 60);
    const remaining = total % 60;

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(remaining).padStart(2, "0")
    );
}

function renderTranscript(transcription) {
    if (!transcription) {
        transcriptEmpty.hidden = false;
        transcriptContent.hidden = true;
        transcriptStatus.textContent = "WAITING FOR AUDIO";
        copyTranscriptBtn.disabled = true;
        downloadTranscriptBtn.disabled = true;
        return;
    }

    const text = transcription.text || "";
    const segments = transcription.segments || [];

    transcriptEmpty.hidden = true;
    transcriptContent.hidden = false;

    transcriptStatus.textContent = "TRANSCRIPTION COMPLETE";

    const wordCount = text.trim()
        ? text.trim().split(/\s+/).length
        : 0;

    transcriptWordCount.textContent = `${wordCount} words`;

    transcriptDuration.textContent =
        formatTranscriptTime(transcription.duration);

    // Show timestamps alongside each sentence
    const timestampedText = segments.map(segment => {
        const start = formatTranscriptTime(segment.start);
        const end = formatTranscriptTime(segment.end);

        return `[${start} – ${end}] ${segment.text}`;
    }).join("\n\n");

    transcriptEditor.textContent =
        timestampedText || text;
    copyTranscriptBtn.disabled = false;
    downloadTranscriptBtn.disabled = false;
}
// Copy the timestamped transcript
async function copyTranscript() {
    const text = transcriptEditor.innerText.trim();

    if (!text) {
        showError("There is no transcript to copy.");
        return;
    }

    try {
        await navigator.clipboard.writeText(text);

        const originalHTML = copyTranscriptBtn.innerHTML;

        copyTranscriptBtn.innerHTML = "✓ &nbsp; Copied!";

        setTimeout(() => {
            copyTranscriptBtn.innerHTML = originalHTML;
        }, 2000);

    } catch (error) {
        showError("Could not copy transcript: " + error.message);
    }
}


// Download the timestamped transcript
function downloadTranscript() {
    const text = transcriptEditor.innerText.trim();

    if (!text) {
        showError("There is no transcript to download.");
        return;
    }

    const blob = new Blob(
        [text],
        { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "speech_transcript.txt";

    parentElement.appendChild(link);

    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}
// Clear recording and transcript
function clearRecording() {

    // Don't clear while recording is active
    if (isRecording || isStarting) {
        showError("Stop the recording before clearing.");
        return;
    }

    // Reset recording data
    hasRecording = false;
    audioChunks = [];
    elapsed = 0;

    // Reset timer and status
    timer.textContent = "00:00";
    updateStatus("READY TO RECORD");

    levelLabel.textContent = "Waiting for audio";
    placeholder.style.display = "flex";

    // Clear waveform
    const context = canvas.getContext("2d");
    context.clearRect(0, 0, canvas.width, canvas.height);

    // Remove audio preview
    const preview = $("recording-preview");
    if (preview) preview.remove();

    // Remove uploaded filename
    const fileInfo = $("uploaded-file-info");
    if (fileInfo) fileInfo.remove();

    // Remove previous audio URL
    if (audioURL) {
        URL.revokeObjectURL(audioURL);
        audioURL = null;
    }

    // Reset consent for the next recording
    consent.checked = false;

    // Clear transcript
    renderTranscript(null);

    clearError();
    updateButtons();

    // Tell Python to clear its stored recording and transcript
    setTriggerValue("clear_requested", true);
}

    // 4. Update the interface status
    function updateStatus(value) {
        status.textContent = value;
        recordingLabel.textContent = value;
        liveLabel.textContent = value.toUpperCase();

        recordingDot.style.background =
            value === "Recording" ? "#e04444" :
            value === "Paused" ? "#d5a900" :
            value === "Completed" ? "#16a34a" :
            "#bdbdbd";
    }

    function showError(message) {
        errorBox.textContent = message;
        errorBox.hidden = false;
    }

    function clearError() {
        errorBox.textContent = "";
        errorBox.hidden = true;
    }

    // 5. Control button states
    function updateButtons() {
        startBtn.disabled =
            !consent.checked || isRecording || isStarting;

        pauseBtn.disabled = !isRecording;
        stopBtn.disabled = !isRecording;

        transcribeBtn.disabled =
            !hasRecording || isRecording || isStarting;

        pauseBtn.textContent = isPaused ? "▶ Resume" : "Ⅱ Pause";
    }

    // 6. Recording timer
    function formatTime(milliseconds) {
        const seconds = Math.floor(milliseconds / 1000);

        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return (
            String(minutes).padStart(2, "0") +
            ":" +
            String(remainingSeconds).padStart(2, "0")
        );
    }

    function updateTimer() {
        timer.textContent = formatTime(
            elapsed + Date.now() - startedAt
        );
    }

    function startTimer() {
        startedAt = Date.now();

        clearInterval(timerInterval);

        timerInterval = setInterval(updateTimer, 250);
    }

    function pauseTimer() {
        elapsed += Date.now() - startedAt;

        clearInterval(timerInterval);
        timerInterval = null;

        updateTimer();
    }

    // 7. Draw the live microphone waveform
    function drawWaveform() {
        if (!analyser || !isRecording || isPaused) {
            return;
        }

        const context = canvas.getContext("2d");

        const width = canvas.width;
        const height = canvas.height;

        const data = new Uint8Array(analyser.fftSize);

        analyser.getByteTimeDomainData(data);

        context.clearRect(0, 0, width, height);

        context.beginPath();

        context.lineWidth = 3;
        context.strokeStyle = "#d5a900";

        const sliceWidth = width / data.length;

        let x = 0;

        for (let i = 0; i < data.length; i++) {
            const value = data[i] / 128;
            const y = (value * height) / 2;

            if (i === 0) {
                context.moveTo(x, y);
            } else {
                context.lineTo(x, y);
            }

            x += sliceWidth;
        }

        context.stroke();

        animationFrame = requestAnimationFrame(drawWaveform);
    }

    // 8. Release microphone and audio resources
    function cleanupAudio() {
        if (animationFrame !== null) {
            cancelAnimationFrame(animationFrame);
            animationFrame = null;
        }

        if (timerInterval !== null) {
            clearInterval(timerInterval);
            timerInterval = null;
        }

        if (mediaStream) {
            mediaStream.getTracks().forEach(track => {
                track.stop();
            });

            mediaStream = null;
        }

        if (audioContext && audioContext.state !== "closed") {
            audioContext.close().catch(console.warn);
            audioContext = null;
        }

        analyser = null;
    }

    // 9. Display audio playback after recording
    function showPlayback(blob) {
        const oldPreview = $("recording-preview");

        if (oldPreview) {
            oldPreview.remove();
        }

        if (audioURL) {
            URL.revokeObjectURL(audioURL);
        }

        audioURL = URL.createObjectURL(blob);

        const preview = document.createElement("div");

        preview.id = "recording-preview";
        preview.style.marginTop = "16px";

        const heading = document.createElement("p");

        heading.textContent = "RECORDING PREVIEW";
        heading.style.fontWeight = "bold";

        const player = document.createElement("audio");

        player.controls = true;
        player.src = audioURL;
        player.style.width = "100%";

        preview.append(heading, player);

        transcribeBtn.insertAdjacentElement(
            "beforebegin",
            preview
        );
    }

    // 10. Start microphone recording
    async function startRecording() {
        clearError();

        if (!consent.checked) {
            showError(
                "Please confirm participant consent before recording."
            );

            return;
        }

        if (
            !navigator.mediaDevices?.getUserMedia ||
            typeof MediaRecorder === "undefined"
        ) {
            showError(
                "Your browser does not support microphone recording."
            );

            return;
        }

        isStarting = true;
        hasRecording = false;

        updateButtons();

        try {
            // Request microphone permission
            mediaStream = await navigator.mediaDevices.getUserMedia({
                audio: true
            });

            // Prepare audio analysis
            audioContext = new AudioContext();

            const source = audioContext.createMediaStreamSource(
                mediaStream
            );

            analyser = audioContext.createAnalyser();
            analyser.fftSize = 2048;

            source.connect(analyser);

            await audioContext.resume();

            // Detect a browser-supported recording format
            const supportedTypes = [
                "audio/webm;codecs=opus",
                "audio/webm",
                "audio/mp4"
            ];

            const mimeType = supportedTypes.find(type =>
                MediaRecorder.isTypeSupported(type)
            );

            mediaRecorder = mimeType
                ? new MediaRecorder(mediaStream, { mimeType })
                : new MediaRecorder(mediaStream);

            // Reset previous recording data
            audioChunks = [];
            elapsed = 0;

            isPaused = false;
            isRecording = true;

            const oldPreview = $("recording-preview");

            if (oldPreview) {
                oldPreview.remove();
            }

            if (audioURL) {
                URL.revokeObjectURL(audioURL);
                audioURL = null;
            }

            // Collect audio chunks
            mediaRecorder.ondataavailable = event => {
                if (event.data && event.data.size > 0) {
                    audioChunks.push(event.data);
                }
            };

            // Handle completed recording
            mediaRecorder.onstop = async () => {
                const blob = new Blob(audioChunks, {
                    type: mediaRecorder.mimeType || "audio/webm"
                });

                // Don't accept an empty recording
                if (!blob.size) {
                    showError(
                        "The recording is empty. Please try again."
                    );

                    cleanupAudio();

                    isRecording = false;
                    isPaused = false;
                    isStarting = false;
                    hasRecording = false;

                    updateButtons();

                    return;
                }

                showPlayback(blob);

                try {
                    // Convert audio to Base64
                    const dataURL = await new Promise(
                        (resolve, reject) => {
                            const reader = new FileReader();

                            reader.onload = () => {
                                resolve(reader.result);
                            };

                            reader.onerror = () => {
                                reject(
                                    new Error(
                                        "Could not read recorded audio."
                                    )
                                );
                            };

                            reader.readAsDataURL(blob);
                        }
                    );

                    const base64Audio = dataURL.split(",")[1];

                    // Send recording to Streamlit
                    setTriggerValue("recording_ready", {
                        mimeType: blob.type,
                        dataBase64: base64Audio,
                        durationSeconds: Number(
                            (elapsed / 1000).toFixed(2)
                        )
                    });

                    // Recording is ready for transcription
                    hasRecording = true;

                } catch (error) {
                    hasRecording = false;

                    showError(
                        "Could not transfer audio: " + error.message
                    );
                }

                cleanupAudio();

                updateStatus(
                    hasRecording ? "Completed" : "Transfer failed"
                );

                levelLabel.textContent = hasRecording
                    ? "Recording completed"
                    : "Audio transfer failed";

                placeholder.style.display = "flex";

                isRecording = false;
                isPaused = false;
                isStarting = false;

                updateButtons();
            };

            // Start recording
            mediaRecorder.start(250);

            isStarting = false;

            updateStatus("Recording");

            levelLabel.textContent = "Microphone active";
            placeholder.style.display = "none";

            startTimer();
            drawWaveform();

            updateButtons();

        } catch (error) {
            cleanupAudio();

            isRecording = false;
            isPaused = false;
            isStarting = false;
            hasRecording = false;

            updateStatus("READY TO RECORD");

            levelLabel.textContent = "Microphone not active";

            updateButtons();

            showError(
                "Could not access microphone: " + error.message
            );
        }
    }

    // 11. Pause and resume recording
    function togglePause() {
        if (!mediaRecorder || !isRecording) {
            return;
        }

        if (!isPaused) {
            mediaRecorder.pause();

            isPaused = true;

            pauseTimer();

            updateStatus("Paused");

            if (animationFrame !== null) {
                cancelAnimationFrame(animationFrame);
                animationFrame = null;
            }

            levelLabel.textContent = "Recording paused";

        } else {
            mediaRecorder.resume();

            isPaused = false;

            startTimer();
            drawWaveform();

            updateStatus("Recording");

            levelLabel.textContent = "Microphone active";
        }

        updateButtons();
    }

    // 12. Stop recording
    function stopRecording() {
        if (!mediaRecorder || !isRecording) {
            return;
        }

        if (!isPaused) {
            pauseTimer();
        }

        isRecording = false;
        isPaused = false;

        mediaRecorder.stop();

        updateButtons();
    }
// Upload an existing audio file
async function uploadAudioFile(file) {
    clearError();

    if (!file) return;

    // Check supported file formats
    const allowedExtensions = [
        ".wav", ".mp3", ".m4a",
        ".flac", ".ogg", ".webm", ".mp4"
    ];

    const extension = file.name
        .slice(file.name.lastIndexOf("."))
        .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
        showError("Unsupported audio format.");
        return;
    }

    // Keep initial uploads manageable
    if (file.size > 25 * 1024 * 1024) {
        showError("Please upload an audio file smaller than 25 MB.");
        return;
    }

    try {
        updateStatus("Processing file");
        levelLabel.textContent = "Preparing audio...";
        transcribeBtn.disabled = true;

        // Convert the audio file into Base64
        const dataURL = await new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(
                new Error("Could not read the audio file.")
            );

            reader.readAsDataURL(file);
        });

        const base64Audio = dataURL.split(",")[1];

        // Display filename and playback preview
        showPlayback(file);

        const existingInfo = $("uploaded-file-info");

        if (existingInfo) existingInfo.remove();

        const fileInfo = document.createElement("p");
        fileInfo.id = "uploaded-file-info";
        fileInfo.textContent =
            `${file.name} · ${(file.size / (1024 * 1024)).toFixed(2)} MB`;

        fileInfo.style.fontSize = "13px";

        audioFileInput.insertAdjacentElement("afterend", fileInfo);

        // Send file to Python through Streamlit
        setTriggerValue("audio_uploaded", {
            fileName: file.name,
            mimeType: file.type || "",
            sizeBytes: file.size,
            dataBase64: base64Audio
        });

        hasRecording = true;

        updateStatus("Completed");
        levelLabel.textContent = "Audio file ready";
        placeholder.style.display = "none";

        updateButtons();

    } catch (error) {
        hasRecording = false;
        updateButtons();

        updateStatus("Upload failed");
        showError("Could not upload audio: " + error.message);
    }
}

// Open the file picker
uploadTab.addEventListener("click", () => {
    audioFileInput.click();
});

// Process the selected file
audioFileInput.addEventListener("change", () => {
    const file = audioFileInput.files?.[0];

    if (file) {
        uploadAudioFile(file);
    }
});

// Switch back to recording mode
recordTab.addEventListener("click", () => {
    uploadTab.classList.remove("selected");
    recordTab.classList.add("selected");
});
    // 13. Send Transcribe button event to Python
    function requestTranscription() {
        if (!hasRecording) {
            showError("Please record audio before transcribing.");
            return;
        }

        if (isRecording || isStarting) {
            return;
        }

        clearError();

        setTriggerValue("transcribe_requested", true);
    }

    // 14. Connect the HTML buttons
    // Copy the timestamped transcript
async function copyTranscript() {
    const text = transcriptEditor.innerText.trim();

    if (!text) {
        showError("There is no transcript to copy.");
        return;
    }

    try {
        await navigator.clipboard.writeText(text);

        const originalHTML = copyTranscriptBtn.innerHTML;

        copyTranscriptBtn.innerHTML = "✓ &nbsp; Copied!";

        setTimeout(() => {
            copyTranscriptBtn.innerHTML = originalHTML;
        }, 2000);

    } catch (error) {
        showError("Could not copy transcript: " + error.message);
    }
}
    consent.addEventListener("change", () => {
        clearError();
        updateButtons();
    });

    startBtn.addEventListener("click", startRecording);

    pauseBtn.addEventListener("click", togglePause);

    stopBtn.addEventListener("click", stopRecording);

    transcribeBtn.addEventListener(
        "click",
        requestTranscription
    );
    copyTranscriptBtn.addEventListener(
    "click",
    copyTranscript
);

downloadTranscriptBtn.addEventListener(
    "click",
    downloadTranscript
);

clearBtn.addEventListener(
    "click",
    clearRecording
);

    // 15. Initialise the interface
updateStatus("READY TO RECORD");

renderTranscript(data?.transcription);

updateButtons();

    // 16. Clean up when component is removed
    return () => {
        if (
            mediaRecorder &&
            mediaRecorder.state !== "inactive"
        ) {
            mediaRecorder.stop();
        }

        cleanupAudio();

        if (audioURL) {
            URL.revokeObjectURL(audioURL);
            audioURL = null;
        }
    };
}