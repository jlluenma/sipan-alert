import base64
import json

import pytest

from sipan import gemini_audio


class FakeResponse:
    def __init__(self, payload):
        self.payload = payload

    def __enter__(self):
        return self

    def __exit__(self, *_args):
        return False

    def read(self):
        return json.dumps(self.payload).encode()


def test_transcribe_audio_sends_audio_inline_and_returns_text(monkeypatch):
    captured = {}

    def fake_urlopen(request, timeout):
        captured['request'] = request
        captured['timeout'] = timeout
        return FakeResponse({'candidates': [{'content': {'parts': [{'text': 'Me piden pagar antes.'}]}}]})

    monkeypatch.setattr(gemini_audio, 'urlopen', fake_urlopen)
    assert gemini_audio.transcribe_audio(b'audio bytes', 'audio/webm', 'key') == 'Me piden pagar antes.'
    body = json.loads(captured['request'].data)
    parts = body['contents'][0]['parts']
    assert parts[0]['text'].startswith('Transcribe literalmente')
    assert parts[1]['inline_data']['mime_type'] == 'audio/webm'
    assert base64.b64decode(parts[1]['inline_data']['data']) == b'audio bytes'
    assert captured['timeout'] == 35


@pytest.mark.parametrize('audio,mime', [(b'', 'audio/webm'), (b'audio', 'text/plain')])
def test_transcribe_audio_rejects_empty_or_unsupported_input(audio, mime):
    with pytest.raises(ValueError):
        gemini_audio.transcribe_audio(audio, mime, 'key')


def test_transcribe_audio_rejects_oversized_input():
    with pytest.raises(ValueError):
        gemini_audio.transcribe_audio(b'x' * (gemini_audio.MAX_AUDIO_BYTES + 1), 'audio/webm', 'key')


def test_transcribe_audio_rejects_empty_model_response(monkeypatch):
    monkeypatch.setattr(gemini_audio, 'urlopen', lambda *_args, **_kwargs: FakeResponse({'candidates': [{'content': {'parts': [{}]}}]}))
    with pytest.raises(gemini_audio.AudioTranscriptionError, match='No se detectó voz clara'):
        gemini_audio.transcribe_audio(b'audio bytes', 'audio/webm', 'key')
