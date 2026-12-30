"""Import complet, reproductible et idempotent du dataset SIGIS_DATASET_V2."""

import argparse
import hashlib
import json
import secrets
import sys
from datetime import date, datetime, timedelta
from decimal import Decimal
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.models.academique import (
    Affectation, AnneeAcademique, Inscription, UniteEnseignement,
)
from app.models.institution import (
    Actualite, DocumentInstitutionnel, Institution, Salle,
    Semestre, SourceInstitutionnelle,
)
from app.models.notes import Note
from app.models.personnes import Enseignant, Etudiant
from app.models.referentiel import Cycle, Cursus, Filiere, Niveau
from app.models.resultat import Resultat
from app.models.edt import Creneau
from app.models.notification import Notification
from app.models.user import Role, User


DEFAULT_DATASET = Path(__file__).resolve().parents[2] / "dataset" / "SIGIS_DATASET_V2"


def load(dataset: Path, relative: str):
    path = dataset / relative
    if not path.is_file():
        raise FileNotFoundError(f"Fichier dataset manquant : {path}")
    with path.open("r", encoding="utf-8") as stream:
        return json.load(stream)


def iso_date(value):
    if not value:
        return None
    try:
        return date.fromisoformat(value)
    except ValueError:
        return None


def iso_datetime(value):
    if not value:
        return None
    try:
        return datetime.fromisoformat(value)
    except ValueError:
        return None


def no_login_hash(username: str) -> str:
    """Hash impossible à utiliser comme mot de passe : aucun secret connu."""
    return "$DISABLED$" + hashlib.sha512(
        f"{username}:{secrets.token_hex(32)}".encode("utf-8")
    ).hexdigest()


def import_dataset(dataset: Path, apply: bool = False) -> dict:
    report = {
        "dataset": str(dataset),
        "mode": "apply" if apply else "dry_run",
        "imported": 0,
        "existing": 0,
        "rejected": 0,
        "tables": {},
        "protected": {
            "accounts_modified": 0,
            "accounts_created": 0,
            "existing_data_deleted": 0,
        },
    }

    institution_data = load(dataset, "01_INSTITUTION/institution.json")
    cycles_data = load(dataset, "02_ACADEMIC/cycles.json")
    filieres_data = load(dataset, "02_ACADEMIC/filieres.json")
    niveaux_data = load(dataset, "02_ACADEMIC/niveaux.json")
    years_data = load(dataset, "02_ACADEMIC/annees_academiques.json")
    semesters_data = load(dataset, "02_ACADEMIC/semestres.json")
    teachers_data = load(dataset, "03_PERSONNEL/enseignants_demo.json")
    actualites_data = load(dataset, "04_DOCUMENTS/actualites.json")
    documents_data = load(dataset, "04_DOCUMENTS/documents_institutionnels.json")
    edt_data = load(dataset, "05_DEMO_DATA/emplois_du_temps.json")
    students_data = load(dataset, "05_DEMO_DATA/etudiants.json")
    inscriptions_data = load(dataset, "05_DEMO_DATA/inscriptions.json")
    notes_data = load(dataset, "05_DEMO_DATA/notes.json")
    notifications_data = load(dataset, "05_DEMO_DATA/notifications.json")
    results_data = load(dataset, "05_DEMO_DATA/resultats.json")
    rooms_data = load(dataset, "05_DEMO_DATA/salles.json")
    ue_data = load(dataset, "05_DEMO_DATA/ue_demo.json")
    sources_data = load(dataset, "06_SOURCES/sources.json")

    db: Session = SessionLocal()
    try:
        def add(table: str, obj, existing=None):
            if existing is not None:
                report["existing"] += 1
                report["tables"].setdefault(table, {"imported": 0, "existing": 0, "rejected": 0})
                report["tables"][table]["existing"] += 1
                return existing
            db.add(obj)
            report["imported"] += 1
            report["tables"].setdefault(table, {"imported": 0, "existing": 0, "rejected": 0})
            report["tables"][table]["imported"] += 1
            return obj

        def reject(table: str, count: int, reason: str):
            report["rejected"] += count
            report["tables"].setdefault(table, {"imported": 0, "existing": 0, "rejected": 0})
            report["tables"][table]["rejected"] += count
            report.setdefault("reasons", {})
            report["reasons"][reason] = report["reasons"].get(reason, 0) + count

        db.flush()

        # Institution
        if isinstance(institution_data, dict) and institution_data.get("id"):
            existing = db.scalar(select(Institution).where(Institution.dataset_id == institution_data["id"]))
            add("institution", Institution(
                dataset_id=institution_data["id"],
                nom=institution_data["nom_officiel"],
                sigle=institution_data["sigle"],
                date_creation=iso_date(institution_data.get("date_creation")),
                ville=institution_data.get("ville"),
                pays=institution_data.get("pays"),
                adresse_postale=institution_data.get("adresse_postale"),
                telephone=institution_data.get("telephone"),
                fax=institution_data.get("fax"),
                email=institution_data.get("email"),
                site_web=institution_data.get("site_web"),
                missions=institution_data.get("missions"),
                niveau_confiance=institution_data.get("niveau_confiance"),
                source_id=institution_data.get("source_id"),
            ), existing)

        # Sources
        for source in sources_data:
            existing = db.scalar(select(SourceInstitutionnelle).where(
                SourceInstitutionnelle.dataset_id == source["source_id"]
            ))
            add("source_institutionnelle", SourceInstitutionnelle(
                dataset_id=source["source_id"],
                titre=source["source_title"],
                url=source.get("source_url"),
                type_source=source.get("type_source"),
                date_publication=iso_date(source.get("date_publication")),
                date_consultation=iso_date(source.get("date_consultation")),
            ), existing)

        # Semestres
        semesters = {}
        for source in semesters_data:
            existing = db.scalar(select(Semestre).where(Semestre.dataset_id == source["id"]))
            obj = add("semestre", Semestre(
                dataset_id=source["id"], code=source["code"], ordre=source["ordre"], note=source.get("note")
            ), existing)
            semesters[source["code"]] = obj
            db.flush()

        # Cycles, cursus synthétiques structurés pour respecter le modèle
        cycle_sql = {}
        cursus_sql = {}
        for source in cycles_data:
            existing = db.scalar(select(Cycle).where(
                (Cycle.dataset_id == source["id"]) | (Cycle.code == source["code"])
            ))
            cycle = add("cycle", Cycle(
                dataset_id=source["id"],
                dataset_type=source.get("type_donnee"),
                code=source["code"],
                libelle=source["nom"],
                actif=source["niveau_confiance"] == "confirme",
                niveau_confiance=source["niveau_confiance"],
            ), existing)
            if existing is not None:
                existing.dataset_id = source["id"]
                existing.dataset_type = source.get("type_donnee")
                existing.niveau_confiance = source.get("niveau_confiance")
                existing.libelle = source["nom"]
                existing.actif = source.get("niveau_confiance") == "confirme"
                cycle = existing
            db.flush()
            cycle_sql[source["id"]] = cycle
            existing_cursus = db.scalar(select(Cursus).where(
                Cursus.cycle_id == cycle.id, Cursus.code == source["code"]
            ))
            cursus = add("cursus", Cursus(
                cycle_id=cycle.id, code=source["code"], libelle=source["nom"], actif=cycle.actif
            ), existing_cursus)
            db.flush()
            cursus_sql[source["id"]] = cursus

        # Niveaux
        level_sql = {}
        level_names = {"N1": "Première année", "N2": "Deuxième année", "M1": "Première année du cycle Master"}
        level_candidates = {}
        for source in niveaux_data:
            level_candidates[source["id"]] = source
            if source["id"] == "NIV-003":
                cursus = cursus_sql["CYC-002"]
            elif source["id"] == "NIV-001":
                cursus = cursus_sql["CYC-001"]
            else:
                cursus = cursus_sql["CYC-001"]
            existing = db.scalar(select(Niveau).where(
                Niveau.cursus_id == cursus.id, Niveau.code == source["code"]
            ))
            level = add("niveau", Niveau(
                cursus_id=cursus.id, code=source["code"], libelle=source["nom"], actif=True
            ), existing)
            db.flush()
            level_sql[source["id"]] = level

        # Pour ITT/IPT N1/N2 est un choix de correspondance explicite
        level_n1 = level_sql.get("NIV-001")
        level_n2 = level_sql.get("NIV-002")
        master_level = level_sql.get("NIV-003")
        init_level = None
        if "CYC-003" in cursus_sql:
            existing_init_level = db.scalar(select(Niveau).where(
                Niveau.cursus_id == cursus_sql["CYC-003"].id,
                Niveau.code == "N1",
            ))
            init_level = add("niveau", Niveau(
                cursus_id=cursus_sql["CYC-003"].id,
                code="N1",
                libelle="Première année",
                actif=True,
            ), existing_init_level)
            db.flush()

        # Filières
        filiere_sql = {}
        for source in filieres_data:
            level = level_n1
            if source["cycle_id"] == "CYC-002":
                level = master_level
            elif source["cycle_id"] == "CYC-003":
                level = init_level
            existing = db.scalar(select(Filiere).where(
                (Filiere.dataset_id == source["id"]) | (Filiere.code == source["code"])
            ))
            filiere = add("filiere", Filiere(
                dataset_id=source["id"],
                dataset_type=source.get("type_donnee"),
                niveau_id=level.id,
                code=source["code"],
                libelle=source["nom"],
                actif=not bool(source.get("historique")),
                historique=bool(source.get("historique")),
            ), existing)
            if existing is not None:
                existing.dataset_id = source["id"]
                existing.dataset_type = source.get("type_donnee")
                existing.niveau_id = level.id
                existing.libelle = source["nom"]
                existing.actif = not bool(source.get("historique"))
                existing.historique = bool(source.get("historique"))
                filiere = existing
            db.flush()
            filiere_sql[source["id"]] = filiere

        # Années
        year_sql = {}
        for source in years_data:
            existing = db.scalar(select(AnneeAcademique).where(
                (AnneeAcademique.dataset_id == source["id"]) |
                (AnneeAcademique.code == source["libelle"])
            ))
            year = add("annee_academique", AnneeAcademique(
                dataset_id=source["id"],
                dataset_type=source.get("type_donnee"),
                code=source["libelle"],
                actif=source.get("niveau_confiance") == "confirme",
            ), existing)
            if existing is not None:
                existing.dataset_id = source["id"]
                existing.dataset_type = source.get("type_donnee")
                existing.actif = source.get("niveau_confiance") == "confirme"
                year = existing
            db.flush()
            year_sql[source["id"]] = year

        # Salles
        room_sql = {}
        for source in rooms_data:
            existing = db.scalar(select(Salle).where(Salle.dataset_id == source["id"]))
            room = add("salle", Salle(
                dataset_id=source["id"], nom=source["nom"],
                capacite=source["capacite"], dataset_type=source.get("type_donnee")
            ), existing)
            db.flush()
            room_sql[source["id"]] = room

        # Actualités
        for source in actualites_data:
            existing = db.scalar(select(Actualite).where(Actualite.dataset_id == source["id"]))
            add("actualite", Actualite(
                dataset_id=source["id"], titre=source["titre"], date=iso_date(source["date"]),
                categorie=source.get("categorie"), url=source.get("url"), image=source.get("image"),
                description=source.get("description"), source_id=source.get("source_id"),
                niveau_confiance=source.get("niveau_confiance"),
            ), existing)

        # Documents institutionnels
        for source in documents_data:
            existing = db.scalar(select(DocumentInstitutionnel).where(
                DocumentInstitutionnel.dataset_id == source["id"]
            ))
            add("document_institutionnel", DocumentInstitutionnel(
                dataset_id=source["id"], titre=source["titre"], type=source["type"],
                annee=source.get("annee"), url=source.get("url"),
                date_publication=iso_date(source.get("date_publication")),
                source_id=source.get("source_id"), niveau_confiance=source.get("niveau_confiance"),
            ), existing)

        # Enseignants démo
        teacher_sql = {}
        for source in teachers_data:
            matricule = source["id"].replace("ENS-DEMO-", "DEMO-ENS-")
            existing = db.scalar(select(Enseignant).where(
                (Enseignant.dataset_id == source["id"]) | (Enseignant.matricule == matricule)
            ))
            teacher = add("enseignant", Enseignant(
                dataset_id=source["id"], dataset_type=source.get("type_donnee"),
                matricule=matricule, nom=source["nom"], prenom=source["prenom"],
                email=source.get("email"), actif=False, utilisateur_id=None,
            ), existing)
            if existing is not None:
                existing.dataset_id = source["id"]
                existing.dataset_type = source.get("type_donnee")
                existing.email = source.get("email")
                teacher = existing
            db.flush()
            teacher_sql[source["id"]] = teacher

            if apply and teacher.utilisateur_id is None:
                username = f"demo.ens.{source['id'].lower()}"
                account = db.scalar(select(User).where(User.username == username))
                if account is None:
                    account = User(username=username, password_hash=no_login_hash(username),
                                   role=Role.ENSEIGNANT.value, actif=False)
                    db.add(account)
                    db.flush()
                    teacher.utilisateur_id = account.id
                    report["protected"]["accounts_created"] += 1

        # Étudiants démo
        student_sql = {}
        for source in students_data:
            existing = db.scalar(select(Etudiant).where(
                (Etudiant.dataset_id == source["id"]) |
                (Etudiant.matricule == source["matricule"])
            ))
            student = add("etudiant", Etudiant(
                dataset_id=source["id"], dataset_type=source.get("type_donnee"),
                matricule=source["matricule"], nom=source["nom"], prenom=source["prenom"],
                email=source.get("email"), actif=source.get("statut") not in ("ancien", "inactif"),
                date_naissance=iso_date(source.get("date_naissance")),
                lieu_naissance=source.get("lieu_naissance"),
                sexe=source.get("sexe"), telephone=source.get("telephone"), adresse=source.get("adresse"),
                utilisateur_id=None,
            ), existing)
            if existing is not None:
                existing.dataset_id = source["id"]
                existing.dataset_type = source.get("type_donnee")
                existing.email = source.get("email")
                existing.date_naissance = iso_date(source.get("date_naissance"))
                existing.lieu_naissance = source.get("lieu_naissance")
                existing.sexe = source.get("sexe")
                existing.telephone = source.get("telephone")
                existing.adresse = source.get("adresse")
                existing.actif = source.get("statut") not in ("ancien", "inactif")
                student = existing
            db.flush()
            student_sql[source["id"]] = student

            if apply and student.utilisateur_id is None:
                if source["id"] == "ETU-001":
                    continue
                index = source["id"].replace("ETU-", "")
                username = f"demo.etudiant.{index}"
                account = db.scalar(select(User).where(User.username == username))
                if account is None:
                    account = User(username=username, password_hash=no_login_hash(username),
                                   role=Role.ETUDIANT.value, actif=False)
                    db.add(account)
                    db.flush()
                    student.utilisateur_id = account.id
                    report["protected"]["accounts_created"] += 1

        # Lier uniquement le compte étudiant démo existant sans changer son mot de passe
        existing_student_account = db.scalar(select(User).where(User.username == "sigis_etudiant"))
        first_demo = student_sql.get("ETU-001")
        if apply and existing_student_account and first_demo:
            old_account_id = first_demo.utilisateur_id
            first_demo.utilisateur_id = None
            first_demo.utilisateur_id = existing_student_account.id
            if old_account_id != existing_student_account.id:
                report["protected"]["accounts_modified"] += 1
            unused = db.scalar(select(User).where(User.username == "demo.etudiant.001"))
            if unused is not None:
                for notification in db.scalars(
                    select(Notification).where(Notification.utilisateur_id == unused.id)
                ).all():
                    db.delete(notification)
                db.delete(unused)

        # UE démo
        ue_sql = {}
        for source in ue_data:
            existing = db.scalar(select(UniteEnseignement).where(
                UniteEnseignement.dataset_id == source["id"]
            ))
            if existing is None:
                existing = db.scalar(select(UniteEnseignement).where(
                    UniteEnseignement.niveau_id == level.id,
                    UniteEnseignement.code == source["code"],
                ))
            level = level_sql.get(source["niveau_id"])
            filiere = filiere_sql.get(source["filiere_id"])
            if level is None or filiere is None:
                reject("unite_enseignement", 1, f"références UE manquantes : {source['id']}")
                continue
            ue = add("unite_enseignement", UniteEnseignement(
                dataset_id=source["id"], dataset_type=source.get("type_donnee"),
                niveau_id=level.id, filiere_id=filiere.id,
                code=source["code"], libelle=source["intitule"],
                credits=source.get("credits"), coefficient=Decimal("1.00"),
                volume_horaire=source.get("volume_horaire"), semestre=source.get("semestre"), actif=True,
            ), existing)
            db.flush()
            ue_sql[source["id"]] = ue

        # Inscriptions
        inscription_sql = {}
        for source in inscriptions_data:
            student = student_sql.get(source["etudiant_id"])
            year = year_sql.get(source["annee_academique_id"])
            level = level_sql.get(source["niveau_id"])
            filiere = filiere_sql.get(source["filiere_id"])
            if not all((student, year, level, filiere)):
                reject("inscription", 1, f"références inscription manquantes : {source['id']}")
                continue
            existing = db.scalar(select(Inscription).where(Inscription.dataset_id == source["id"]))
            if existing is None:
                existing = db.scalar(select(Inscription).where(
                    Inscription.etudiant_id == student.id,
                    Inscription.annee_id == year.id,
                ))
            statut = {
                "validee": "active",
                "en_attente": "en_attente",
                "rejetee": "rejetee",
            }.get(source["statut"], source["statut"])
            ins = add("inscription", Inscription(
                dataset_id=source["id"], dataset_type=source.get("type_donnee"),
                etudiant_id=student.id, niveau_id=level.id, annee_id=year.id,
                filiere_id=filiere.id, statut=statut,
                date_inscription=iso_date(source.get("date_inscription")),
                type_inscription=source.get("type_inscription"),
            ), existing)
            db.flush()
            inscription_sql[source["id"]] = ins

        # Affectations enseignant -> UE
        for edt in edt_data:
            teacher = teacher_sql.get(edt["enseignant_id"])
            ue = ue_sql.get(edt["ue_id"])
            year = next((y for y in year_sql.values() if y.code == "2026-2027"), None)
            if not teacher or not ue or not year:
                continue
            existing = db.scalar(select(Affectation).where(
                Affectation.enseignant_id == teacher.id,
                Affectation.ue_id == ue.id,
                Affectation.annee_id == year.id,
            ))
            add("affectation", Affectation(
                enseignant_id=teacher.id, ue_id=ue.id, annee_id=year.id
            ), existing)

        # Notes
        scolarite = db.scalar(select(User).where(User.role == Role.SCOLARITE.value).order_by(User.id))
        for source in notes_data:
            student = student_sql.get(source["etudiant_id"])
            ue = ue_sql.get(source["ue_id"])
            if not student or not ue or scolarite is None:
                reject("note", 1, f"données note manquantes : {source['id']}")
                continue
            ins_candidates = [
                i for i in inscription_sql.values()
                if i.etudiant_id == student.id and i.niveau_id == ue.niveau_id
            ]
            if not ins_candidates:
                reject("note", 1, f"aucune inscription pour note : {source['id']}")
                continue
            ins_candidates.sort(key=lambda i: i.annee_id, reverse=True)
            ins = ins_candidates[0]
            existing = db.scalar(select(Note).where(Note.dataset_id == source["id"]))
            if existing is None:
                existing = db.scalar(select(Note).where(
                    Note.inscription_id == ins.id, Note.ue_id == ue.id
                ))
            add("note", Note(
                dataset_id=source["id"], inscription_id=ins.id, ue_id=ue.id,
                valeur=Decimal(str(source["moyenne_ue"])),
                statut="publiee", saisi_par_id=scolarite.id,
                note_cc=Decimal(str(source["note_cc"])) if source.get("note_cc") is not None else None,
                note_tp=Decimal(str(source["note_tp"])) if source.get("note_tp") is not None else None,
                note_examen=Decimal(str(source["note_examen"])) if source.get("note_examen") is not None else None,
                credits_obtenus=source.get("credits_obtenus"),
                ponderation=source.get("ponderation"),
            ), existing)

        # Résultats semestriels
        for source in results_data:
            student = student_sql.get(source["etudiant_id"])
            year = year_sql.get(source["annee_academique_id"])
            if not student or not year:
                reject("resultat", 1, f"données résultat manquantes : {source['id']}")
                continue
            ins = db.scalar(select(Inscription).where(
                Inscription.etudiant_id == student.id, Inscription.annee_id == year.id
            ))
            if ins is None:
                ins = next((i for i in inscription_sql.values()
                            if i.etudiant_id == student.id), None)
            if ins is None:
                reject("resultat", 1, f"aucune inscription pour résultat : {source['id']}")
                continue
            existing = db.scalar(select(Resultat).where(Resultat.dataset_id == source["id"]))
            if existing is None:
                existing = db.scalar(select(Resultat).where(
                    Resultat.inscription_id == ins.id,
                    Resultat.ue_id.is_(None),
                    Resultat.semestre == source["semestre"],
                ))
            add("resultat", Resultat(
                dataset_id=source["id"], inscription_id=ins.id, ue_id=None,
                moyenne=Decimal(str(source["moyenne_semestre"])),
                decision=source["decision"].capitalize(),
                publie=True, semestre=source["semestre"],
                credits_obtenus=source.get("credits_obtenus"),
                credits_total=source.get("credits_total"),
                regle=source.get("regle"),
            ), existing)

        # Emploi du temps
        weekday_dates = {
            "Lundi": 0, "Mardi": 1, "Mercredi": 2, "Jeudi": 3,
            "Vendredi": 4, "Samedi": 5, "Dimanche": 6,
        }
        year_start = date(2026, 9, 1)
        for source in edt_data:
            teacher = teacher_sql.get(source["enseignant_id"])
            ue = ue_sql.get(source["ue_id"])
            room = room_sql.get(source["salle_id"])
            year = next((y for y in year_sql.values() if y.code == "2026-2027"), None)
            if not teacher or not ue or not room or not year:
                reject("creneau", 1, f"données EDT manquantes : {source['id']}")
                continue
            target = weekday_dates.get(source["jour"])
            if target is None:
                reject("creneau", 1, f"jour EDT inconnu : {source['id']}")
                continue
            jour = year_start + timedelta(days=(target - year_start.weekday()) % 7)
            debut = datetime.strptime(source["heure_debut"], "%H:%M").time()
            fin = (datetime.combine(jour, debut) + timedelta(hours=source["duree_h"])).time()
            existing = db.scalar(select(Creneau).where(
                Creneau.ue_id == ue.id, Creneau.enseignant_id == teacher.id,
                Creneau.jour == jour, Creneau.debut == debut,
            ))
            add("creneau", Creneau(
                ue_id=ue.id, enseignant_id=teacher.id, annee_id=year.id,
                groupe="DEMO", salle=room.nom, salle_id=room.id,
                jour=jour, debut=debut, fin=fin, publie=True,
            ), existing)

        # Notifications fictives adressées à chaque compte étudiant connu
        student_users = db.scalars(select(User).where(User.role == Role.ETUDIANT.value)).all()
        for notification in notifications_data:
            for target in student_users:
                existing = db.scalar(select(Notification).where(
                    Notification.utilisateur_id == target.id,
                    Notification.titre == notification["titre"],
                    Notification.message == notification["mention"],
                ))
                add("notification", Notification(
                    utilisateur_id=target.id,
                    titre=notification["titre"],
                    message=notification["mention"],
                    categorie=notification["type"],
                    lue=False,
                ), existing)

        if apply:
            db.commit()
        else:
            db.rollback()
    except IntegrityError as exc:
        db.rollback()
        raise RuntimeError(f"Contrainte SQL violée pendant l'import : {exc}") from exc
    finally:
        db.close()

    return report


def main() -> int:
    repository = Path(__file__).resolve().parents[2]
    parser = argparse.ArgumentParser(description="Import complet du dataset institutionnel SIGIS.")
    parser.add_argument("dataset", nargs="?", default=str(DEFAULT_DATASET))
    parser.add_argument("--apply", action="store_true")
    parser.add_argument("--report", default=str(repository / "docs" / "dataset_import_report_v2.json"))
    args = parser.parse_args()
    dataset = Path(args.dataset).expanduser().resolve()
    if not dataset.is_dir():
        print(f"Dataset introuvable : {dataset}", file=sys.stderr)
        return 2
    try:
        report = import_dataset(dataset, args.apply)
    except Exception as exc:
        print(str(exc), file=sys.stderr)
        return 1
    output = Path(args.report).expanduser().resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=2))
    print(f"Rapport : {output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
