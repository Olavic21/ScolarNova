from app.models.academique import Affectation, AnneeAcademique, Inscription, Matiere, UniteEnseignement  # noqa: F401
from app.models.audit import JournalOperation  # noqa: F401
from app.models.documents import DocumentEmis  # noqa: F401
from app.models.edt import Creneau  # noqa: F401
from app.models.notes import Note, NoteHistorique  # noqa: F401
from app.models.notification import Notification  # noqa: F401
from app.models.personnel import PersonnelAdministratif  # noqa: F401
from app.models.personnes import Enseignant, Etudiant  # noqa: F401
from app.models.referentiel import Cursus, Cycle, Filiere, Niveau, Specialite  # noqa: F401
from app.models.resultat import Resultat  # noqa: F401
from app.models.institution import (Actualite, DocumentInstitutionnel, Institution, Salle, Semestre, SourceInstitutionnelle)  # noqa: F401
from app.models.user import Role, User  # noqa: F401  (enregistre les modèles dans Base.metadata)