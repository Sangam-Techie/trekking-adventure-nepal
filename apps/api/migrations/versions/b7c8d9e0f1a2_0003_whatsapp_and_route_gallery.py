"""0003_whatsapp_and_route_gallery

Revision ID: b7c8d9e0f1a2
Revises: a8e1b2c3d4e5
Create Date: 2026-09-12 17:30:00.000000

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "b7c8d9e0f1a2"
down_revision: Union[str, Sequence[str], None] = "a8e1b2c3d4e5"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add whatsapp_number to inquiry and gallery_images to trek_route."""
    with op.batch_alter_table("inquiry", schema=None) as batch_op:
        batch_op.add_column(sa.Column("whatsapp_number", sa.String(length=50), nullable=True))

    with op.batch_alter_table("trek_route", schema=None) as batch_op:
        batch_op.add_column(
            sa.Column("gallery_images", sa.JSON(), server_default="[]", nullable=False)
        )


def downgrade() -> None:
    """Revert whatsapp_number and gallery_images columns."""
    with op.batch_alter_table("trek_route", schema=None) as batch_op:
        batch_op.drop_column("gallery_images")

    with op.batch_alter_table("inquiry", schema=None) as batch_op:
        batch_op.drop_column("whatsapp_number")
