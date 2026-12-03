import pytest
from fastapi import HTTPException

from app.services.gemini_service import build_pii_minimized_prompt, generate_inquiry_draft


def test_build_pii_minimized_prompt():
    # Verify that customer contact details (name, email, phone) are never included
    inquiry_msg = "Is it possible to hire a porter in Pokhara? I want to do ABC."
    prompt = build_pii_minimized_prompt(
        inquiry_message=inquiry_msg,
        route_title="Annapurna Base Camp Trek",
        route_summary="A classic trek to the heart of the Annapurna sanctuary",
        duration_min=6,
        duration_max=8,
        difficulty="moderate_strenuous",
        preferred_dates="October 2026",
        group_size=2,
        tone="friendly",
    )

    # Context & inquiry must be present
    assert "Annapurna Base Camp Trek" in prompt
    assert inquiry_msg in prompt
    assert "October 2026" in prompt
    assert "2 travelers" in prompt
    assert "Tone: Friendly" in prompt

    # Negative assertion: PII must NOT be present
    assert "Jane Doe" not in prompt
    assert "jane@example.com" not in prompt
    assert "+977" not in prompt


@pytest.mark.asyncio
async def test_generate_inquiry_draft_fallback(monkeypatch):
    # When no API key is set, service provides safe fallback draft
    monkeypatch.setattr("app.core.config.settings.GEMINI_API_KEY", "")
    text, model = await generate_inquiry_draft(
        inquiry_message="What gear do I need for Poon Hill?",
        route_title="Ghorepani Poon Hill Trek",
    )
    assert "Namaste" in text
    assert "Ghorepani Poon Hill Trek" in text
    assert model == "gemini-2.5-flash"


@pytest.mark.asyncio
async def test_gemini_service_masks_error_as_502(monkeypatch):
    from unittest.mock import MagicMock

    from google.genai import errors

    # Mock genai.Client to raise an APIError
    def mock_client(*args, **kwargs):
        mock = MagicMock()
        mock.models.generate_content.side_effect = errors.APIError(
            500,
            "Raw sensitive upstream error with credentials",
            {"error": {"code": 500, "message": "Sensitive details"}},
        )
        return mock

    monkeypatch.setattr("google.genai.Client", mock_client)
    monkeypatch.setattr("app.core.config.settings.GEMINI_API_KEY", "fake_test_key")

    with pytest.raises(HTTPException) as exc_info:
        await generate_inquiry_draft(
            inquiry_message="Hello",
            route_title="ABC",
        )

    assert exc_info.value.status_code == 502
    assert "Failed to generate draft. Please try again." in exc_info.value.detail
    # Ensure raw upstream message was NOT exposed
    assert "Raw sensitive upstream error" not in exc_info.value.detail
