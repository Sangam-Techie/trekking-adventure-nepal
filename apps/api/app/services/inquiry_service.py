import uuid
from datetime import datetime, timezone
from typing import Sequence

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.ai_draft import AIDraft
from app.models.enums import DraftStatus, InquiryChannel, InquiryStatus
from app.models.inquiry import Inquiry
from app.models.trek_route import TrekRoute
from app.schemas.inquiry import InquiryAdminCreate, InquiryAdminUpdate, InquiryCreate
from app.services import email_service, gemini_service, whatsapp_service


async def create_inquiry(
    payload: InquiryCreate,
    db: AsyncSession,
) -> Inquiry:
    route_id: uuid.UUID | None = None
    if payload.trek_route_slug:
        stmt = select(TrekRoute).where(TrekRoute.slug == payload.trek_route_slug)
        route = (await db.execute(stmt)).scalar_one_or_none()
        if route:
            route_id = route.id

    inquiry = Inquiry(
        trek_route_id=route_id,
        name=payload.name,
        email=payload.email,
        phone=payload.phone,
        whatsapp_number=payload.whatsapp_number,
        message=payload.message,
        group_size=payload.group_size,
        preferred_dates=payload.preferred_dates,
        channel=InquiryChannel.web_form,
        status=InquiryStatus.new,
    )
    db.add(inquiry)
    await db.commit()
    await db.refresh(inquiry)
    return inquiry


async def create_admin_inquiry(
    payload: InquiryAdminCreate,
    db: AsyncSession,
) -> Inquiry:
    inquiry = Inquiry(
        trek_route_id=payload.trek_route_id,
        name=payload.name,
        email=payload.email,
        phone=payload.phone,
        whatsapp_number=payload.whatsapp_number,
        message=payload.message,
        group_size=payload.group_size,
        preferred_dates=payload.preferred_dates,
        channel=payload.channel,
        status=payload.status,
    )
    db.add(inquiry)
    await db.commit()
    await db.refresh(inquiry)
    return await get_admin_inquiry_by_id(inquiry.id, db)


async def update_admin_inquiry(
    inquiry_id: uuid.UUID,
    payload: InquiryAdminUpdate,
    db: AsyncSession,
) -> Inquiry:
    inquiry = await get_admin_inquiry_by_id(inquiry_id, db)
    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(inquiry, field, value)
    await db.commit()
    return await get_admin_inquiry_by_id(inquiry_id, db)


async def delete_admin_inquiry(
    inquiry_id: uuid.UUID,
    db: AsyncSession,
) -> None:
    inquiry = await get_admin_inquiry_by_id(inquiry_id, db)
    await db.delete(inquiry)
    await db.commit()


async def get_admin_inquiries(
    status_filter: InquiryStatus | None,
    channel_filter: InquiryChannel | None,
    db: AsyncSession,
) -> Sequence[Inquiry]:
    stmt = select(Inquiry).order_by(Inquiry.created_at.desc())
    if status_filter:
        stmt = stmt.where(Inquiry.status == status_filter)
    if channel_filter:
        stmt = stmt.where(Inquiry.channel == channel_filter)

    result = await db.execute(stmt)
    return result.scalars().all()


async def get_admin_inquiry_by_id(
    inquiry_id: uuid.UUID,
    db: AsyncSession,
) -> Inquiry:
    stmt = (
        select(Inquiry)
        .where(Inquiry.id == inquiry_id)
        .options(
            selectinload(Inquiry.trek_route),
            selectinload(Inquiry.ai_drafts),
        )
    )
    result = await db.execute(stmt)
    inquiry = result.scalar_one_or_none()
    if not inquiry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inquiry not found",
        )
    # Sort ai_drafts newest first
    inquiry.ai_drafts.sort(key=lambda d: d.created_at, reverse=True)
    return inquiry


async def update_inquiry_status(
    inquiry_id: uuid.UUID,
    new_status: InquiryStatus,
    db: AsyncSession,
) -> Inquiry:
    inquiry = await get_admin_inquiry_by_id(inquiry_id, db)
    inquiry.status = new_status
    await db.commit()
    return await get_admin_inquiry_by_id(inquiry_id, db)


async def create_ai_draft(
    inquiry_id: uuid.UUID,
    admin_id: uuid.UUID,
    tone: str,
    db: AsyncSession,
) -> AIDraft:
    inquiry = await get_admin_inquiry_by_id(inquiry_id, db)

    # Prepare PII-minimized context from route and inquiry
    route = inquiry.trek_route
    route_title = route.title if route else None
    route_summary = route.summary if route else None
    duration_min = route.duration_days_min if route else None
    duration_max = route.duration_days_max if route else None
    difficulty_str = route.difficulty.value if route and route.difficulty else None

    generated_text, model_used = await gemini_service.generate_inquiry_draft(
        inquiry_message=inquiry.message,
        route_title=route_title,
        route_summary=route_summary,
        duration_min=duration_min,
        duration_max=duration_max,
        difficulty=difficulty_str,
        preferred_dates=inquiry.preferred_dates,
        group_size=inquiry.group_size,
        tone=tone,
    )

    draft = AIDraft(
        inquiry_id=inquiry.id,
        admin_user_id=admin_id,
        generated_text=generated_text,
        model_used=model_used,
        status=DraftStatus.pending,
    )
    db.add(draft)

    # Automatically progress inquiry status from new to in_progress if applicable
    if inquiry.status == InquiryStatus.new:
        inquiry.status = InquiryStatus.in_progress

    await db.commit()
    await db.refresh(draft)
    return draft


async def get_draft_by_id(
    inquiry_id: uuid.UUID,
    draft_id: uuid.UUID,
    db: AsyncSession,
) -> AIDraft:
    stmt = select(AIDraft).where(AIDraft.id == draft_id, AIDraft.inquiry_id == inquiry_id)
    result = await db.execute(stmt)
    draft = result.scalar_one_or_none()
    if not draft:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Draft not found",
        )
    return draft


async def edit_ai_draft(
    inquiry_id: uuid.UUID,
    draft_id: uuid.UUID,
    admin_id: uuid.UUID,
    edited_text: str,
    db: AsyncSession,
) -> AIDraft:
    draft = await get_draft_by_id(inquiry_id, draft_id, db)
    draft.edited_text = edited_text
    draft.admin_user_id = admin_id
    if edited_text.strip() != draft.generated_text.strip():
        draft.status = DraftStatus.edited
    await db.commit()
    await db.refresh(draft)
    return draft


async def approve_ai_draft(
    inquiry_id: uuid.UUID,
    draft_id: uuid.UUID,
    admin_id: uuid.UUID,
    db: AsyncSession,
) -> AIDraft:
    """The Human-In-The-Loop (HITL) gate: explicit human approval is required."""
    draft = await get_draft_by_id(inquiry_id, draft_id, db)
    draft.approved_at = datetime.now(timezone.utc)
    draft.approved_by = admin_id
    draft.status = DraftStatus.approved
    await db.commit()
    await db.refresh(draft)
    return draft


async def create_manual_draft(
    inquiry_id: uuid.UUID,
    admin_id: uuid.UUID,
    text: str,
    db: AsyncSession,
) -> AIDraft:
    """Creates a manual staff reply draft without calling AI."""
    inquiry = await get_admin_inquiry_by_id(inquiry_id, db)
    draft = AIDraft(
        inquiry_id=inquiry.id,
        admin_user_id=admin_id,
        generated_text=text,
        edited_text=text,
        model_used="Staff Manual",
        status=DraftStatus.pending,
    )
    db.add(draft)
    if inquiry.status == InquiryStatus.new:
        inquiry.status = InquiryStatus.in_progress
    await db.commit()
    await db.refresh(draft)
    return draft


async def send_ai_draft(
    inquiry_id: uuid.UUID,
    draft_id: uuid.UUID,
    admin_id: uuid.UUID,
    db: AsyncSession,
    channel: str = "email",
) -> AIDraft:
    """Enforces the absolute Human-In-The-Loop (HITL) security gate at the service layer.

    Per .agent/rules/security.md and docs/phases.md, any attempt to send a draft that
    has not received prior human approval MUST return 403 Forbidden.
    """
    draft = await get_draft_by_id(inquiry_id, draft_id, db)

    # Server-side HITL gate enforcement:
    if draft.status != DraftStatus.approved or not draft.approved_at or not draft.approved_by:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden: draft must be explicitly approved by staff before sending.",
        )

    inquiry = await get_admin_inquiry_by_id(inquiry_id, db)
    final_text = draft.edited_text if draft.edited_text else draft.generated_text
    route_title = inquiry.trek_route.title if inquiry.trek_route else None

    # Channel-specific messaging delivery:
    # 1. Email delivery: Email is mandatory for the email reply workflow
    if channel in ("email", "all"):
        if not inquiry.email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Customer email address is mandatory to send a reply via email.",
            )
        await email_service.send_inquiry_reply_email(
            to_email=inquiry.email,
            recipient_name=inquiry.name,
            draft_text=final_text,
            route_title=route_title,
        )

    # 2. WhatsApp delivery: Optional, triggered when customer provided WhatsApp number
    if channel in ("whatsapp", "all"):
        target_number = inquiry.whatsapp_number or inquiry.phone
        if not target_number:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Customer WhatsApp number is required to send a reply via WhatsApp.",
            )
        await whatsapp_service.send_inquiry_reply_whatsapp(
            phone_number=target_number,
            recipient_name=inquiry.name,
            message_text=final_text,
        )

    draft.status = DraftStatus.sent
    draft.sent_at = datetime.now(timezone.utc)

    # Update parent inquiry status to responded
    inquiry.status = InquiryStatus.responded

    await db.commit()
    await db.refresh(draft)
    return draft
