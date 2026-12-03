import uuid
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Integer, String, Text, UniqueConstraint, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, generate_uuid

if TYPE_CHECKING:
    from app.models.trek_route import TrekRoute


class DayItinerary(Base):
    __tablename__ = "day_itinerary"
    __table_args__ = (
        UniqueConstraint("trek_route_id", "day_number", name="uq_day_itinerary_route_day"),
    )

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
    day_number: Mapped[int] = mapped_column(Integer, nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description_md: Mapped[str] = mapped_column(Text, default="", nullable=False)
    elevation_m: Mapped[int | None] = mapped_column(Integer, nullable=True)

    trek_route: Mapped["TrekRoute"] = relationship(
        "TrekRoute",
        back_populates="itineraries",
    )
