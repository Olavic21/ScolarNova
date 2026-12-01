"""lien compte fiche

Revision ID: c4fa2ea669bf
Revises: 7f30d63e7498
Create Date: 2026-11-30 23:59:12.273271

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'c4fa2ea669bf'
down_revision: Union[str, Sequence[str], None] = '7f30d63e7498'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column('enseignant', sa.Column('utilisateur_id', sa.Integer(), nullable=True))
    op.create_unique_constraint('enseignant_utilisateur_id_key', 'enseignant', ['utilisateur_id'])
    op.create_foreign_key('enseignant_utilisateur_id_fkey', 'enseignant', 'utilisateur', ['utilisateur_id'], ['id'])
    op.add_column('etudiant', sa.Column('utilisateur_id', sa.Integer(), nullable=True))
    op.create_unique_constraint('etudiant_utilisateur_id_key', 'etudiant', ['utilisateur_id'])
    op.create_foreign_key('etudiant_utilisateur_id_fkey', 'etudiant', 'utilisateur', ['utilisateur_id'], ['id'])


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_constraint('etudiant_utilisateur_id_fkey', 'etudiant', type_='foreignkey')
    op.drop_constraint('etudiant_utilisateur_id_key', 'etudiant', type_='unique')
    op.drop_column('etudiant', 'utilisateur_id')
    op.drop_constraint('enseignant_utilisateur_id_fkey', 'enseignant', type_='foreignkey')
    op.drop_constraint('enseignant_utilisateur_id_key', 'enseignant', type_='unique')
    op.drop_column('enseignant', 'utilisateur_id')