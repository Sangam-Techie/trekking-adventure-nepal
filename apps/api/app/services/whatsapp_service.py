import logging
import urllib.parse
from typing import Any

from app.core.config import settings

logger = logging.getLogger("whatsapp_service")


def clean_phone_number(phone: str) -> str:
    """Strips non-digit characters from a phone number string."""
    return "".join(c for c in phone if c.isdigit())


def build_direct_whatsapp_url(phone_number: str, message_text: str | None = None) -> str:
    """Builds a direct wa.me link for one-click WhatsApp messaging.

    Example: https://wa.me/9779815238021?text=Namaste!
    """
    cleaned = clean_phone_number(phone_number)
    base_url = f"https://wa.me/{cleaned}"
    if message_text:
        encoded_text = urllib.parse.quote(message_text.strip())
        return f"{base_url}?text={encoded_text}"
    return base_url


async def send_inquiry_reply_whatsapp(
    phone_number: str,
    recipient_name: str,
    message_text: str,
) -> dict[str, Any]:
    """Generates and registers a direct WhatsApp messaging link for customer communication.

    Replaces legacy Meta Cloud API with direct WhatsApp messaging to +9779815238021
    and direct wa.me communication with clients.
    """
    cleaned_customer = clean_phone_number(phone_number)
    cleaned_business = clean_phone_number(settings.WHATSAPP_BUSINESS_NUMBER)

    direct_url = build_direct_whatsapp_url(phone_number, message_text)

    logger.info(
        f"Direct WhatsApp messaging link generated for {recipient_name} ({phone_number}) "
        f"via Trekking Adventure Nepal (+{cleaned_business}): {direct_url}"
    )

    return {
        "id": f"wa_direct_{cleaned_customer or 'anonymous'}",
        "status": "sent",
        "url": direct_url,
        "business_number": settings.WHATSAPP_BUSINESS_NUMBER,
        "to": cleaned_customer,
    }
