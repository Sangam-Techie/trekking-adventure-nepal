import uuid
from datetime import datetime, timezone
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, Enum, ForeignKey, Integer, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, generate_uuid
from app.models.enums import InquiryChannel, InquiryStatus

if TYPE_CHECKING:
    from app.models.ai_draft import AIDraft
    from app.models.trek_route import TrekRoute


class Inquiry(Base):
    __tablename__ = "inquiry"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=generate_uuid,
    )
    trek_route_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("trek_route.id", ondelete="SET NULL"),
        nullable=True,
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    phone: Mapped[str | None] = mapped_column(String(50), nullable=True)
    whatsapp_number: Mapped[str | None] = mapped_column(String(50), nullable=True)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    group_size: Mapped[int | None] = mapped_column(Integer, nullable=True)
    preferred_dates: Mapped[str | None] = mapped_column(String(255), nullable=True)
    channel: Mapped[InquiryChannel] = mapped_column(
        Enum(InquiryChannel, native_enum=False),
        default=InquiryChannel.web_form,
        nullable=False,
    )
    status: Mapped[InquiryStatus] = mapped_column(
        Enum(InquiryStatus, native_enum=False),
        default=InquiryStatus.new,
        index=True,
        nullable=False,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        index=True,
        nullable=False,
    )

    trek_route: Mapped["TrekRoute | None"] = relationship("TrekRoute")
    ai_drafts: Mapped[list["AIDraft"]] = relationship(
        "AIDraft",
        back_populates="inquiry",
        cascade="all, delete-orphan",
    )
