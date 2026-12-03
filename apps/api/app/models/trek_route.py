import uuid
from datetime import datetime, timezone
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import JSON, DateTime, Enum, Integer, Numeric, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, generate_uuid
from app.models.enums import RouteDifficulty, RouteStatus

if TYPE_CHECKING:
    from app.models.day_itinerary import DayItinerary
    from app.models.permit import Permit
    from app.models.pricing_tier import PricingTier


class TrekRoute(Base):
    __tablename__ = "trek_route"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=generate_uuid,
    )
    slug: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        index=True,
        nullable=False,
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    summary: Mapped[str] = mapped_column(String(500), nullable=False)
    description_md: Mapped[str] = mapped_column(Text, default="", nullable=False)
    difficulty: Mapped[RouteDifficulty] = mapped_column(
        Enum(RouteDifficulty, native_enum=False),
        nullable=False,
    )
    duration_days_min: Mapped[int] = mapped_column(Integer, nullable=False)
    duration_days_max: Mapped[int] = mapped_column(Integer, nullable=False)
    max_altitude_m: Mapped[int] = mapped_column(Integer, nullable=False)
    trailhead_access: Mapped[str] = mapped_column(String(255), nullable=False)
    price_usd_min: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    price_usd_max: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    hero_image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    gallery_images: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    status: Mapped[RouteStatus] = mapped_column(
        Enum(RouteStatus, native_enum=False),
        default=RouteStatus.draft,
        nullable=False,
    )
    seo_title: Mapped[str | None] = mapped_column(String(255), nullable=True)
    seo_description: Mapped[str | None] = mapped_column(String(500), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    itineraries: Mapped[list["DayItinerary"]] = relationship(
        "DayItinerary",
        back_populates="trek_route",
        cascade="all, delete-orphan",
        order_by="DayItinerary.day_number",
    )
    pricing_tiers: Mapped[list["PricingTier"]] = relationship(
        "PricingTier",
        back_populates="trek_route",
        cascade="all, delete-orphan",
    )
    permits: Mapped[list["Permit"]] = relationship(
        "Permit",
        secondary="trek_route_permit",
        back_populates="trek_routes",
    )
