"""Transcripción puntual de audio mediante Gemini, sin persistir el archivo."""
from __future__ import annotations

import base64
import json
import logging
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

logger = logging.getLogger(__name__)
MODEL = "gemini-3.5-flash-lite"
MAX_AUDIO_BYTES = 8 * 1024 * 1024
SUPPORTED_AUDIO_TYPES = {"audio/webm", "audio/ogg", "audio/mp4", "audio/wav", "audio/mpeg"}


class AudioTranscriptionError(RuntimeError):
    """La API no pudo producir una transcripción utilizable."""


def transcribe_audio(audio: bytes, mime_type: str, api_key: str) -> str:
    if not audio or len(audio) > MAX_AUDIO_BYTES:
        raise ValueError("El audio debe pesar menos de 8 MB.")
    if mime_type not in SUPPORTED_AUDIO_TYPES:
        raise ValueError("Formato de audio no compatible. Graba en WebM, Ogg, MP4 o WAV.")
    if not api_key.strip():
        raise AudioTranscriptionError("La transcripción por voz no está configurada.")

    payload = {
        "contents": [{"role": "user", "parts": [
            {"text": "Transcribe literalmente en español el audio adjunto. Devuelve solo la transcripción, sin comentarios ni etiquetas."},
            {"inline_data": {"mime_type": mime_type, "data": base64.b64encode(audio).decode("ascii")}},
        ]}],
        "generationConfig": {"temperature": 0, "maxOutputTokens": 1200},
    }
    request = Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "x-goog-api-key": api_key},
    )
    try:
        with urlopen(request, timeout=35) as response:
            result = json.load(response)
        parts = result["candidates"][0]["content"]["parts"]
        transcript = " ".join(part.get("text", "") for part in parts if isinstance(part.get("text"), str)).strip()
        if not transcript:
            raise AudioTranscriptionError("No se detectó voz clara. Inténtalo de nuevo en un lugar silencioso.")
        return transcript[:3000]
    except HTTPError as exc:
        logger.warning("Gemini audio transcription failed with HTTP %s.", exc.code)
        raise AudioTranscriptionError("Gemini no pudo transcribir el audio. Revisa la configuración de la API e inténtalo de nuevo.") from exc
    except (URLError, TimeoutError) as exc:
        logger.warning("Gemini audio transcription connection failed: %s.", type(exc).__name__)
        raise AudioTranscriptionError("No se pudo conectar con el servicio de transcripción.") from exc
    except (ValueError, KeyError, IndexError, TypeError) as exc:
        if isinstance(exc, AudioTranscriptionError):
            raise
        logger.warning("Gemini audio transcription response was invalid: %s.", type(exc).__name__)
        raise AudioTranscriptionError("Gemini devolvió una respuesta de audio no válida.") from exc
