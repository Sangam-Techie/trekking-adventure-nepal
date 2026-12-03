from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.permit import PermitResponse, TransportOptionResponse
from app.services import permit_service

router = APIRouter(tags=["permits"])


@router.get("/permits", response_model=list[PermitResponse])
async def list_permits(
    db: AsyncSession = Depends(get_db),
) -> list[PermitResponse]:
    permits = await permit_service.get_all_permits(db)
    return [PermitResponse.model_validate(p) for p in permits]


@router.get("/transport-options", response_model=list[TransportOptionResponse])
async def list_transport_options(
    db: AsyncSession = Depends(get_db),
) -> list[TransportOptionResponse]:
    options = await permit_service.get_all_transport_options(db)
    return [TransportOptionResponse.model_validate(opt) for opt in options]
