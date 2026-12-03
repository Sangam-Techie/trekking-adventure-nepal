import uuid
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Integer, Numeric, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, generate_uuid

if TYPE_CHECKING:
    from app.models.trek_route import TrekRoute


class PricingTier(Base):
    __tablename__ = "pricing_tier"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=generate_uuid,
    )
    trek_route_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("trek_route.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    group_size_min: Mapped[int] = mapped_column(Integer, nullable=False)
    group_size_max: Mapped[int | None] = mapped_column(Integer, nullable=True)
    price_usd_min: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    price_usd_max: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)

    trek_route: Mapped["TrekRoute"] = relationship(
        "TrekRoute",
        back_populates="pricing_tiers",
    )
