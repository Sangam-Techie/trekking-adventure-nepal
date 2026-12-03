from app.services.payment.cybersource import CyberSourceProvider
from app.services.payment.payment_provider import (
    PaymentConfirmationResult,
    PaymentIntentResult,
    PaymentProvider,
)
from app.services.payment.swift_wire import SwiftWireProvider

_PROVIDERS: dict[str, PaymentProvider] = {
    "cybersource": CyberSourceProvider(),
    "swift_wire": SwiftWireProvider(),
}


def get_payment_provider(provider_name: str) -> PaymentProvider:
    """Retrieve the PaymentProvider instance matching the given identifier."""
    normalized = provider_name.strip().lower()
    if normalized not in _PROVIDERS:
        raise ValueError(
            f"Unsupported payment provider: '{provider_name}'. Supported options: {', '.join(_PROVIDERS.keys())}"
        )
    return _PROVIDERS[normalized]


__all__ = [
    "PaymentProvider",
    "PaymentIntentResult",
    "PaymentConfirmationResult",
    "CyberSourceProvider",
    "SwiftWireProvider",
    "get_payment_provider",
]
