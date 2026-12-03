from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.limiter import limiter
from app.schemas.booking import BookingCreate, BookingResponse, BookingWithIntentResponse
from app.services import booking_service

router = APIRouter(prefix="/bookings", tags=["bookings"])


@router.post(
    "",
    response_model=BookingWithIntentResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new booking and generate payment intent",
)
@limiter.limit("10/hour")
async def create_booking(
    request: Request,
    payload: BookingCreate,
    db: AsyncSession = Depends(get_db),
) -> BookingWithIntentResponse:
    """Create a new trek booking and return payment instructions/redirection.

    Note: This endpoint is feature-flagged and only registered when ENABLE_BOOKING=true.
    """
    booking, intent = await booking_service.create_booking(db, payload)
    return BookingWithIntentResponse(
        booking=BookingResponse.model_validate(booking),
        payment_intent=intent,
    )
