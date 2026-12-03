import uuid
from typing import Sequence

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.permit import Permit
from app.models.transport_option import TransportOption
from app.schemas.permit import PermitCreate, PermitUpdate


async def get_all_permits(db: AsyncSession) -> Sequence[Permit]:
    stmt = select(Permit).order_by(Permit.name.asc(), Permit.demographic.asc())
    result = await db.execute(stmt)
    return result.scalars().all()


async def get_permit_by_id(permit_id: uuid.UUID, db: AsyncSession) -> Permit:
    stmt = select(Permit).where(Permit.id == permit_id)
    result = await db.execute(stmt)
    permit = result.scalar_one_or_none()
    if not permit:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Permit '{permit_id}' not found",
        )
    return permit


async def create_permit(payload: PermitCreate, db: AsyncSession) -> Permit:
    permit = Permit(**payload.model_dump())
    db.add(permit)
    await db.commit()
    await db.refresh(permit)
    return permit


async def update_permit(
    permit_id: uuid.UUID,
    payload: PermitUpdate,
    db: AsyncSession,
) -> Permit:
    permit = await get_permit_by_id(permit_id, db)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(permit, field, value)
    await db.commit()
    await db.refresh(permit)
    return permit


async def delete_permit(permit_id: uuid.UUID, db: AsyncSession) -> None:
    permit = await get_permit_by_id(permit_id, db)
    await db.delete(permit)
    await db.commit()


async def get_all_transport_options(db: AsyncSession) -> Sequence[TransportOption]:
    stmt = select(TransportOption).order_by(TransportOption.mode.asc())
    result = await db.execute(stmt)
    return result.scalars().all()
