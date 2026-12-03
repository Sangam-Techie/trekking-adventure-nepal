"""0002_booking_table

Revision ID: a8e1b2c3d4e5
Revises: 9c7473f57116
Create Date: 2026-09-12 16:50:00.000000

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "a8e1b2c3d4e5"
down_revision: Union[str, Sequence[str], None] = "9c7473f57116"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create the booking table (idempotently) for the payment gateway abstraction."""
    bind = op.get_bind()
    inspector = sa.inspect(bind)

    if not inspector.has_table("booking"):
        op.create_table(
            "booking",
            sa.Column("id", sa.Uuid(), nullable=False),
            sa.Column("inquiry_id", sa.Uuid(), nullable=True),
            sa.Column("trek_route_id", sa.Uuid(), nullable=False),
            sa.Column("payment_provider", sa.String(length=50), nullable=False),
            sa.Column("payment_status", sa.String(length=50), server_default="pending", nullable=False),
            sa.Column("amount_usd", sa.Numeric(precision=10, scale=2), nullable=False),
            sa.Column("currency", sa.String(length=10), server_default="USD", nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
            sa.ForeignKeyConstraint(["inquiry_id"], ["inquiry.id"], ondelete="SET NULL"),
            sa.ForeignKeyConstraint(["trek_route_id"], ["trek_route.id"], ondelete="RESTRICT"),
            sa.PrimaryKeyConstraint("id"),
        )

    existing_indexes = {idx["name"] for idx in inspector.get_indexes("booking")}
    idx_route = op.f("ix_booking_trek_route_id")
    idx_inquiry = op.f("ix_booking_inquiry_id")

    with op.batch_alter_table("booking", schema=None) as batch_op:
        if idx_route not in existing_indexes:
            batch_op.create_index(idx_route, ["trek_route_id"], unique=False)
        if idx_inquiry not in existing_indexes:
            batch_op.create_index(idx_inquiry, ["inquiry_id"], unique=False)


def downgrade() -> None:
    """Drop the booking table if it exists."""
    bind = op.get_bind()
    inspector = sa.inspect(bind)

    if inspector.has_table("booking"):
        existing_indexes = {idx["name"] for idx in inspector.get_indexes("booking")}
        idx_route = op.f("ix_booking_trek_route_id")
        idx_inquiry = op.f("ix_booking_inquiry_id")

        with op.batch_alter_table("booking", schema=None) as batch_op:
            if idx_inquiry in existing_indexes:
                batch_op.drop_index(idx_inquiry)
            if idx_route in existing_indexes:
                batch_op.drop_index(idx_route)
        op.drop_table("booking")
