from abc import ABC, abstractmethod
from decimal import Decimal
from typing import Any

from pydantic import BaseModel, Field


class PaymentIntentResult(BaseModel):
    """Result returned when initiating a payment intent with a provider."""

    transaction_id: str = Field(
        description="Unique reference or transaction identifier from the provider"
    )
    provider: str = Field(description="Name of the payment provider handling this intent")
    amount: Decimal = Field(description="Total amount requested")
    currency: str = Field(default="USD", description="Currency code, e.g. USD")
    status: str = Field(
        default="pending",
        description="Current intent status: pending, requires_action, or paid",
    )
    payment_url: str | None = Field(
        default=None,
        description="Hosted checkout or redirection URL for external payment gateways",
    )
    instructions: str | None = Field(
        default=None,
        description="Manual payment or wire instructions if applicable",
    )
    metadata: dict[str, Any] = Field(
        default_factory=dict,
        description="Provider-specific payload metadata or references",
    )


class PaymentConfirmationResult(BaseModel):
    """Result returned when checking or confirming the state of a payment."""

    transaction_id: str
    provider: str
    status: str  # "paid", "failed", "pending", "refunded"
    confirmed_at: str | None = None
    raw_response: dict[str, Any] = Field(default_factory=dict)


class PaymentProvider(ABC):
    """Abstract base class establishing the contract for all trek booking payment providers."""

    @property
    @abstractmethod
    def provider_name(self) -> str:
        """Normalized string identifier for the payment provider (e.g. cybersource, swift_wire)."""
        ...

    @abstractmethod
    async def create_payment_intent(
        self,
        amount: Decimal,
        currency: str,
        booking_id: str,
        customer_email: str,
        metadata: dict[str, Any] | None = None,
    ) -> PaymentIntentResult:
        """Create a payment intent or invoice for a specific booking."""
        ...

    @abstractmethod
    async def confirm_payment(
        self,
        transaction_id: str,
        reference: str | None = None,
    ) -> PaymentConfirmationResult:
        """Verify or mark a payment as successfully settled."""
        ...
