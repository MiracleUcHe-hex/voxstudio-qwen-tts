import gc
import io
import os
import shutil
import subprocess
import tempfile
import threading
import time
from typing import Optional

import soundfile as sf
import torch
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

try:
    from qwen_tts import Qwen3TTSModel
    QWEN_TTS_INSTALLED = True
except ImportError:
    Qwen3TTSModel = None
    QWEN_TTS_INSTALLED = False

app = FastAPI(title="VoxStudio Qwen3-TTS Colab Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Generation-Time", "X-Sample-Rate", "X-Model-Used"],
)


def detect_dtype() -> torch.dtype:
    if torch.cuda.is_available():
        if torch.cuda.is_bf16_supported():
            return torch.bfloat16
        return torch.float16
    return torch.float32


class ModelManager:
    """Lazy-loads one Qwen3-TTS checkpoint at a time so Colab T4 VRAM stays safe."""

    def __init__(self) -> None:
        self.lock = threading.Lock()
        self.current_id: Optional[str] = None
        self.model = None
        self.dtype = detect_dtype()
        self.device_map = "cuda:0" if torch.cuda.is_available() else "cpu"

    def get_model(self, model_id: str):
        if not QWEN_TTS_INSTALLED:
            raise RuntimeError("qwen-tts is not installed in this Python environment.")
        if self.current_id == model_id and self.model is not None:
            return self.model

        # Unload previous checkpoint to free VRAM before loading the new one
        if self.model is not None:
            del self.model
            self.model = None
            self.current_id = None
            gc.collect()
            if torch.cuda.is_available():
                torch.cuda.empty_cache()

        print(f"[VoxStudio] Loading {model_id} on {self.device_map} ({self.dtype})...")
        self.model = Qwen3TTSModel.from_pretrained(
            model_id,
            device_map=self.device_map,
            dtype=self.dtype,
        )
        self.current_id = model_id
        print(f"[VoxStudio] Loaded {model_id}")
        return self.model


manager = ModelManager()


class CustomVoiceRequest(BaseModel):
    text: str
    speaker: str = "Aiden"
    language: str = "English"
    instruct: str = ""
    model_size: str = "1.7B"


class VoiceDesignRequest(BaseModel):
    text: str
    instruct: str
    language: str = "English"


def resolve_speaker(model, requested: str) -> str:
    """Match speaker names robustly (e.g. 'Uncle Fu' vs 'Uncle_Fu')."""
    if hasattr(model, "get_supported_speakers"):
        try:
            supported = list(model.get_supported_speakers())
            if requested in supported:
                return requested
            norm_req = requested.lower().replace(" ", "_")
            for s in supported:
                if s.lower().replace(" ", "_") == norm_req:
                    return s
        except Exception:
            pass
    return requested


def wav_bytes_response(wav, sr: int, elapsed: float, model_id: str) -> StreamingResponse:
    buf = io.BytesIO()
    sf.write(buf, wav, sr, format="WAV")
    buf.seek(0)
    return StreamingResponse(
        buf,
        media_type="audio/wav",
        headers={
            "X-Generation-Time": f"{elapsed:.2f}",
            "X-Sample-Rate": str(sr),
            "X-Model-Used": model_id,
        },
    )


def convert_to_wav_if_needed(src_path: str, ext: str) -> str:
    """Convert browser-recorded .webm/.mp3/.m4a to 24kHz mono WAV via ffmpeg."""
    if ext.lower() == ".wav":
        return src_path
    if not shutil.which("ffmpeg"):
        return src_path
    wav_path = src_path + ".converted.wav"
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        src_path,
        "-ac",
        "1",
        "-ar",
        "24000",
        wav_path,
    ]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if res.returncode == 0 and os.path.exists(wav_path):
        return wav_path
    return src_path


@app.get("/api/health")
def health():
    gpu_name = None
    vram_gb = None
    if torch.cuda.is_available():
        props = torch.cuda.get_device_properties(0)
        gpu_name = props.name
        vram_gb = round(props.total_memory / (1024**3), 1)
    return {
        "status": "ok",
        "device": manager.device_map,
        "gpu_name": gpu_name,
        "vram_gb": vram_gb,
        "dtype": str(manager.dtype).replace("torch.", ""),
        "loaded_model": manager.current_id,
        "qwen_tts_installed": QWEN_TTS_INSTALLED,
        "ffmpeg_installed": shutil.which("ffmpeg") is not None,
    }


@app.get("/api/voices")
def list_voices():
    return {
        "speakers": [
            "Aiden",
            "Ryan",
            "Serena",
            "Vivian",
            "Uncle Fu",
            "Dylan",
            "Eric",
            "Ono Anna",
            "Sohee",
        ],
        "languages": [
            "Auto",
            "English",
            "Chinese",
            "Japanese",
            "Korean",
            "German",
            "French",
            "Russian",
            "Portuguese",
            "Spanish",
            "Italian",
        ],
    }


@app.post("/api/tts/custom-voice")
def tts_custom_voice(req: CustomVoiceRequest):
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty.")

    size = "0.6B" if req.model_size == "0.6B" else "1.7B"
    model_id = f"Qwen/Qwen3-TTS-12Hz-{size}-CustomVoice"

    with manager.lock:
        try:
            t0 = time.perf_counter()
            model = manager.get_model(model_id)
            speaker = resolve_speaker(model, req.speaker)
            kwargs = {
                "text": req.text,
                "language": req.language,
                "speaker": speaker,
            }
            if req.instruct.strip():
                kwargs["instruct"] = req.instruct.strip()

            wavs, sr = model.generate_custom_voice(**kwargs)
            elapsed = time.perf_counter() - t0
            return wav_bytes_response(wavs[0], sr, elapsed, model_id)
        except Exception as exc:
            raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/tts/voice-design")
def tts_voice_design(req: VoiceDesignRequest):
    if not req.text.strip() or not req.instruct.strip():
        raise HTTPException(status_code=400, detail="Both text and voice description are required.")

    model_id = "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign"

    with manager.lock:
        try:
            t0 = time.perf_counter()
            model = manager.get_model(model_id)
            wavs, sr = model.generate_voice_design(
                text=req.text,
                language=req.language,
                instruct=req.instruct,
            )
            elapsed = time.perf_counter() - t0
            return wav_bytes_response(wavs[0], sr, elapsed, model_id)
        except Exception as exc:
            raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/tts/voice-clone")
async def tts_voice_clone(
    text: str = Form(...),
    language: str = Form("English"),
    ref_text: str = Form(""),
    model_size: str = Form("1.7B"),
    ref_audio: UploadFile = File(...),
):
    if not text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty.")

    size = "0.6B" if model_size == "0.6B" else "1.7B"
    model_id = f"Qwen/Qwen3-TTS-12Hz-{size}-Base"
    raw_bytes = await ref_audio.read()
    _, ext = os.path.splitext(ref_audio.filename or "ref.wav")
    if not ext:
        ext = ".wav"

    tmp_files = []
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tf:
            tf.write(raw_bytes)
            src_path = tf.name
            tmp_files.append(src_path)

        wav_path = convert_to_wav_if_needed(src_path, ext)
        if wav_path != src_path:
            tmp_files.append(wav_path)

        with manager.lock:
            t0 = time.perf_counter()
            model = manager.get_model(model_id)
            clean_ref_text = ref_text.strip()
            try:
                if clean_ref_text:
                    wavs, sr = model.generate_voice_clone(
                        text=text,
                        language=language,
                        ref_audio=wav_path,
                        ref_text=clean_ref_text,
                    )
                else:
                    wavs, sr = model.generate_voice_clone(
                        text=text,
                        language=language,
                        ref_audio=wav_path,
                        x_vector_only_mode=True,
                    )
            except TypeError:
                wavs, sr = model.generate_voice_clone(
                    text=text,
                    language=language,
                    ref_audio=wav_path,
                    ref_text=clean_ref_text,
                )
            elapsed = time.perf_counter() - t0
            return wav_bytes_response(wavs[0], sr, elapsed, model_id)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    finally:
        for p in tmp_files:
            try:
                if os.path.exists(p):
                    os.remove(p)
            except OSError:
                pass
