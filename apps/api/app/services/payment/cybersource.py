import uuid
from datetime import datetime, timezone
from decimal import Decimal
from typing import Any

from app.services.payment.payment_provider import (
    PaymentConfirmationResult,
    PaymentIntentResult,
    PaymentProvider,
)


class CyberSourceProvider(PaymentProvider):
    """Stub implementation of CyberSource payment gateway.

    Provides simulated secure acceptance hosted checkout URL generation
    and mock payment verification without requiring real merchant credentials.
    """

    @property
    def provider_name(self) -> str:
        return "cybersource"

    async def create_payment_intent(
        self,
        amount: Decimal,
        currency: str,
        booking_id: str,
        customer_email: str,
        metadata: dict[str, Any] | None = None,
    ) -> PaymentIntentResult:
        # Generates a simulated CyberSource reference number
        transaction_id = f"CS-{uuid.uuid4().hex[:12].upper()}"
        payment_url = f"https://testsecureacceptance.cybersource.com/pay?transaction_id={transaction_id}&booking_id={booking_id}"

        return PaymentIntentResult(
            transaction_id=transaction_id,
            provider=self.provider_name,
            amount=amount,
            currency=currency,
            status="requires_action",
            payment_url=payment_url,
            instructions="Follow the CyberSource checkout link to complete the card payment in test environment.",
            metadata={
                "customer_email": customer_email,
                "booking_id": booking_id,
                "simulated_environment": "test_sandbox",
                **(metadata or {}),
            },
        )

    async def confirm_payment(
        self,
        transaction_id: str,
        reference: str | None = None,
    ) -> PaymentConfirmationResult:
        # In stub mode, any transaction_id beginning with 'CS-' is confirmed as paid
        is_valid = transaction_id.startswith("CS-")
        status = "paid" if is_valid else "failed"

        return PaymentConfirmationResult(
            transaction_id=transaction_id,
            provider=self.provider_name,
            status=status,
            confirmed_at=datetime.now(timezone.utc).isoformat() if is_valid else None,
            raw_response={
                "decision": "ACCEPT" if is_valid else "REJECT",
                "auth_code": "STUB_AUTH_123" if is_valid else None,
                "reason_code": "100" if is_valid else "475",
            },
        )
