"""SIGIS : coefficients des UE et résultats académiques persistés.

Revision ID: b7d8e9f0a1b2
Revises: a1b2c3d4e5f6
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "b7d8e9f0a1b2"
down_revision: Union[str, Sequence[str], None] = "a1b2c3d4e5f6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table("unite_enseignement") as batch:
        batch.add_column(
            sa.Column("coefficient", sa.Numeric(precision=4, scale=2),
                      server_default="1.00", nullable=False)
        )

    op.create_table(
        "resultat",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("inscription_id", sa.Integer(), nullable=False),
        sa.Column("ue_id", sa.Integer(), nullable=True),
        sa.Column("moyenne", sa.Numeric(precision=5, scale=2), nullable=False),
        sa.Column("decision", sa.String(length=30), nullable=False),
        sa.Column("publie", sa.Boolean(), server_default=sa.text("false"), nullable=False),
        sa.Column("calcule_le", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["inscription_id"], ["inscription.id"]),
        sa.ForeignKeyConstraint(["ue_id"], ["unite_enseignement.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("inscription_id", "ue_id", name="uq_resultat_inscription_ue"),
        sa.CheckConstraint("moyenne >= 0 AND moyenne <= 20", name="ck_resultat_moyenne"),
    )
    op.create_index(op.f("ix_resultat_inscription_id"), "resultat", ["inscription_id"], unique=False)
    op.create_index(op.f("ix_resultat_ue_id"), "resultat", ["ue_id"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_resultat_ue_id"), table_name="resultat")
    op.drop_index(op.f("ix_resultat_inscription_id"), table_name="resultat")
    op.drop_table("resultat")
    with op.batch_alter_table("unite_enseignement") as batch:
        batch.drop_column("coefficient")
