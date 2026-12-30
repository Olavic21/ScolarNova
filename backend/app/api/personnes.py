import re
import zipfile
from io import BytesIO
from xml.etree import ElementTree

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.core.security import hash_password
from app.models.personnel import PersonnelAdministratif
from app.models.personnes import Enseignant, Etudiant
from app.models.referentiel import Specialite
from app.models.user import Role, User
from app.schemas.personnes import (
    CompteEtudiantCreate, EtudiantAvecCompteCreate, EtudiantCreate, EtudiantRead, EtudiantUpdate,
    LienCompte, PersonneCreate, PersonneRead, PersonneUpdate,
)
from app.services import audit_service
from app.services.errors import ConflictError, NotFoundError
from app.services import personnes_service as service


NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"


def _xlsx_column_index(reference: str) -> int:
    letters = re.match(r"[A-Z]+", reference).group(0)
    index = 0
    for letter in letters:
        index = index * 26 + ord(letter) - ord("A") + 1
    return index - 1


def _xlsx_rows(content: bytes) -> list[list[str | None]]:
    """Lit la première feuille d'un classeur XLSX sans dépendance externe."""
    with zipfile.ZipFile(BytesIO(content)) as archive:
        shared: list[str] = []
        if "xl/sharedStrings.xml" in archive.namelist():
            root = ElementTree.fromstring(archive.read("xl/sharedStrings.xml"))
            for item in root.findall(f"{NS}si"):
                shared.append("".join(node.text or "" for node in item.iter(f"{NS}t")))

        sheet_names = [name for name in archive.namelist() if re.fullmatch(r"xl/worksheets/sheet\d+\.xml", name)]
        if not sheet_names:
            raise HTTPException(status_code=422, detail="Le classeur ne contient aucune feuille")
        root = ElementTree.fromstring(archive.read(sorted(sheet_names)[0]))

    rows: list[list[str | None]] = []
    for row_node in root.iter(f"{NS}row"):
        values: list[str | None] = []
        for cell in row_node.findall(f"{NS}c"):
            reference = cell.attrib.get("r", "")
            column = _xlsx_column_index(reference) if reference else len(values)
            while len(values) <= column:
                values.append(None)
            value_node = cell.find(f"{NS}v")
            if value_node is None:
                continue
            value = value_node.text or ""
            if cell.attrib.get("t") == "s":
                value = shared[int(value)] if int(value) < len(shared) else ""
            elif cell.attrib.get("t") in ("inlineStr",):
                inline = cell.find(f"{NS}is")
                value = "".join(node.text or "" for node in inline.iter(f"{NS}t")) if inline is not None else ""
            values[column] = str(value).strip()
        rows.append(values)
    return rows

STAFF_ROLES = (Role.ADMINISTRATEUR, Role.SCOLARITE)


def build_personne_router(
    prefix: str,
    model,
    label: str,
    tag: str,
    owner_role: Role,
    create_schema=PersonneCreate,
    update_schema=PersonneUpdate,
    read_schema=PersonneRead,
) -> APIRouter:
    router = APIRouter(prefix=prefix, tags=[tag])
    staff = Depends(require_roles(*STAFF_ROLES))
    authenticated = Depends(get_current_user)
    staff_values = {role.value for role in STAFF_ROLES}

    @router.post("", response_model=read_schema, status_code=status.HTTP_201_CREATED)
    def create(payload: create_schema, db: Session = Depends(get_db), user: User = staff):
        fiche = service.create_personne(db, model, payload.model_dump(), label)
        audit_service.enregistrer(db, user, "creation", model.__tablename__, fiche.id,
                                  {"matricule": fiche.matricule})
        db.commit()
        return fiche

    @router.get("", response_model=list[read_schema])
    def list_all(db: Session = Depends(get_db), _user: User = staff):
        return service.list_personnes(db, model)

    @router.get("/{item_id}", response_model=read_schema)
    def get_one(item_id: int, db: Session = Depends(get_db), user: User = authenticated):
        fiche = service.get_personne(db, model, item_id, label)
        if user.role in staff_values:
            return fiche
        # Un étudiant, un enseignant ou un membre du personnel ne lit que sa fiche (RG-11)
        if user.role == owner_role.value and fiche.utilisateur_id == user.id:
            return fiche
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Accès refusé pour ce dossier")

    @router.put("/{item_id}", response_model=read_schema)
    def update(item_id: int, payload: update_schema, db: Session = Depends(get_db), user: User = staff):
        fiche = service.update_personne(db, model, item_id, payload.model_dump(exclude_unset=True), label)
        audit_service.enregistrer(db, user, "modification_dossier", model.__tablename__, item_id)
        db.commit()
        return fiche

    @router.put("/{item_id}/compte", response_model=read_schema)
    def link_account(item_id: int, payload: LienCompte, db: Session = Depends(get_db), user: User = staff):
        fiche = service.lier_compte(db, model, item_id, payload.utilisateur_id, label, owner_role.value)
        audit_service.enregistrer(db, user, "liaison_compte", model.__tablename__, item_id,
                                  {"utilisateur_id": payload.utilisateur_id})
        db.commit()
        return fiche

    @router.delete("/{item_id}", response_model=read_schema)
    def deactivate(item_id: int, db: Session = Depends(get_db), user: User = staff):
        fiche = service.desactiver_personne(db, model, item_id, label)
        audit_service.enregistrer(db, user, "desactivation", model.__tablename__, item_id)
        db.commit()
        return fiche

    return router


etudiants_router = build_personne_router(
    "/api/etudiants", Etudiant, "étudiant", "étudiants", Role.ETUDIANT,
    create_schema=EtudiantCreate, update_schema=EtudiantUpdate, read_schema=EtudiantRead,
)
enseignants_router = build_personne_router(
    "/api/enseignants", Enseignant, "enseignant", "enseignants", Role.ENSEIGNANT,
)
personnel_router = build_personne_router(
    "/api/personnel", PersonnelAdministratif, "membre du personnel", "personnel", Role.ADMINISTRATIF,
)


@etudiants_router.post("/import", status_code=status.HTTP_201_CREATED)
def import_etudiants(
    fichier: UploadFile = File(...),
    db: Session = Depends(get_db),
    _user: User = Depends(require_roles(Role.ADMINISTRATEUR, Role.SCOLARITE)),
) -> dict:
    if not (fichier.filename or "").lower().endswith(".xlsx"):
        raise HTTPException(status_code=422, detail="Le fichier doit être au format Excel .xlsx")

    try:
        rows = _xlsx_rows(fichier.file.read())
    except zipfile.BadZipFile as exc:
        raise HTTPException(status_code=422, detail="Fichier Excel illisible") from exc
    except ElementTree.ParseError as exc:
        raise HTTPException(status_code=422, detail="Contenu Excel XML illisible") from exc
    if not rows:
        raise HTTPException(status_code=422, detail="Le fichier Excel est vide")

    headers = [(value or "").strip().lower() for value in rows[0]]
    required = {"matricule", "nom", "prenom"}
    missing = required.difference(headers)
    if missing:
        raise HTTPException(status_code=422, detail=f"Colonnes requises manquantes : {', '.join(sorted(missing))}")

    positions = {name: headers.index(name) for name in required | ({"email", "promotion"} & set(headers))}
    created = 0
    ignored = 0
    try:
        for row_number, row in enumerate(rows[1:], start=2):
            if not row or all(value is None or str(value).strip() == "" for value in row):
                continue
            values = {name: (str(row[index]).strip() if index < len(row) and row[index] is not None else None)
                      for name, index in positions.items()}
            if not values.get("matricule") or not values.get("nom") or not values.get("prenom"):
                raise HTTPException(status_code=422,
                                    detail=f"Ligne {row_number} : matricule, nom et prénom sont requis")
            existing = db.scalar(select(Etudiant).where(Etudiant.matricule == values["matricule"]))
            if existing is not None:
                ignored += 1
                continue
            db.add(Etudiant(
                matricule=values["matricule"],
                nom=values["nom"],
                prenom=values["prenom"],
                email=values.get("email"),
                promotion=values.get("promotion"),
            ))
            created += 1
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="Un matricule en doublon empêche l'import") from exc

    audit_service.enregistrer(db, _user, "import_etudiants", "etudiant", 0,
                              {"crees": created, "ignores": ignored})
    db.commit()
    return {"created": created, "ignored": ignored}


@etudiants_router.post("/avec-compte", response_model=EtudiantRead, status_code=status.HTTP_201_CREATED)
def create_etudiant_avec_compte(
    payload: EtudiantAvecCompteCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(*STAFF_ROLES)),
) -> Etudiant:
    if db.scalar(select(User).where(User.username == payload.username)):
        raise ConflictError("Cet identifiant existe déjà")
    if payload.specialite_id is not None and db.get(Specialite, payload.specialite_id) is None:
        raise NotFoundError("Spécialité introuvable")

    fiche_data = payload.model_dump(exclude={"username", "password"})
    fiche = Etudiant(**fiche_data)
    compte = User(
        username=payload.username,
        password_hash=hash_password(payload.password),
        role=Role.ETUDIANT.value,
        actif=True,
    )
    db.add(fiche)
    try:
        db.flush()
        db.add(compte)
        db.flush()
        fiche.utilisateur_id = compte.id
        audit_service.enregistrer(
            db, user, "creation_dossier_et_compte", "etudiant", fiche.id,
            {"matricule": fiche.matricule, "username": compte.username},
        )
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise ConflictError("Le matricule ou l'identifiant existe déjà") from exc

    db.refresh(fiche)
    return fiche


@etudiants_router.post("/{item_id}/compte", response_model=EtudiantRead, status_code=status.HTTP_201_CREATED)
def create_compte_etudiant(
    item_id: int,
    payload: CompteEtudiantCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(*STAFF_ROLES)),
) -> Etudiant:
    fiche = db.get(Etudiant, item_id)
    if fiche is None:
        raise NotFoundError("Étudiant introuvable")
    if not fiche.actif:
        raise ConflictError("Impossible de créer un accès pour un dossier étudiant inactif")
    if fiche.utilisateur_id is not None:
        raise ConflictError("Un compte est déjà lié à ce dossier étudiant")
    if db.scalar(select(User).where(User.username == payload.username)):
        raise ConflictError("Cet identifiant existe déjà")

    compte = User(
        username=payload.username,
        password_hash=hash_password(payload.password),
        role=Role.ETUDIANT.value,
        actif=True,
    )
    db.add(compte)
    try:
        db.flush()
        fiche.utilisateur_id = compte.id
        audit_service.enregistrer(
            db, user, "creation_compte_etudiant", "etudiant", fiche.id,
            {"matricule": fiche.matricule, "username": compte.username},
        )
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise ConflictError("Cet identifiant existe déjà ou le dossier est déjà lié à un compte") from exc

    db.refresh(fiche)
    return fiche