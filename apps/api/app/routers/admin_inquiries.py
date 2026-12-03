import uuid

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_admin
from app.models.admin_user import AdminUser
from app.models.enums import InquiryChannel, InquiryStatus
from app.schemas.ai_draft import (
    AIDraftDetailResponse,
    AIDraftEditRequest,
    AIDraftGenerateRequest,
    AIDraftResponse,
    AIDraftSendRequest,
    ManualDraftCreateRequest,
)
from app.schemas.inquiry import (
    InquiryAdminCreate,
    InquiryAdminResponse,
    InquiryAdminUpdate,
    InquiryDetailResponse,
)
from app.services import inquiry_service

router = APIRouter(prefix="/admin/inquiries", tags=["admin-inquiries"])


@router.get("", response_model=list[InquiryAdminResponse])
async def list_admin_inquiries(
    status_filter: InquiryStatus | None = Query(default=None, alias="status"),
    channel_filter: InquiryChannel | None = Query(default=None, alias="channel"),
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> list[InquiryAdminResponse]:
    inquiries = await inquiry_service.get_admin_inquiries(
        status_filter=status_filter,
        channel_filter=channel_filter,
        db=db,
    )
    return [InquiryAdminResponse.model_validate(i) for i in inquiries]


@router.post("", response_model=InquiryDetailResponse, status_code=status.HTTP_201_CREATED)
async def create_admin_inquiry(
    payload: InquiryAdminCreate,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> InquiryDetailResponse:
    inquiry = await inquiry_service.create_admin_inquiry(payload, db)
    return InquiryDetailResponse.model_validate(inquiry)


@router.get("/{id}", response_model=InquiryDetailResponse)
async def get_admin_inquiry(
    id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> InquiryDetailResponse:
    inquiry = await inquiry_service.get_admin_inquiry_by_id(id, db)
    return InquiryDetailResponse.model_validate(inquiry)


@router.put("/{id}", response_model=InquiryDetailResponse)
async def update_admin_inquiry(
    id: uuid.UUID,
    payload: InquiryAdminUpdate,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> InquiryDetailResponse:
    inquiry = await inquiry_service.update_admin_inquiry(id, payload, db)
    return InquiryDetailResponse.model_validate(inquiry)


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_admin_inquiry(
    id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> None:
    await inquiry_service.delete_admin_inquiry(id, db)


@router.post("/{id}/ai-draft", response_model=AIDraftResponse)
async def generate_ai_draft(
    id: uuid.UUID,
    payload: AIDraftGenerateRequest = AIDraftGenerateRequest(),
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> AIDraftResponse:
    draft = await inquiry_service.create_ai_draft(
        inquiry_id=id,
        admin_id=admin.id,
        tone=payload.tone,
        db=db,
    )
    return AIDraftResponse(
        draft_id=draft.id,
        generated_text=draft.generated_text,
        model_used=draft.model_used,
        status=draft.status,
    )


@router.put("/{id}/draft/{draft_id}", response_model=AIDraftDetailResponse)
async def edit_ai_draft(
    id: uuid.UUID,
    draft_id: uuid.UUID,
    payload: AIDraftEditRequest,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> AIDraftDetailResponse:
    draft = await inquiry_service.edit_ai_draft(
        inquiry_id=id,
        draft_id=draft_id,
        admin_id=admin.id,
        edited_text=payload.edited_text,
        db=db,
    )
    return AIDraftDetailResponse.model_validate(draft)


@router.post("/{id}/draft/{draft_id}/approve", response_model=AIDraftDetailResponse)
async def approve_ai_draft(
    id: uuid.UUID,
    draft_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> AIDraftDetailResponse:
    """The Human-In-The-Loop (HITL) approval gate."""
    draft = await inquiry_service.approve_ai_draft(
        inquiry_id=id,
        draft_id=draft_id,
        admin_id=admin.id,
        db=db,
    )
    return AIDraftDetailResponse.model_validate(draft)


@router.post("/{id}/manual-draft", response_model=AIDraftDetailResponse)
async def create_manual_draft(
    id: uuid.UUID,
    payload: ManualDraftCreateRequest,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> AIDraftDetailResponse:
    draft = await inquiry_service.create_manual_draft(
        inquiry_id=id,
        admin_id=admin.id,
        text=payload.message_text,
        db=db,
    )
    return AIDraftDetailResponse.model_validate(draft)


@router.post("/{id}/draft/{draft_id}/send", response_model=AIDraftDetailResponse)
async def send_ai_draft(
    id: uuid.UUID,
    draft_id: uuid.UUID,
    payload: AIDraftSendRequest | None = None,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> AIDraftDetailResponse:
    """HITL enforcement: returns 403 Forbidden if the draft is not approved."""
    channel = payload.channel if payload else "email"
    draft = await inquiry_service.send_ai_draft(
        inquiry_id=id,
        draft_id=draft_id,
        admin_id=admin.id,
        channel=channel,
        db=db,
    )
    return AIDraftDetailResponse.model_validate(draft)
