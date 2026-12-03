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
    """Create the booking table for the payment gateway abstraction."""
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
    with op.batch_alter_table("booking", schema=None) as batch_op:
        batch_op.create_index(batch_op.f("ix_booking_trek_route_id"), ["trek_route_id"], unique=False)
        batch_op.create_index(batch_op.f("ix_booking_inquiry_id"), ["inquiry_id"], unique=False)


def downgrade() -> None:
    """Drop the booking table."""
    with op.batch_alter_table("booking", schema=None) as batch_op:
        batch_op.drop_index(batch_op.f("ix_booking_inquiry_id"))
        batch_op.drop_index(batch_op.f("ix_booking_trek_route_id"))
    op.drop_table("booking")
