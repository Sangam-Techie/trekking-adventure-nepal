from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.limiter import limiter
from app.schemas.inquiry import InquiryCreate, InquiryResponse
from app.services import inquiry_service

router = APIRouter(prefix="/inquiries", tags=["inquiries"])


@router.post("", response_model=InquiryResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("10/hour")
async def create_inquiry(
    request: Request,
    payload: InquiryCreate,
    db: AsyncSession = Depends(get_db),
) -> InquiryResponse:
    inquiry = await inquiry_service.create_inquiry(payload, db)
    return InquiryResponse(id=inquiry.id, status=inquiry.status)
