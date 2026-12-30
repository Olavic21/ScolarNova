"""SIGIS : champs et tables pour l'intégration complète du dataset V2.

Revision ID: c2d3e4f5a6b7
Revises: b7d8e9f0a1b2
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "c2d3e4f5a6b7"
down_revision: Union[str, Sequence[str], None] = "b7d8e9f0a1b2"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    for table in ("cycle", "annee_academique", "etudiant", "enseignant", "unite_enseignement",
                  "inscription", "note", "resultat"):
        with op.batch_alter_table(table) as batch:
            batch.add_column(sa.Column("dataset_id", sa.String(length=32), nullable=True))
            batch.add_column(sa.Column("dataset_type", sa.String(length=32), nullable=True))
            batch.create_unique_constraint(f"uq_{table}_dataset_id", ["dataset_id"])

    with op.batch_alter_table("cycle") as batch:
        batch.add_column(sa.Column("niveau_confiance", sa.String(length=16), nullable=True))
    with op.batch_alter_table("filiere") as batch:
        batch.add_column(sa.Column("historique", sa.Boolean(), server_default=sa.text("false"), nullable=False))
        batch.add_column(sa.Column("dataset_id", sa.String(length=32), nullable=True))
        batch.add_column(sa.Column("dataset_type", sa.String(length=32), nullable=True))
        batch.create_unique_constraint("uq_filiere_dataset_id", ["dataset_id"])

    with op.batch_alter_table("etudiant") as batch:
        batch.add_column(sa.Column("sexe", sa.String(length=10), nullable=True))
        batch.add_column(sa.Column("telephone", sa.String(length=32), nullable=True))
        batch.add_column(sa.Column("adresse", sa.String(length=255), nullable=True))
    with op.batch_alter_table("unite_enseignement") as batch:
        batch.add_column(sa.Column("volume_horaire", sa.Integer(), nullable=True))
        batch.add_column(sa.Column("semestre", sa.String(length=8), nullable=True))
        batch.add_column(sa.Column("filiere_id", sa.Integer(), nullable=True))
        batch.create_foreign_key("fk_ue_filiere", "filiere", ["filiere_id"], ["id"])
    with op.batch_alter_table("inscription") as batch:
        batch.add_column(sa.Column("filiere_id", sa.Integer(), nullable=True))
        batch.add_column(sa.Column("date_inscription", sa.Date(), nullable=True))
        batch.add_column(sa.Column("type_inscription", sa.String(length=32), nullable=True))
        batch.create_foreign_key("fk_inscription_filiere", "filiere", ["filiere_id"], ["id"])
    with op.batch_alter_table("note") as batch:
        batch.add_column(sa.Column("note_cc", sa.Numeric(4, 2), nullable=True))
        batch.add_column(sa.Column("note_tp", sa.Numeric(4, 2), nullable=True))
        batch.add_column(sa.Column("note_examen", sa.Numeric(4, 2), nullable=True))
        batch.add_column(sa.Column("credits_obtenus", sa.Integer(), nullable=True))
        batch.add_column(sa.Column("ponderation", sa.String(length=64), nullable=True))
    with op.batch_alter_table("resultat") as batch:
        batch.add_column(sa.Column("semestre", sa.String(length=8), nullable=True))
        batch.add_column(sa.Column("credits_obtenus", sa.Integer(), nullable=True))
        batch.add_column(sa.Column("credits_total", sa.Integer(), nullable=True))
        batch.add_column(sa.Column("regle", sa.String(length=255), nullable=True))
    op.create_table(
        "institution",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("dataset_id", sa.String(32), nullable=False, unique=True),
        sa.Column("nom", sa.String(255), nullable=False),
        sa.Column("sigle", sa.String(32), nullable=False),
        sa.Column("date_creation", sa.Date(), nullable=True),
        sa.Column("ville", sa.String(120), nullable=True),
        sa.Column("pays", sa.String(120), nullable=True),
        sa.Column("adresse_postale", sa.String(255), nullable=True),
        sa.Column("telephone", sa.String(32), nullable=True),
        sa.Column("fax", sa.String(32), nullable=True),
        sa.Column("email", sa.String(120), nullable=True),
        sa.Column("site_web", sa.String(255), nullable=True),
        sa.Column("missions", sa.JSON(), nullable=True),
        sa.Column("niveau_confiance", sa.String(16), nullable=True),
        sa.Column("source_id", sa.String(32), nullable=True),
    )
    op.create_table(
        "semestre",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("dataset_id", sa.String(32), nullable=False, unique=True),
        sa.Column("code", sa.String(8), nullable=False, unique=True),
        sa.Column("ordre", sa.Integer(), nullable=False),
        sa.Column("note", sa.String(255), nullable=True),
    )
    op.create_table(
        "salle",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("dataset_id", sa.String(32), nullable=False, unique=True),
        sa.Column("nom", sa.String(120), nullable=False, unique=True),
        sa.Column("capacite", sa.Integer(), nullable=False),
        sa.Column("dataset_type", sa.String(32), nullable=True),
    )
    with op.batch_alter_table("creneau") as batch:
        batch.add_column(sa.Column("salle_id", sa.Integer(), nullable=True))
        batch.create_foreign_key("fk_creneau_salle", "salle", ["salle_id"], ["id"])
    op.create_table(
        "source_institutionnelle",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("dataset_id", sa.String(32), nullable=False, unique=True),
        sa.Column("titre", sa.String(255), nullable=False),
        sa.Column("url", sa.String(500), nullable=True),
        sa.Column("type_source", sa.String(64), nullable=True),
        sa.Column("date_publication", sa.Date(), nullable=True),
        sa.Column("date_consultation", sa.Date(), nullable=True),
    )
    op.create_table(
        "actualite",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("dataset_id", sa.String(32), nullable=False, unique=True),
        sa.Column("titre", sa.String(255), nullable=False),
        sa.Column("date", sa.Date(), nullable=False),
        sa.Column("categorie", sa.String(64), nullable=True),
        sa.Column("url", sa.String(500), nullable=True),
        sa.Column("image", sa.String(500), nullable=True),
        sa.Column("description", sa.String(1000), nullable=True),
        sa.Column("source_id", sa.String(32), nullable=True),
        sa.Column("niveau_confiance", sa.String(16), nullable=True),
    )
    op.create_table(
        "document_institutionnel",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("dataset_id", sa.String(32), nullable=False, unique=True),
        sa.Column("titre", sa.String(255), nullable=False),
        sa.Column("type", sa.String(64), nullable=False),
        sa.Column("annee", sa.String(16), nullable=True),
        sa.Column("url", sa.String(500), nullable=True),
        sa.Column("date_publication", sa.Date(), nullable=True),
        sa.Column("source_id", sa.String(32), nullable=True),
        sa.Column("niveau_confiance", sa.String(16), nullable=True),
    )


def downgrade() -> None:
    with op.batch_alter_table("creneau") as batch:
        batch.drop_constraint("fk_creneau_salle", type_="foreignkey")
        batch.drop_column("salle_id")
    with op.batch_alter_table("resultat") as batch:
        batch.drop_column("regle")
        batch.drop_column("credits_total")
        batch.drop_column("credits_obtenus")
        batch.drop_column("semestre")
    with op.batch_alter_table("note") as batch:
        batch.drop_column("ponderation")
        batch.drop_column("credits_obtenus")
        batch.drop_column("note_examen")
        batch.drop_column("note_tp")
        batch.drop_column("note_cc")
    with op.batch_alter_table("inscription") as batch:
        batch.drop_constraint("fk_inscription_filiere", type_="foreignkey")
        batch.drop_column("dataset_type")
        batch.drop_column("dataset_id")
        batch.drop_column("type_inscription")
        batch.drop_column("date_inscription")
        batch.drop_column("filiere_id")
    with op.batch_alter_table("unite_enseignement") as batch:
        batch.drop_constraint("fk_ue_filiere", type_="foreignkey")
        batch.drop_column("dataset_type")
        batch.drop_column("dataset_id")
        batch.drop_column("filiere_id")
        batch.drop_column("semestre")
        batch.drop_column("volume_horaire")
    with op.batch_alter_table("etudiant") as batch:
        batch.drop_constraint("uq_etudiant_dataset_id", type_="unique")
        batch.drop_column("dataset_type")
        batch.drop_column("dataset_id")
        batch.drop_column("adresse")
        batch.drop_column("telephone")
        batch.drop_column("sexe")
    with op.batch_alter_table("enseignant") as batch:
        batch.drop_constraint("uq_enseignant_dataset_id", type_="unique")
        batch.drop_column("dataset_type")
        batch.drop_column("dataset_id")
    with op.batch_alter_table("filiere") as batch:
        batch.drop_constraint("uq_filiere_dataset_id", type_="unique")
        batch.drop_column("dataset_type")
        batch.drop_column("dataset_id")
        batch.drop_column("historique")
    with op.batch_alter_table("annee_academique") as batch:
        batch.drop_constraint("uq_annee_academique_dataset_id", type_="unique")
        batch.drop_column("dataset_type")
        batch.drop_column("dataset_id")
    with op.batch_alter_table("cycle") as batch:
        batch.drop_constraint("uq_cycle_dataset_id", type_="unique")
        batch.drop_column("niveau_confiance")
        batch.drop_column("dataset_type")
        batch.drop_column("dataset_id")
    with op.batch_alter_table("note") as batch:
        batch.drop_constraint("uq_note_dataset_id", type_="unique")
        batch.drop_column("dataset_id")
    with op.batch_alter_table("resultat") as batch:
        batch.drop_constraint("uq_resultat_dataset_id", type_="unique")
        batch.drop_column("dataset_id")
    for table in ("document_institutionnel", "actualite", "source_institutionnelle", "salle",
                  "semestre", "institution"):
        op.drop_table(table)
