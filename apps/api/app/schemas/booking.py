import uuid
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.services.payment.payment_provider import PaymentIntentResult


class BookingCreate(BaseModel):
    """Payload to initiate a new trek booking."""

    trek_route_id: uuid.UUID
    inquiry_id: uuid.UUID | None = None
    customer_email: EmailStr
    payment_provider: Literal["cybersource", "swift_wire"] = Field(
        default="swift_wire",
        description="Payment gateway: 'cybersource' (credit card) or 'swift_wire' (international wire)",
    )
    amount_usd: Decimal = Field(gt=Decimal("0.00"), description="Booking total amount in USD")
    currency: str = Field(default="USD", max_length=10)


class BookingResponse(BaseModel):
    """Schema representing a persistent booking."""

    id: uuid.UUID
    inquiry_id: uuid.UUID | None
    trek_route_id: uuid.UUID
    payment_provider: str
    payment_status: str
    amount_usd: Decimal
    currency: str
    created_at: datetime
    trek_route_title: str | None = None

    model_config = ConfigDict(from_attributes=True)


class BookingWithIntentResponse(BaseModel):
    """Compound response returned upon booking creation containing payment execution details."""

    booking: BookingResponse
    payment_intent: PaymentIntentResult


class BookingConfirmRequest(BaseModel):
    """Staff or callback payload to manually confirm a booking payment."""

    transaction_id: str | None = None
    reference: str | None = None
