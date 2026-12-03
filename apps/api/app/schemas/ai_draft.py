import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import DraftStatus


class AIDraftGenerateRequest(BaseModel):
    tone: Literal["friendly", "formal"] = "friendly"


class AIDraftEditRequest(BaseModel):
    edited_text: str = Field(..., min_length=1)


class AIDraftSendRequest(BaseModel):
    channel: Literal["email", "whatsapp", "all"] = "email"


class ManualDraftCreateRequest(BaseModel):
    message_text: str = Field(..., min_length=1)


class AIDraftResponse(BaseModel):
    draft_id: uuid.UUID
    generated_text: str
    model_used: str
    status: DraftStatus


class AIDraftDetailResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    inquiry_id: uuid.UUID
    admin_user_id: uuid.UUID | None = None
    generated_text: str
    edited_text: str | None = None
    model_used: str
    status: DraftStatus
    approved_at: datetime | None = None
    approved_by: uuid.UUID | None = None
    sent_at: datetime | None = None
    created_at: datetime
