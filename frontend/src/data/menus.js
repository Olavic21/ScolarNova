// Barres latérales de chaque espace (libellés et chemins conformes aux maquettes).
// Les sous-écrans (détails, création, wizard…) ne figurent pas ici : leurs routes
// sont déclarées dans App.jsx et le menu parent reste actif grâce au préfixe d'URL.
export const roles = {
  administrateur: {
    label: 'Administrateur',
    sigle: 'AD',
    sousTitre: 'Super Administrateur',
    recherche: 'Rechercher un étudiant, matricule...',
  },
  scolarite: {
    label: 'Scolarité',
    sigle: 'SC',
    sousTitre: 'Agent de scolarité',
    recherche: 'Rechercher un dossier, matricule, nom...',
  },
  enseignant: {
    label: 'Enseignant',
    sigle: 'EN',
    sousTitre: 'Enseignant',
    recherche: 'Rechercher une UE, une classe, un étudiant...',
  },
  etudiant: {
    label: 'Étudiant',
    sigle: 'JM',
    sousTitre: 'ITT1 · Informatique et réseaux',
    recherche: 'Rechercher une UE, une matière, un document...',
  },
}

export const menus = {
  administrateur: [
    { label: 'Tableau de bord', path: 'tableau-de-bord' },
    { label: 'Gestion des étudiants', path: 'etudiants' },
    { label: 'Gestion des enseignants', path: 'enseignants' },
    { label: 'Personnel', path: 'personnel' },
    { label: 'Structure pédagogique', path: 'structure' },
    { label: 'Gestion des UE', path: 'ue' },
    { label: 'Emplois du temps', path: 'emplois-du-temps' },
    { label: 'Statistiques', path: 'statistiques' },
    { label: 'Rapports', path: 'rapports' },
    { label: 'Paramètres', path: 'parametres' },
  ],
  scolarite: [
    { label: 'Tableau de bord', path: 'tableau-de-bord' },
    { label: 'Inscriptions', path: 'inscriptions' },
    { label: 'Réinscriptions', path: 'reinscriptions' },
    { label: 'Dossiers administratifs', path: 'dossiers' },
    { label: 'Validation des dossiers', path: 'validation-dossiers' },
    { label: 'Publication des résultats', path: 'publication-resultats' },
    { label: 'Délibérations', path: 'deliberations' },
    { label: 'Relevés et attestations', path: 'releves-attestations' },
    { label: 'Certificats', path: 'certificats' },
  ],
  enseignant: [
    { label: 'Tableau de bord', path: 'tableau-de-bord' },
    { label: "Mes unités d'enseignement", path: 'mes-ue' },
    { label: 'Mes classes', path: 'mes-classes' },
    { label: 'Saisie des notes', path: 'saisie-notes' },
    { label: 'Calcul des moyennes', path: 'calcul-moyennes' },
    { label: 'Historique des évaluations', path: 'historique-evaluations' },
    { label: 'Emploi du temps', path: 'emploi-du-temps' },
    { label: 'Mon profil', path: 'profil' },
  ],
  etudiant: [
    { label: 'Tableau de bord', path: 'tableau-de-bord' },
    { label: 'Profil personnel', path: 'profil' },
    { label: 'Parcours académique', path: 'parcours' },
    { label: 'Mes inscriptions', path: 'mes-inscriptions' },
    { label: "Mes unités d'enseignement", path: 'mes-ue' },
    { label: 'Consultation des notes', path: 'notes' },
    { label: 'Résultats semestriels', path: 'resultats-semestriels' },
    { label: 'Emploi du temps', path: 'emploi-du-temps' },
    { label: 'Mes documents', path: 'documents' },
  ],
}
