import uuid
from datetime import datetime, timezone
from decimal import Decimal
from typing import Any

from app.services.payment.payment_provider import (
    PaymentConfirmationResult,
    PaymentIntentResult,
    PaymentProvider,
)


class SwiftWireProvider(PaymentProvider):
    """Stub implementation for international SWIFT bank wire transfers.

    Issues official wire transfer instructions, IBAN/SWIFT identifiers,
    and allows administrative manual confirmation once funds arrive in the bank.
    """

    BANK_NAME = "Nepal Investment Mega Bank Ltd."
    BRANCH = "Lakeside Branch, Pokhara, Nepal"
    SWIFT_CODE = "NIBLNPKT"
    ACCOUNT_NAME = "Pokhara Trekking Expeditions Pvt. Ltd."
    ACCOUNT_NUMBER = "01201050012345"

    @property
    def provider_name(self) -> str:
        return "swift_wire"

    async def create_payment_intent(
        self,
        amount: Decimal,
        currency: str,
        booking_id: str,
        customer_email: str,
        metadata: dict[str, Any] | None = None,
    ) -> PaymentIntentResult:
        # Generate wire invoice code like POK-SWIFT-XXXXXX
        transaction_id = f"POK-SWIFT-{uuid.uuid4().hex[:8].upper()}"

        instructions = (
            f"Please execute an international SWIFT wire transfer to:\n"
            f"Beneficiary Bank: {self.BANK_NAME}\n"
            f"Branch: {self.BRANCH}\n"
            f"SWIFT Code: {self.SWIFT_CODE}\n"
            f"Account Name: {self.ACCOUNT_NAME}\n"
            f"Account Number: {self.ACCOUNT_NUMBER}\n"
            f"Wire Reference / Payment Memo: {transaction_id}\n"
            f"Amount: {currency} {amount:,.2f}\n"
            f"Note: Please include the reference '{transaction_id}' in field 70 of your wire transfer."
        )

        return PaymentIntentResult(
            transaction_id=transaction_id,
            provider=self.provider_name,
            amount=amount,
            currency=currency,
            status="pending",
            payment_url=None,
            instructions=instructions,
            metadata={
                "customer_email": customer_email,
                "booking_id": booking_id,
                "swift_code": self.SWIFT_CODE,
                "bank_name": self.BANK_NAME,
                "wire_reference": transaction_id,
                **(metadata or {}),
            },
        )

    async def confirm_payment(
        self,
        transaction_id: str,
        reference: str | None = None,
    ) -> PaymentConfirmationResult:
        # Manual wire confirmation by agency staff
        return PaymentConfirmationResult(
            transaction_id=transaction_id,
            provider=self.provider_name,
            status="paid",
            confirmed_at=datetime.now(timezone.utc).isoformat(),
            raw_response={
                "method": "manual_swift_verification",
                "bank_reference": reference or f"BNK-REF-{uuid.uuid4().hex[:6].upper()}",
                "confirmed_by_staff": True,
            },
        )
