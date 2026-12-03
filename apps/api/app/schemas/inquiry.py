import re
import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.models.enums import InquiryChannel, InquiryStatus
from app.schemas.ai_draft import AIDraftDetailResponse
from app.schemas.route import RouteSummaryResponse


def sanitize_text(value: str | None) -> str | None:
    if value is None:
        return None
    # Strip HTML tags
    cleaned = re.sub(r"<[^>]*>", "", value)
    return cleaned.strip()


class InquiryCreate(BaseModel):
    trek_route_slug: str | None = None
    name: str = Field(..., min_length=2)
    email: EmailStr
    phone: str | None = None
    whatsapp_number: str | None = None
    message: str = Field(..., min_length=5)
    group_size: int | None = Field(default=None, ge=1)
    preferred_dates: str | None = None

    @field_validator(
        "name", "message", "phone", "whatsapp_number", "preferred_dates", mode="before"
    )
    @classmethod
    def sanitize_inputs(cls, v: str | None) -> str | None:
        return sanitize_text(v)


class InquiryAdminCreate(BaseModel):
    trek_route_id: uuid.UUID | None = None
    name: str = Field(..., min_length=2)
    email: EmailStr
    phone: str | None = None
    whatsapp_number: str | None = None
    message: str = Field(..., min_length=2)
    group_size: int | None = Field(default=None, ge=1)
    preferred_dates: str | None = None
    channel: InquiryChannel = InquiryChannel.web_form
    status: InquiryStatus = InquiryStatus.new

    @field_validator(
        "name", "message", "phone", "whatsapp_number", "preferred_dates", mode="before"
    )
    @classmethod
    def sanitize_inputs(cls, v: str | None) -> str | None:
        return sanitize_text(v)


class InquiryAdminUpdate(BaseModel):
    trek_route_id: uuid.UUID | None = None
    name: str | None = None
    email: EmailStr | None = None
    phone: str | None = None
    whatsapp_number: str | None = None
    message: str | None = None
    group_size: int | None = None
    preferred_dates: str | None = None
    channel: InquiryChannel | None = None
    status: InquiryStatus | None = None

    @field_validator(
        "name", "message", "phone", "whatsapp_number", "preferred_dates", mode="before"
    )
    @classmethod
    def sanitize_inputs(cls, v: str | None) -> str | None:
        return sanitize_text(v)


class InquiryResponse(BaseModel):
    id: uuid.UUID
    status: InquiryStatus


class InquiryStatusUpdate(BaseModel):
    status: InquiryStatus


class InquiryAdminResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    trek_route_id: uuid.UUID | None = None
    name: str
    email: str
    phone: str | None = None
    whatsapp_number: str | None = None
    message: str
    group_size: int | None = None
    preferred_dates: str | None = None
    channel: InquiryChannel
    status: InquiryStatus
    created_at: datetime


class InquiryDetailResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    trek_route_id: uuid.UUID | None = None
    name: str
    email: str
    phone: str | None = None
    whatsapp_number: str | None = None
    message: str
    group_size: int | None = None
    preferred_dates: str | None = None
    channel: InquiryChannel
    status: InquiryStatus
    created_at: datetime
    trek_route: RouteSummaryResponse | None = None
    ai_drafts: list[AIDraftDetailResponse] = []
