import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import PublicLayout from './components/PublicLayout'
import Connexion from './pages/Connexion'
import MotDePasseOublie from './pages/MotDePasseOublie'
import {
  Accueil,
  Presentation,
  PremierCycle,
  DeuxiemeCycle,
  CursusITT,
  CursusIPT,
} from './pages/public/PagesPubliques'

// ----- Étudiant -----
import EtuTableauDeBord from './pages/etudiant/TableauDeBord'
import EtuProfil from './pages/etudiant/Profil'
import EtuParcours from './pages/etudiant/Parcours'
import EtuMesInscriptions from './pages/etudiant/MesInscriptions'
import EtuMesUE from './pages/etudiant/MesUE'
import EtuMesMatieres from './pages/etudiant/MesMatieres'
import EtuConsultationNotes from './pages/etudiant/ConsultationNotes'
import EtuResultatsSemestriels from './pages/etudiant/ResultatsSemestriels'
import EtuMoyennesDecisions from './pages/etudiant/MoyennesDecisions'
import EtuEmploiDuTemps from './pages/etudiant/EmploiDuTemps'
import EtuMesDocuments from './pages/etudiant/MesDocuments'
import EtuReleveNotes from './pages/etudiant/ReleveNotes'
import EtuAttestation from './pages/etudiant/Attestation'

// ----- Enseignant -----
import EnsTableauDeBord from './pages/enseignant/TableauDeBord'
import EnsMesUE from './pages/enseignant/MesUE'
import EnsDetailUE from './pages/enseignant/DetailUE'
import EnsMesClasses from './pages/enseignant/MesClasses'
import EnsListeEtudiants from './pages/enseignant/ListeEtudiants'
import EnsSaisieNotes from './pages/enseignant/SaisieNotes'
import EnsRecapitulatifNotes from './pages/enseignant/RecapitulatifNotes'
import EnsCalculMoyennes from './pages/enseignant/CalculMoyennes'
import EnsHistoriqueEvaluations from './pages/enseignant/HistoriqueEvaluations'
import EnsEmploiDuTemps from './pages/enseignant/EmploiDuTemps'
import EnsProfil from './pages/enseignant/Profil'

// ----- Scolarité -----
import ScoTableauDeBord from './pages/scolarite/TableauDeBord'
import ScoInscriptions from './pages/scolarite/Inscriptions'
import ScoReinscriptions from './pages/scolarite/Reinscriptions'
import ScoDossiers from './pages/scolarite/Dossiers'
import ScoDetailDossier from './pages/scolarite/DetailDossier'
import ScoValidationDossier from './pages/scolarite/ValidationDossier'
import ScoPublicationResultats from './pages/scolarite/PublicationResultats'
import ScoResultatsNiveau from './pages/scolarite/ResultatsNiveau'
import ScoDeliberations from './pages/scolarite/Deliberations'
import ScoRelevesNotes from './pages/scolarite/RelevesNotes'
import ScoAttestationsReussite from './pages/scolarite/AttestationsReussite'
import ScoCertificats from './pages/scolarite/Certificats'

// ----- Administrateur -----
import AdmTableauDeBord from './pages/administrateur/TableauDeBord'
import AdmEtudiants from './pages/administrateur/Etudiants'
import AdmCreationEtudiant from './pages/administrateur/CreationEtudiant'
import AdmInscriptionEtudiant from './pages/administrateur/InscriptionEtudiant'
import AdmProfilEtudiant from './pages/administrateur/ProfilEtudiant'
import AdmModifierEtudiant from './pages/administrateur/ModifierEtudiant'
import AdmEnseignants from './pages/administrateur/Enseignants'
import AdmCreerEnseignant from './pages/administrateur/CreerEnseignant'
import AdmProfilEnseignant from './pages/administrateur/ProfilEnseignant'
import AdmPersonnel from './pages/administrateur/Personnel'
import AdmParametres from './pages/administrateur/Parametres'
import AdmStructure from './pages/administrateur/Structure'
import AdmAnnees from './pages/administrateur/Annees'
import AdmCycles from './pages/administrateur/Cycles'
import AdmCursus from './pages/administrateur/Cursus'
import AdmNiveaux from './pages/administrateur/Niveaux'
import AdmFilieres from './pages/administrateur/Filieres'
import AdmUE from './pages/administrateur/UE'
import AdmMatieres from './pages/administrateur/Matieres'
import AdmAffectationEnseignants from './pages/administrateur/AffectationEnseignants'
import AdmEmploisDuTemps from './pages/administrateur/EmploisDuTemps'
import AdmStatistiques from './pages/administrateur/Statistiques'
import AdmRapports from './pages/administrateur/Rapports'

// Espace étudiant : chaque route est rattachée à sa coque (sidebar + topbar) et à son rôle.
const routesEtudiant = [
  { path: 'tableau-de-bord', Page: EtuTableauDeBord },
  { path: 'profil', Page: EtuProfil },
  { path: 'parcours', Page: EtuParcours },
  { path: 'mes-inscriptions', Page: EtuMesInscriptions },
  { path: 'mes-ue', Page: EtuMesUE },
  { path: 'mes-ue/matieres', Page: EtuMesMatieres },
  { path: 'notes', Page: EtuConsultationNotes },
  { path: 'resultats-semestriels', Page: EtuResultatsSemestriels },
  { path: 'resultats-semestriels/moyennes', Page: EtuMoyennesDecisions },
  { path: 'emploi-du-temps', Page: EtuEmploiDuTemps },
  { path: 'documents', Page: EtuMesDocuments },
  { path: 'documents/releve', Page: EtuReleveNotes },
  { path: 'documents/attestation', Page: EtuAttestation },
]

const routesEnseignant = [
  { path: 'tableau-de-bord', Page: EnsTableauDeBord },
  { path: 'mes-ue', Page: EnsMesUE },
  { path: 'mes-ue/:code', Page: EnsDetailUE },
  { path: 'mes-classes', Page: EnsMesClasses },
  { path: 'mes-classes/:code', Page: EnsListeEtudiants },
  { path: 'saisie-notes', Page: EnsSaisieNotes },
  { path: 'saisie-notes/recapitulatif', Page: EnsRecapitulatifNotes },
  { path: 'calcul-moyennes', Page: EnsCalculMoyennes },
  { path: 'historique-evaluations', Page: EnsHistoriqueEvaluations },
  { path: 'emploi-du-temps', Page: EnsEmploiDuTemps },
  { path: 'profil', Page: EnsProfil },
]

const routesScolarite = [
  { path: 'tableau-de-bord', Page: ScoTableauDeBord },
  { path: 'inscriptions', Page: ScoInscriptions },
  { path: 'reinscriptions', Page: ScoReinscriptions },
  { path: 'dossiers', Page: ScoDossiers },
  { path: 'dossiers/:matricule', Page: ScoDetailDossier },
  { path: 'validation-dossiers', Page: ScoValidationDossier },
  { path: 'validation-dossiers/:matricule', Page: ScoValidationDossier },
  { path: 'publication-resultats', Page: ScoPublicationResultats },
  { path: 'publication-resultats/niveau', Page: ScoResultatsNiveau },
  { path: 'deliberations', Page: ScoDeliberations },
  { path: 'releves-attestations', Page: ScoRelevesNotes },
  { path: 'releves-attestations/attestations', Page: ScoAttestationsReussite },
  { path: 'certificats', Page: ScoCertificats },
]

const routesAdministrateur = [
  { path: 'tableau-de-bord', Page: AdmTableauDeBord },
  { path: 'etudiants', Page: AdmEtudiants },
  { path: 'etudiants/nouveau', Page: AdmCreationEtudiant },
  { path: 'etudiants/inscription', Page: AdmInscriptionEtudiant },
  { path: 'etudiants/:matricule', Page: AdmProfilEtudiant },
  { path: 'etudiants/:matricule/modifier', Page: AdmModifierEtudiant },
  { path: 'enseignants', Page: AdmEnseignants },
  { path: 'enseignants/nouveau', Page: AdmCreerEnseignant },
  { path: 'enseignants/:matricule', Page: AdmProfilEnseignant },
  { path: 'personnel', Page: AdmPersonnel },
  { path: 'structure', Page: AdmStructure },
  { path: 'structure/annees', Page: AdmAnnees },
  { path: 'structure/cycles', Page: AdmCycles },
  { path: 'structure/cursus', Page: AdmCursus },
  { path: 'structure/niveaux', Page: AdmNiveaux },
  { path: 'structure/filieres', Page: AdmFilieres },
  { path: 'ue', Page: AdmUE },
  { path: 'ue/matieres', Page: AdmMatieres },
  { path: 'ue/affectations', Page: AdmAffectationEnseignants },
  { path: 'emplois-du-temps', Page: AdmEmploisDuTemps },
  { path: 'statistiques', Page: AdmStatistiques },
  { path: 'rapports', Page: AdmRapports },
  { path: 'parametres', Page: AdmParametres },
]

const espaces = {
  etudiant: { routes: routesEtudiant, accueil: 'tableau-de-bord' },
  enseignant: { routes: routesEnseignant, accueil: 'tableau-de-bord' },
  scolarite: { routes: routesScolarite, accueil: 'tableau-de-bord' },
  administrateur: { routes: routesAdministrateur, accueil: 'tableau-de-bord' },
}

export default function App() {
  return (
    <Routes>
      {/* Site public */}
      <Route path="/" element={<PublicLayout />}>
        <Route index element={<Accueil />} />
        <Route path="presentation" element={<Presentation />} />
        <Route path="premier-cycle" element={<PremierCycle />} />
        <Route path="deuxieme-cycle" element={<DeuxiemeCycle />} />
        <Route path="cursus/itt" element={<CursusITT />} />
        <Route path="cursus/ipt" element={<CursusIPT />} />
      </Route>
      <Route path="/connexion" element={<Connexion />} />
      <Route path="/mot-de-passe-oublie" element={<MotDePasseOublie />} />

      {/* Espaces connectés */}
      {Object.entries(espaces).map(([role, { routes, accueil }]) => (
        <Route key={role} path={`/${role}`} element={<Layout role={role} />}>
          <Route index element={<Navigate to={accueil} replace />} />
          {routes.map(({ path, Page }) => (
            <Route key={path} path={path} element={<Page />} />
          ))}
        </Route>
      ))}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
