"""
Basic unit tests for the ML service and API.
Run with: pytest tests/ -v
"""
import pytest
from app.services.ml_service import analyze_text


class TestMLService:
    def test_hate_speech_detected(self):
        result = analyze_text("I hate all [slur]s, they should be killed")
        assert result["is_hate_speech"] is True
        assert result["label"] in ("hate_speech", "offensive")
        assert 0.0 <= result["confidence"] <= 1.0

    def test_neutral_text(self):
        result = analyze_text("I really enjoyed the movie last night, great plot!")
        assert result["label"] == "neutral"
        assert result["is_hate_speech"] is False

    def test_offensive_text(self):
        result = analyze_text("What an idiot, that was a stupid mistake")
        assert result["label"] in ("offensive", "neutral")

    def test_empty_text_returns_result(self):
        result = analyze_text(" ")
        assert "label" in result
        assert "confidence" in result
        assert "scores" in result

    def test_scores_structure(self):
        result = analyze_text("Hello world")
        scores = result["scores"]
        assert "toxic" in scores
        assert "severe_toxic" in scores
        assert "obscene" in scores
        assert "threat" in scores
        assert "insult" in scores
        assert "identity_hate" in scores
        for v in scores.values():
            assert 0.0 <= v <= 1.0

    def test_processing_time_present(self):
        result = analyze_text("Test text")
        assert result["processing_time_ms"] is not None
        assert result["processing_time_ms"] >= 0
