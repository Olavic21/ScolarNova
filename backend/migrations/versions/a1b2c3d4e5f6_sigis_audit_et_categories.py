"""SIGIS : journal des opérations sensibles et catégories de notifications.

Revision ID: a1b2c3d4e5f6
Revises: 6005fa165404
Create Date: 2026-12-29

Cette migration est additive : aucune colonne ni donnée existante n'est modifiée
ou supprimée. Elle préserve la compatibilité avec les données déjà en production.
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "a1b2c3d4e5f6"
down_revision: Union[str, Sequence[str], None] = "6005fa165404"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "journal_operation",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("utilisateur_id", sa.Integer(), nullable=True),
        sa.Column("action", sa.String(length=64), nullable=False),
        sa.Column("ressource", sa.String(length=64), nullable=False),
        sa.Column("ressource_id", sa.Integer(), nullable=True),
        sa.Column("details", sa.JSON(), nullable=True),
        sa.Column("cree_le", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["utilisateur_id"], ["utilisateur.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_journal_operation_utilisateur_id"), "journal_operation", ["utilisateur_id"], unique=False)
    op.create_index(op.f("ix_journal_operation_action"), "journal_operation", ["action"], unique=False)
    op.create_index(op.f("ix_journal_operation_cree_le"), "journal_operation", ["cree_le"], unique=False)

    with op.batch_alter_table("notification") as batch:
        batch.add_column(
            sa.Column("categorie", sa.String(length=32), server_default="systeme", nullable=False)
        )


def downgrade() -> None:
    with op.batch_alter_table("notification") as batch:
        batch.drop_column("categorie")
    op.drop_index(op.f("ix_journal_operation_cree_le"), table_name="journal_operation")
    op.drop_index(op.f("ix_journal_operation_action"), table_name="journal_operation")
    op.drop_index(op.f("ix_journal_operation_utilisateur_id"), table_name="journal_operation")
    op.drop_table("journal_operation")
