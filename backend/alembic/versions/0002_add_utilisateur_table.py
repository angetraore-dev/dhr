"""add utilisateur table

Revision ID: 0002_add_utilisateur_table
Revises: 0001_initial
Create Date: 2026-12-04 14:47:27.029720

"""

from __future__ import annotations

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "0002_add_utilisateur_table"
down_revision: str | None = "0001_initial"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "utilisateur",
        sa.Column("id_utilisateur", sa.Integer(), primary_key=True),
        sa.Column("email", sa.String(255), nullable=False),
        sa.Column("mot_de_passe_hash", sa.String(255), nullable=False),
        sa.Column(
            "role",
            sa.String(20),
            nullable=False,
            server_default=sa.text("'ingesteur'"),
        ),
        sa.Column(
            "actif",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("true"),
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.UniqueConstraint("email", name="uq_utilisateur_email"),
        sa.CheckConstraint("role IN ('admin','ingesteur')", name="utilisateur_role_check"),
    )
    op.create_index("ix_utilisateur_email", "utilisateur", ["email"])


def downgrade() -> None:
    op.drop_index("ix_utilisateur_email", table_name="utilisateur")
    op.drop_table("utilisateur")
