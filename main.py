from fastapi import FastAPI, UploadFile, File
from fastapi.responses import JSONResponse
from faster_whisper import WhisperModel
from scipy.io.wavfile import write
from datetime import datetime
import sounddevice as sd
import tempfile
import os

app = FastAPI()

# -----------------------------------
# LOAD MODEL ON STARTUP
# -----------------------------------
print("Loading Whisper model...")

model = WhisperModel(
    "small",
    device="cpu",
    compute_type="int8"
)

print("Model loaded")


# -----------------------------------
# SETTINGS
# -----------------------------------
SAMPLE_RATE = 44100


# -----------------------------------
# HOME
# -----------------------------------
@app.get("/")
def home():
    return {
        "message": "EOD Logger API running"
    }


# -----------------------------------
# RECORD FROM MICROPHONE
# -----------------------------------
@app.post("/record")
def record_audio(duration: int = 20):

    audio_file = "eod_log.wav"

    print(f"Recording for {duration} seconds")

    recording = sd.rec(
        int(duration * SAMPLE_RATE),
        samplerate=SAMPLE_RATE,
        channels=1,
        dtype="int16"
    )

    sd.wait()

    write(audio_file, SAMPLE_RATE, recording)

    print("Recording finished")

    # -----------------------------
    # TRANSCRIBE
    # -----------------------------
    segments, info = model.transcribe(audio_file)

    transcript = ""

    for segment in segments:
        transcript += segment.text + " "

    transcript = transcript.strip()

    # -----------------------------
    # SAVE LOG
    # -----------------------------
    today = datetime.now().strftime("%Y-%m-%d")

    log_text = f"""
# {today}

{transcript}

"""

    with open("daily_logs.md", "a", encoding="utf-8") as f:
        f.write(log_text)

    return JSONResponse({
        "status": "success",
        "language": info.language,
        "transcript": transcript
    })


# -----------------------------------
# TRANSCRIBE UPLOADED AUDIO
# -----------------------------------
@app.post("/transcribe")
async def transcribe_audio(file: UploadFile = File(...)):

    with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as temp:
        temp.write(await file.read())
        temp_path = temp.name

    segments, info = model.transcribe(temp_path)

    transcript = ""

    for segment in segments:
        transcript += segment.text + " "

    transcript = transcript.strip()

    os.remove(temp_path)

    return JSONResponse({
        "status": "success",
        "language": info.language,
        "transcript": transcript
    })