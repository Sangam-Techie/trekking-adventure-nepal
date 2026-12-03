import uuid
from collections.abc import Sequence

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.booking import Booking
from app.models.inquiry import Inquiry
from app.models.trek_route import TrekRoute
from app.schemas.booking import BookingCreate
from app.services.payment import get_payment_provider
from app.services.payment.payment_provider import PaymentIntentResult


async def create_booking(
    db: AsyncSession,
    data: BookingCreate,
) -> tuple[Booking, PaymentIntentResult]:
    """Create a new booking and generate payment intent instructions from the selected provider."""
    # Verify trek route exists
    route_stmt = select(TrekRoute).where(TrekRoute.id == data.trek_route_id)
    route_result = await db.execute(route_stmt)
    route = route_result.scalar_one_or_none()
    if not route:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Trek route with ID '{data.trek_route_id}' not found.",
        )

    # If inquiry_id is supplied, verify it exists
    if data.inquiry_id:
        inquiry_stmt = select(Inquiry).where(Inquiry.id == data.inquiry_id)
        inquiry_result = await db.execute(inquiry_stmt)
        if not inquiry_result.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Inquiry with ID '{data.inquiry_id}' not found.",
            )

    # Persist the pending booking
    booking = Booking(
        inquiry_id=data.inquiry_id,
        trek_route_id=data.trek_route_id,
        payment_provider=data.payment_provider,
        payment_status="pending",
        amount_usd=data.amount_usd,
        currency=data.currency,
    )
    db.add(booking)
    await db.commit()
    await db.refresh(booking)

    # Invoke the payment provider abstraction
    provider = get_payment_provider(data.payment_provider)
    intent = await provider.create_payment_intent(
        amount=booking.amount_usd,
        currency=booking.currency,
        booking_id=str(booking.id),
        customer_email=data.customer_email,
        metadata={"trek_route_title": route.title},
    )

    return booking, intent


async def list_bookings(
    db: AsyncSession,
    payment_status: str | None = None,
    payment_provider: str | None = None,
) -> Sequence[Booking]:
    """List bookings with optional status and provider filtering (staff-only)."""
    stmt = select(Booking).order_by(Booking.created_at.desc())
    if payment_status:
        stmt = stmt.where(Booking.payment_status == payment_status)
    if payment_provider:
        stmt = stmt.where(Booking.payment_provider == payment_provider)

    result = await db.execute(stmt)
    return result.scalars().all()


async def get_booking_by_id(db: AsyncSession, booking_id: uuid.UUID) -> Booking:
    """Retrieve a single booking by UUID or raise 404."""
    stmt = select(Booking).where(Booking.id == booking_id)
    result = await db.execute(stmt)
    booking = result.scalar_one_or_none()
    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Booking with ID '{booking_id}' not found.",
        )
    return booking


async def confirm_booking(
    db: AsyncSession,
    booking_id: uuid.UUID,
    transaction_id: str | None = None,
    reference: str | None = None,
) -> Booking:
    """Confirm a booking payment (e.g. manual SWIFT wire verification)."""
    booking = await get_booking_by_id(db, booking_id)

    provider = get_payment_provider(booking.payment_provider)
    tx_id = transaction_id or f"TX-{booking.id}"
    confirmation = await provider.confirm_payment(transaction_id=tx_id, reference=reference)

    booking.payment_status = confirmation.status
    await db.commit()
    await db.refresh(booking)
    return booking
