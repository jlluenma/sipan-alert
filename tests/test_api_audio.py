import asyncio

import pytest
from fastapi import HTTPException
from starlette.requests import Request

from api import main


def audio_request(body=b"recorded-audio", mime_type="audio/webm"):
    async def receive():
        return {"type": "http.request", "body": body, "more_body": False}

    headers = [(b"content-type", mime_type.encode()), (b"content-length", str(len(body)).encode())]
    return Request({"type": "http", "method": "POST", "path": "/api/transcribe", "headers": headers}, receive)


def test_transcribe_route_passes_audio_to_transcriber_without_database(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    calls = []

    def fake_transcribe(audio, mime_type, key):
        calls.append((audio, mime_type, key))
        return "transcribed text"

    monkeypatch.setattr(main, "transcribe_audio", fake_transcribe)
    result = asyncio.run(main.transcribe_voice(audio_request(), {"id": "test-user"}))
    assert result == {"transcript": "transcribed text"}
    assert calls == [(b"recorded-audio", "audio/webm", "test-key")]


@pytest.mark.parametrize("body,mime,status", [(b"audio", "text/plain", 415), (b"", "audio/webm", 422)])
def test_transcribe_route_rejects_invalid_audio(body, mime, status):
    with pytest.raises(HTTPException) as caught:
        asyncio.run(main.transcribe_voice(audio_request(body, mime), {"id": "test-user"}))
    assert caught.value.status_code == status
