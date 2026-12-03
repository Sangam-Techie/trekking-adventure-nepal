import uuid

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_admin
from app.models.admin_user import AdminUser
from app.schemas.booking import BookingConfirmRequest, BookingResponse
from app.services import booking_service

router = APIRouter(prefix="/admin/bookings", tags=["admin-bookings"])


@router.get(
    "",
    response_model=list[BookingResponse],
    summary="List all bookings (Staff Admin)",
)
async def list_admin_bookings(
    payment_status: str | None = Query(
        None, description="Filter by payment status: pending, paid, etc."
    ),
    payment_provider: str | None = Query(
        None, description="Filter by provider: cybersource, swift_wire"
    ),
    db: AsyncSession = Depends(get_db),
    _current_admin: AdminUser = Depends(get_current_admin),
) -> list[BookingResponse]:
    """Retrieve all bookings with optional status/provider filtering.

    Accessible by staff regardless of ENABLE_BOOKING flag state.
    """
    bookings = await booking_service.list_bookings(
        db,
        payment_status=payment_status,
        payment_provider=payment_provider,
    )
    return [BookingResponse.model_validate(b) for b in bookings]


@router.get(
    "/{booking_id}",
    response_model=BookingResponse,
    summary="Get single booking details (Staff Admin)",
)
async def get_admin_booking(
    booking_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _current_admin: AdminUser = Depends(get_current_admin),
) -> BookingResponse:
    """Retrieve details for a single booking."""
    booking = await booking_service.get_booking_by_id(db, booking_id)
    return BookingResponse.model_validate(booking)


@router.post(
    "/{booking_id}/confirm",
    response_model=BookingResponse,
    status_code=status.HTTP_200_OK,
    summary="Manually confirm booking payment (Staff Admin)",
)
async def confirm_admin_booking(
    booking_id: uuid.UUID,
    payload: BookingConfirmRequest | None = None,
    db: AsyncSession = Depends(get_db),
    _current_admin: AdminUser = Depends(get_current_admin),
) -> BookingResponse:
    """Confirm a booking payment (e.g. after verifying receipt of an international wire)."""
    tx_id = payload.transaction_id if payload else None
    ref = payload.reference if payload else None
    updated = await booking_service.confirm_booking(
        db,
        booking_id=booking_id,
        transaction_id=tx_id,
        reference=ref,
    )
    return BookingResponse.model_validate(updated)
