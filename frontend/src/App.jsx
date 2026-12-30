import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ToastProvider } from './contexts/ToastContext'
import AppLayout from './components/layout/AppLayout'
import ProtectedRoute from './routes/ProtectedRoute'
import LoginPage from './features/authentication/LoginPage'
import DashboardPage from './features/dashboard/DashboardPage'
import NotificationsPage from './features/notifications/NotificationsPage'
import JournalPage from './features/audit/JournalPage'
import RapportsPage from './features/administrateur/RapportsPage'
import UtilisateursPage from './features/utilisateurs/UtilisateursPage'
import ReferentielPage from './features/referentiel/ReferentielPage'
import UeMatierePage from './features/referentiel/UeMatierePage'
import EtudiantsPage from './features/etudiants/EtudiantsPage'
import MonDossierPage from './features/etudiants/MonDossierPage'
import PersonnesPage from './features/personnes/PersonnesPage'
import MonEspacePage from './features/enseignants/MonEspacePage'
import InscriptionsPage from './features/inscriptions/InscriptionsPage'
import GestionNotesPage from './features/notes/GestionNotesPage'
import SaisieNotesPage from './features/notes/SaisieNotesPage'
import ConsultationNotesPage from './features/notes/ConsultationNotesPage'
import EmploiDuTempsPage from './features/emploi-du-temps/EmploiDuTempsPage'
import DocumentsPage from './features/documents/DocumentsPage'
import Placeholder from './pages/Placeholder'

const pages = {
  administrateur: {
    statistiques: <DashboardPage />,
    'rapports-exports': <RapportsPage />,
    journal: <JournalPage />,
    'comptes-roles': <UtilisateursPage />,
    'creation-etudiant': <EtudiantsPage mode="creation" />,
    cycles: <ReferentielPage tabInitial="cycles" />,
    cursus: <ReferentielPage tabInitial="cursus" />,
    niveaux: <ReferentielPage tabInitial="niveaux" />,
    'filieres-specialites': <ReferentielPage tabInitial="filieres" />,
    ue: <UeMatierePage tabInitial="ues" />,
    matieres: <UeMatierePage tabInitial="matieres" />,
    enseignants: <PersonnesPage type="enseignants" />,
    personnel: <PersonnesPage type="personnel" />,
    'emplois-du-temps': <EmploiDuTempsPage />,
    notifications: <NotificationsPage />,
  },
  scolarite: {
    'tableau-de-bord': <DashboardPage />,
    dossiers: <EtudiantsPage mode="dossiers" />,
    inscriptions: <InscriptionsPage mode="inscriptions" />,
    reinscriptions: <InscriptionsPage mode="reinscriptions" />,
    deliberations: <GestionNotesPage mode="deliberations" />,
    'publication-resultats': <GestionNotesPage mode="publication-resultats" />,
    'releves-notes': <DocumentsPage defaultType="releve_notes" />,
    certificats: <DocumentsPage defaultType="certificat_scolarite" />,
    attestations: <Placeholder titre="Attestations de réussite" reason="Le Backend SIGIS émet actuellement les certificats de scolarité et les relevés de notes. L'attestation de réussite nécessite une règle de délibération et un modèle de document dédiés." />,
    'emplois-du-temps': <EmploiDuTempsPage />,
    journal: <JournalPage />,
    notifications: <NotificationsPage />,
  },
  enseignant: {
    'tableau-de-bord': <DashboardPage />,
    'mes-ue': <MonEspacePage vue="ues" />,
    'mes-classes': <MonEspacePage vue="classes" />,
    'saisie-notes': <SaisieNotesPage />,
    'calcul-moyennes': <MonEspacePage vue="moyennes" />,
    'historique-evaluations': <MonEspacePage vue="historique" />,
    'emploi-du-temps': <EmploiDuTempsPage />,
    profil: <MonEspacePage vue="profil" />,
    notifications: <NotificationsPage />,
  },
  etudiant: {
    'tableau-de-bord': <DashboardPage />,
    profil: <MonDossierPage vue="profil" />,
    'mes-inscriptions': <MonDossierPage vue="inscriptions" />,
    parcours: <MonDossierPage vue="parcours" />,
    notes: <ConsultationNotesPage vue="notes" />,
    'moyennes-decisions': <ConsultationNotesPage vue="moyennes" />,
    'resultats-semestriels': <ConsultationNotesPage vue="resultats" />,
    'mes-ue': <ConsultationNotesPage vue="mes-ue" />,
    'mes-matieres': <ConsultationNotesPage vue="mes-ue" />,
    documents: <DocumentsPage />,
    'emploi-du-temps': <EmploiDuTempsPage />,
    notifications: <NotificationsPage />,
  },
  administratif: {
    'tableau-de-bord': <DashboardPage />,
    dossiers: <EtudiantsPage mode="dossiers" />,
    inscriptions: <InscriptionsPage mode="inscriptions" />,
    certificats: <DocumentsPage defaultType="certificat_scolarite" />,
    'emplois-du-temps': <EmploiDuTempsPage />,
    notifications: <NotificationsPage />,
  },
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/connexion" replace />} />
          <Route path="/connexion" element={<LoginPage />} />
          <Route path="/connexion/gestion" element={<LoginPage />} />
          <Route path="/connexion/etudiant" element={<LoginPage />} />
          {Object.entries(pages).map(([role, rolePages]) => (
            <Route key={role} element={<ProtectedRoute role={role} />}>
              <Route path={`/${role}`} element={<AppLayout role={role} />}>
                <Route index element={<Navigate to={`/${role}/${Object.keys(rolePages)[0]}`} replace />} />
                {Object.entries(rolePages).map(([path, element]) => (
                  <Route key={path} path={path} element={element} />
                ))}
                <Route path="*" element={<Navigate to={`/${role}/${Object.keys(rolePages)[0]}`} replace />} />
              </Route>
            </Route>
          ))}
          <Route path="*" element={<Navigate to="/connexion" replace />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  )
}
