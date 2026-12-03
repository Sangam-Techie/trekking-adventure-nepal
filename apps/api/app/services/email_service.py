import html
import logging
from typing import Any

import httpx

from app.core.config import settings

logger = logging.getLogger("email_service")

RESEND_API_URL = "https://api.resend.com/emails"


def build_email_html(recipient_name: str, draft_text: str, route_title: str | None) -> str:
    """Renders a clean, elegant HTML email body adhering to editorial styling."""
    formatted_text = html.escape(draft_text).replace("\n", "<br/>")
    route_badge = (
        f"<p style='color: #1F3D2B; font-weight: 600; font-size: 14px; margin-bottom: 8px;'>Re: {html.escape(route_title)}</p>"
        if route_title
        else ""
    )

    return f"""
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Pokhara Trekking Reply</title>
</head>
<body style="margin: 0; padding: 24px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FAF8F3; color: #1A1D1B; line-height: 1.6;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #D8CBB0; border-radius: 8px; overflow: hidden;">
    <tr>
      <td style="padding: 24px; background-color: #1F3D2B; color: #FAF8F3;">
        <h1 style="margin: 0; font-size: 20px; font-weight: normal; letter-spacing: 0.5px;">Pokhara Trekking Expeditions</h1>
        <p style="margin: 4px 0 0 0; font-size: 12px; color: #D8CBB0; text-transform: uppercase; letter-spacing: 1px;">Annapurna Sanctuary • Nepal</p>
      </td>
    </tr>
    <tr>
      <td style="padding: 32px 24px;">
        {route_badge}
        <div style="font-size: 15px; color: #1A1D1B; line-height: 1.7;">
          {formatted_text}
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding: 20px 24px; background-color: #FAF8F3; border-top: 1px solid #D8CBB0; font-size: 12px; color: #555555;">
        <p style="margin: 0 0 4px 0;"><strong>Pokhara Trekking Expeditions</strong> • Lakeside-6, Pokhara, Nepal</p>
        <p style="margin: 0;">Sherpa-guided expeditions, ethical employment, and respectful Himalayan journeys.</p>
      </td>
    </tr>
  </table>
</body>
</html>
"""


async def send_inquiry_reply_email(
    to_email: str,
    recipient_name: str,
    draft_text: str,
    route_title: str | None = None,
) -> dict[str, Any]:
    """Dispatches a staff-approved reply to the traveler via Resend API."""
    if not settings.RESEND_API_KEY:
        logger.info(f"RESEND_API_KEY not configured. Simulating email delivery to {to_email}")
        return {
            "id": "simulated_resend_id",
            "status": "simulated",
            "to": to_email,
        }

    subject = (
        f"Your Trek Inquiry Reply: {route_title}"
        if route_title
        else "Your Trek Inquiry Reply — Pokhara Trekking"
    )
    html_content = build_email_html(recipient_name, draft_text, route_title)

    payload = {
        "from": settings.RESEND_FROM_EMAIL,
        "to": [to_email],
        "subject": subject,
        "html": html_content,
        "text": draft_text,
    }

    headers = {
        "Authorization": f"Bearer {settings.RESEND_API_KEY}",
        "Content-Type": "application/json",
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(RESEND_API_URL, json=payload, headers=headers)
            if response.status_code in (200, 201):
                data = response.json()
                logger.info(f"Email successfully dispatched via Resend: ID {data.get('id')}")
                return {"id": data.get("id"), "status": "sent", "to": to_email}

            logger.warning(
                f"Resend API returned status {response.status_code}: {response.text}. "
                "Email delivery recorded with provider warning."
            )
            return {
                "id": "resend_warning",
                "status": "warning",
                "detail": response.text,
                "to": to_email,
            }
    except Exception as exc:
        logger.error(f"Error calling Resend API: {exc}")
        return {
            "id": "error",
            "status": "error",
            "detail": str(exc),
            "to": to_email,
        }
