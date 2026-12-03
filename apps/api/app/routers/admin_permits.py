import uuid

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_admin
from app.models.admin_user import AdminUser
from app.schemas.permit import PermitCreate, PermitResponse, PermitUpdate
from app.services import permit_service

router = APIRouter(
    prefix="/admin/permits",
    tags=["admin-permits"],
    dependencies=[Depends(get_current_admin)],
)


@router.get("", response_model=list[PermitResponse])
async def list_permits(
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> list[PermitResponse]:
    permits = await permit_service.get_all_permits(db)
    return [PermitResponse.model_validate(p) for p in permits]


@router.get("/{id}", response_model=PermitResponse)
async def get_permit(
    id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> PermitResponse:
    permit = await permit_service.get_permit_by_id(id, db)
    return PermitResponse.model_validate(permit)


@router.post("", response_model=PermitResponse, status_code=status.HTTP_201_CREATED)
async def create_permit(
    payload: PermitCreate,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> PermitResponse:
    permit = await permit_service.create_permit(payload, db)
    return PermitResponse.model_validate(permit)


@router.put("/{id}", response_model=PermitResponse)
async def update_permit(
    id: uuid.UUID,
    payload: PermitUpdate,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> PermitResponse:
    permit = await permit_service.update_permit(id, payload, db)
    return PermitResponse.model_validate(permit)


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_permit(
    id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> None:
    await permit_service.delete_permit(id, db)
