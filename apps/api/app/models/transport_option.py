import uuid
from decimal import Decimal

from sqlalchemy import Numeric, String, Uuid
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, generate_uuid


class TransportOption(Base):
    __tablename__ = "transport_option"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=generate_uuid,
    )
    mode: Mapped[str] = mapped_column(String(50), nullable=False)
    destination_label: Mapped[str] = mapped_column(String(255), nullable=False)
    pickup_location: Mapped[str] = mapped_column(String(255), nullable=False)
    duration_label: Mapped[str] = mapped_column(String(100), nullable=False)
    price_npr_min: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), nullable=True)
    price_npr_max: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), nullable=True)
    price_usd_min: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), nullable=True)
    price_usd_max: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), nullable=True)
    price_unit: Mapped[str] = mapped_column(String(50), nullable=False)
