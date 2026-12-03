import uuid
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import Column, Enum, ForeignKey, Numeric, String, Table, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, generate_uuid
from app.models.enums import PermitDemographic

if TYPE_CHECKING:
    from app.models.trek_route import TrekRoute

# Association table for TrekRoute <-> Permit
trek_route_permit = Table(
    "trek_route_permit",
    Base.metadata,
    Column(
        "trek_route_id",
        Uuid(as_uuid=True),
        ForeignKey("trek_route.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "permit_id",
        Uuid(as_uuid=True),
        ForeignKey("permit.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)


class Permit(Base):
    __tablename__ = "permit"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=generate_uuid,
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    demographic: Mapped[PermitDemographic] = mapped_column(
        Enum(PermitDemographic, native_enum=False),
        nullable=False,
    )
    cost_npr: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), nullable=True)
    cost_usd_min: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), nullable=True)
    cost_usd_max: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), nullable=True)
    issuing_authority: Mapped[str] = mapped_column(String(255), nullable=False)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    trek_routes: Mapped[list["TrekRoute"]] = relationship(
        "TrekRoute",
        secondary=trek_route_permit,
        back_populates="permits",
    )
