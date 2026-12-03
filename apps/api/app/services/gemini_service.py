import logging
from typing import Any

from fastapi import HTTPException, status
from google import genai
from google.genai import errors

from app.core.config import settings

logger = logging.getLogger(__name__)

# Preferred models in order
PREFERRED_MODELS = ["gemini-3.6-flash", "gemini-2.5-flash", "gemini-2.0-flash"]
DEFAULT_MODEL_NAME = "gemini-2.5-flash"


def build_pii_minimized_prompt(
    inquiry_message: str,
    route_title: str | None = None,
    route_summary: str | None = None,
    duration_min: int | None = None,
    duration_max: int | None = None,
    difficulty: str | None = None,
    preferred_dates: str | None = None,
    group_size: int | None = None,
    tone: str = "friendly",
) -> str:
    """Builds an AI prompt omitting customer PII (name, email, phone) per security rules."""
    context_lines = [
        "You are an expert trekking specialist and client coordinator for a premier Pokhara-based trekking agency in Nepal.",
        "Your role is to draft a helpful, professional, and knowledgeable email reply to a customer's trek inquiry.",
        f"Tone: {tone.capitalize()}.",
        "",
        "--- Context Information ---",
    ]

    if route_title:
        duration_str = (
            f"{duration_min}-{duration_max} days"
            if duration_min and duration_max
            else (f"{duration_min} days" if duration_min else "Flexible")
        )
        context_lines.extend(
            [
                f"Trek Route: {route_title}",
                f"Summary: {route_summary or 'Standard Annapurna route'}",
                f"Difficulty: {difficulty or 'Moderate'}",
                f"Duration: {duration_str}",
            ]
        )
    else:
        context_lines.append("Trek Route: General inquiry (flexible routes in Annapurna region)")

    if preferred_dates:
        context_lines.append(f"Customer's Preferred Dates: {preferred_dates}")
    if group_size:
        context_lines.append(f"Group Size: {group_size} travelers")

    context_lines.extend(
        [
            "",
            "--- Customer's Question/Message ---",
            inquiry_message.strip(),
            "",
            "--- Instructions ---",
            "1. Address the customer politely without using their full name (use 'Hello' or 'Namaste').",
            "2. Directly answer any questions or concerns raised in their message with accurate mountain and logistical knowledge of Pokhara/Annapurna.",
            "3. Mention key details relevant to their requested route, dates (seasons/weather), and group size.",
            "4. Remind them that standard itineraries can be tailored to their fitness and pacing.",
            "5. Invite them to reply with any further questions or schedule a brief consultation call.",
            "6. Sign off with: 'Warm regards,\nThe Pokhara Trekking Team'",
            "7. Do NOT include placeholder tokens like [Name] or [Date] if the information is not provided.",
        ]
    )

    return "\n".join(context_lines)


async def generate_inquiry_draft(
    inquiry_message: str,
    route_title: str | None = None,
    route_summary: str | None = None,
    duration_min: int | None = None,
    duration_max: int | None = None,
    difficulty: str | None = None,
    preferred_dates: str | None = None,
    group_size: int | None = None,
    tone: str = "friendly",
) -> tuple[str, str]:
    """Generates an AI reply draft using Gemini with PII minimization.

    Returns:
        tuple[str, str]: (generated_text, model_used)
    Raises:
        HTTPException: status 502 with a sanitized message if Gemini fails.
    """
    prompt = build_pii_minimized_prompt(
        inquiry_message=inquiry_message,
        route_title=route_title,
        route_summary=route_summary,
        duration_min=duration_min,
        duration_max=duration_max,
        difficulty=difficulty,
        preferred_dates=preferred_dates,
        group_size=group_size,
        tone=tone,
    )

    api_key = settings.GEMINI_API_KEY
    if not api_key:
        logger.warning("GEMINI_API_KEY is not configured. Falling back to local placeholder draft.")
        fallback_text = (
            f"Namaste,\n\n"
            f"Thank you for reaching out to us regarding {route_title or 'trekking in the Annapurna region'}! "
            f"We would be delighted to assist you with planning your adventure.\n\n"
            f"Regarding your inquiry: {inquiry_message.strip()}\n\n"
            f"Our experienced guides will ensure your trek is safe, memorable, and paced according to your needs. "
            f"Please let us know if your preferred dates ({preferred_dates or 'flexible'}) or group size ({group_size or 'individual'}) "
            f"change, and we will prepare a customized day-by-day itinerary for you.\n\n"
            f"Warm regards,\nThe Pokhara Trekking Team"
        )
        return fallback_text, DEFAULT_MODEL_NAME

    last_error: Exception | None = None
    client: Any = genai.Client(api_key=api_key)

    # Try preferred models (e.g. gemini-3.6-flash, gemini-2.5-flash)
    for model_candidate in PREFERRED_MODELS:
        try:
            response = client.models.generate_content(
                model=model_candidate,
                contents=prompt,
            )
            if response.text and response.text.strip():
                return response.text.strip(), model_candidate
        except errors.APIError as e:
            last_error = e
            # If model was not found or temporarily unavailable, continue to next candidate
            code = getattr(e, "code", None)
            if code in (404, 503) or "404" in str(e) or "503" in str(e):
                logger.warning(
                    f"Model {model_candidate} returned {code or 'temporary error'}, trying next available model..."
                )
                continue
            logger.error(f"Gemini API error during draft generation with {model_candidate}: {e}")
            break
        except Exception as e:
            last_error = e
            logger.error(
                f"Unexpected error during Gemini draft generation with {model_candidate}: {e}"
            )
            break

    # If all API calls failed, raise 502 without surfacing raw provider error
    logger.error(f"All Gemini generation attempts failed: {last_error}")
    raise HTTPException(
        status_code=status.HTTP_502_BAD_GATEWAY,
        detail="Failed to generate draft. Please try again.",
    ) from None
