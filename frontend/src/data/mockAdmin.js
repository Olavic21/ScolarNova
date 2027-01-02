// Données simulées de l'espace administrateur (fictives, en attendant l'API du back-end)

// Teintes des badges de statut utilisées dans les écrans d'administration.
// Retourne undefined pour les libellés inconnus : Badge déduit alors la couleur du texte.
const teintesStatut = {
  Inscrit: 'vert',
  Actif: 'vert',
  Active: 'vert',
  'En attente': 'orange',
  'Pièce manquante': 'rouge',
  Congé: 'orange',
  Validé: 'vert',
  'À fournir': 'orange',
  Fourni: 'vert',
  Admis: 'vert',
  'En cours': 'orange',
  OK: 'vert',
  '1 manquant': 'orange',
  'À compléter': 'orange',
}

export const teinteStatut = (statut) => teintesStatut[statut]

// ----- Tableau de bord -----
export const indicateursAdmin = {
  etudiantsInscrits: { valeur: '2 847', detail: '+5,2 %' },
  enseignants: { valeur: '124', detail: '+1,6 %' },
  dossiersEnAttente: { valeur: '198', detail: "+12 aujourd'hui" },
  tauxReussite: { valeur: '92 %', detail: '+0,8 pt' },
}

export const dossiersATraiter = [
  { matricule: 'SCN2026014', nom: 'MBOOU Jean Pierre', niveau: 'ITT1', soumisLe: '02/12/2026', statut: 'En attente' },
  { matricule: 'SCN2026015', nom: 'NGONO Marie Claire', niveau: 'ITT1', soumisLe: '01/12/2026', statut: 'Pièce manquante' },
  { matricule: 'SCN2026016', nom: 'TCHOUAMO Yannick', niveau: 'IPT1', soumisLe: '30/11/2026', statut: 'En attente' },
  { matricule: 'SCN2026017', nom: 'FOTSO Diane', niveau: 'ITT2', soumisLe: '29/11/2026', statut: 'En attente' },
  { matricule: 'SCN2026018', nom: 'ETOUNDI Samuel', niveau: 'IPT2', soumisLe: '28/11/2026', statut: 'Pièce manquante' },
]

export const calendrierPublication = [
  { niveau: 'ITT1', deliberation: '12/12/2026', publication: '18/12/2026' },
  { niveau: 'ITT2', deliberation: '14/12/2026', publication: '20/12/2026' },
  { niveau: 'ITT3', deliberation: '15/12/2026', publication: '22/12/2026' },
  { niveau: 'IPT1', deliberation: '16/12/2026', publication: '23/12/2026' },
  { niveau: 'IPT2', deliberation: '17/12/2026', publication: '24/12/2026' },
]

export const accesRapides = [
  { label: 'Gestion des étudiants', chemin: '/administrateur/etudiants' },
  { label: 'Gestion des enseignants', chemin: '/administrateur/enseignants' },
  { label: 'Personnel', chemin: '/administrateur/personnel' },
  { label: 'Statistiques', chemin: '/administrateur/statistiques' },
  { label: 'Rapports', chemin: '/administrateur/rapports' },
  { label: 'Paramètres', chemin: '/administrateur/parametres' },
]

// ----- Étudiants -----
export const statsEtudiants = [
  { titre: 'Étudiants inscrits', valeur: '2 847', detail: '+5,2 %' },
  { titre: 'Inscriptions validées', valeur: '2 611', detail: '91,7 %' },
  { titre: 'Dossiers en attente', valeur: '198', detail: 'à traiter', couleurDetail: 'text-amber-700' },
  { titre: 'Taux de réussite', valeur: '92 %', detail: '+0,8 pt' },
]

export const etudiants = [
  { matricule: 'SCN2025001', nom: 'MBOOU Jean Pierre', cursus: 'ITT', niveau: 'ITT1', filiere: 'Informatique et réseaux', statut: 'Inscrit' },
  { matricule: 'SCN2025002', nom: 'NGONO Marie Claire', cursus: 'ITT', niveau: 'ITT1', filiere: 'Informatique et réseaux', statut: 'Inscrit' },
  { matricule: 'SCN2025003', nom: 'TCHOUAMO Yannick', cursus: 'IPT', niveau: 'IPT1', filiere: 'Télécommunications', statut: 'En attente' },
  { matricule: 'SCN2025004', nom: 'FOTSO Diane', cursus: 'ITT', niveau: 'ITT2', filiere: 'Informatique et réseaux', statut: 'Inscrit' },
  { matricule: 'SCN2025005', nom: 'ETOUNDI Samuel', cursus: 'IPT', niveau: 'IPT2', filiere: 'Télécommunications', statut: 'Inscrit' },
  { matricule: 'SCN2025006', nom: 'ABOMO Christelle', cursus: 'ITT', niveau: 'ITT3', filiere: 'Informatique et réseaux', statut: 'En attente' },
  { matricule: 'SCN2025007', nom: 'NKODO Patrick', cursus: 'IPT', niveau: 'IPT1', filiere: 'Télécommunications', statut: 'Pièce manquante' },
  { matricule: 'SCN2025008', nom: 'ESSOMBA Léa', cursus: 'ITT', niveau: 'ITT2', filiere: 'Informatique et réseaux', statut: 'Inscrit' },
]

export const optionsSexe = [
  { valeur: '', label: 'Sélectionner' },
  'Masculin',
  'Féminin',
]
export const optionsCursus = ['ITT', 'IPT']
export const optionsNiveaux = ['ITT1', 'ITT2', 'ITT3', 'IPT1', 'IPT2', 'IPT3']
export const optionsFilieres = ['Informatique et réseaux', 'Télécommunications']
export const optionsStatutEtudiant = ['Inscrit', 'En attente', 'Pièce manquante', 'Suspendu']

// Création d'un étudiant
export const matriculeGenere = 'SCN2026014'

export const nouvelEtudiantInitial = {
  nom: '',
  prenom: '',
  dateNaissance: '',
  sexe: '',
  telephone: '',
  email: '',
  cursus: 'ITT',
  niveau: 'ITT1',
  filiere: 'Informatique et réseaux',
}

// Inscription en 4 étapes
export const etapesInscription = [
  { court: 'Informations personnelles', titre: 'Informations personnelles' },
  { court: 'Informations académiques', titre: 'Informations académiques' },
  { court: 'Documents administratifs', titre: 'Documents administratifs' },
  { court: 'Récapitulatif', titre: 'Récapitulatif et validation' },
]

export const identiteInscription = {
  nom: 'MBOOU',
  prenom: 'Jean Pierre',
  dateNaissance: '12/03/2003',
  lieuNaissance: 'Douala',
  sexe: 'Masculin',
  nationalite: 'Camerounaise',
  telephone: '677 123 456',
  email: 'jp.mbouo@scolarnova.com',
  adresse: 'Quartier Bastos, Yaoundé',
}

export const optionsCycle = ['Premier cycle — Licence', 'Second cycle — Master']
export const optionsModeAdmission = ['Concours', 'Sur titre', 'Transfert']

export const academiqueInscription = {
  cycle: 'Premier cycle — Licence',
  cursus: 'ITT',
  niveau: 'ITT1',
  annee: '2025 – 2026',
  filiere: 'Informatique et réseaux',
  admission: 'Concours',
  rang: '14',
}

export const piecesInscription = [
  { document: 'Acte de naissance', format: 'PDF', recuLe: '12/09/2025', statut: 'Validé' },
  { document: 'Diplôme du baccalauréat', format: 'PDF', recuLe: '12/09/2025', statut: 'Validé' },
  { document: "Photo d'identité", format: 'JPG', recuLe: '12/09/2025', statut: 'Validé' },
  { document: 'Certificat de nationalité', format: '—', recuLe: '—', statut: 'À fournir' },
]

// Fiche étudiant (profil, modification)
export const ficheEtudiant = {
  matriculeDefaut: 'SCN2025001',
  nom: 'MBOOU',
  prenom: 'Jean Pierre',
  nomComplet: 'MBOOU Jean Pierre',
  dateNaissance: '12/03/2003',
  sexe: 'Masculin',
  telephone: '677 123 456',
  email: 'jp.mbouo@scolarnova.com',
  adresse: 'Quartier Bastos, Yaoundé',
  cursus: 'ITT',
  niveau: 'ITT1',
  filiere: 'Informatique et réseaux',
  annee: '2025 – 2026',
  statut: 'Inscrit',
  dossierValideLe: '12/09/2025',
  moyenneS1: '13,40',
  evolutionMoyenne: '+0,6 vs S1 2024',
  creditsValides: 24,
  creditsTotal: 30,
  pourcentageParcours: 80,
  absencesNonJustifiees: 2,
  derniereModification: '14/11/2026',
}

export const parcoursEtudiant = [
  { annee: '2025 – 2026', cursus: 'ITT', niveau: 'ITT1', filiere: 'Informatique et réseaux', decision: 'En cours' },
  { annee: '2024 – 2025', cursus: 'ITT', niveau: 'Préparatoire', filiere: 'Tronc commun', decision: 'Admis' },
]

export const documentsFicheEtudiant = [
  { document: 'Acte de naissance', statut: 'Fourni' },
  { document: 'Certificat de nationalité', statut: 'À fournir' },
]

export const etudiantAModifier = {
  nom: 'MBOOU',
  prenom: 'Jean Pierre',
  dateNaissance: '12/03/2003',
  sexe: 'Masculin',
  telephone: '677 123 456',
  email: 'jp.mbouo@scolarnova.com',
  adresse: 'Quartier Bastos, Yaoundé',
  cursus: 'ITT',
  niveau: 'ITT1',
  filiere: 'Informatique et réseaux',
  statut: 'Inscrit',
  annee: '2025 – 2026',
}

// ----- Enseignants -----
export const statsEnseignants = [
  { titre: 'Enseignants', valeur: '124', detail: '+3 ce trimestre' },
  { titre: 'Titulaires', valeur: '79', detail: '64 %' },
  { titre: 'Vacataires', valeur: '45', detail: '36 %', couleurDetail: 'text-amber-700' },
  { titre: 'Affectés aux UE', valeur: '118', detail: '95 %' },
]

export const enseignants = [
  { matricule: 'ENS2019004', nom: 'Dr. NKOLO Eric', grade: 'Maître de conférences', specialite: 'Réseaux', ueAffectees: 4, statut: 'Actif' },
  { matricule: 'ENS2021012', nom: 'M. ESSOMBA Carine', grade: 'Assistante', specialite: 'Informatique', ueAffectees: 3, statut: 'Actif' },
  { matricule: 'ENS2018007', nom: 'Pr. ATANGANA Paul', grade: 'Professeur', specialite: 'Télécommunications', ueAffectees: 5, statut: 'Actif' },
  { matricule: 'ENS2024031', nom: 'M. BIYIHA Robert', grade: 'Vacataire', specialite: 'Automatique', ueAffectees: 2, statut: 'En attente' },
  { matricule: 'ENS2023019', nom: 'Mme MBALLA Sylvie', grade: 'Chargée de cours', specialite: 'Sécurité', ueAffectees: 3, statut: 'Actif' },
]

export const nouvelEnseignantInitial = {
  nom: '',
  prenom: '',
  grade: '',
  statut: 'Titulaire',
  email: '',
  telephone: '',
  departement: 'Réseaux',
  specialite: 'Réseaux et sécurité',
}

export const optionsGrade = [
  { valeur: '', label: 'Sélectionner' },
  'Professeur',
  'Maître de conférences',
  'Chargé de cours',
  'Assistant',
  'Vacataire',
]
export const optionsStatutEnseignant = ['Titulaire', 'Vacataire']
export const optionsDepartement = ['Réseaux', 'Informatique', 'Télécommunications', 'Automatique', 'Sécurité']
export const optionsSpecialite = ['Réseaux et sécurité', 'Informatique', 'Télécommunications', 'Automatique', 'Sécurité']

export const ficheEnseignant = {
  matriculeDefaut: 'ENS2019004',
  nom: 'Dr. NKOLO Eric',
  grade: 'Maître de conférences',
  departement: 'Réseaux',
  email: 'e.nkolo@scolarnova.com',
  telephone: '699 220 114',
  bureau: 'B 214',
  ueAffectees: 4,
  cursusCount: 2,
  classes: 9,
  niveauxClasses: 'ITT2 · ITT3',
  heuresPrevues: '192 h',
  annee: '2025 – 2026',
  evaluationsSaisies: 58,
  semestre: 'Semestre 1',
}

export const ueEnseignant = [
  { cursus: 'ITT', niveau: 'ITT2', ue: 'Réseaux informatiques', statut: 'Active' },
  { cursus: 'ITT', niveau: 'ITT3', ue: 'Sécurité des réseaux', statut: 'Active' },
  { cursus: 'IPT', niveau: 'IPT2', ue: 'Transmissions', statut: 'Active' },
]

// ----- Personnel administratif -----
export const totalPersonnels = 48

export const statsPersonnel = [
  { titre: 'Personnels', valeur: '48', detail: '+2 ce mois' },
  { titre: 'Services', valeur: '6', detail: 'Scolarité, finances...' },
  { titre: 'Actifs', valeur: '45', detail: '94 %' },
  { titre: 'Congés en cours', valeur: '3', detail: 'Ce mois', couleurDetail: 'text-amber-700' },
]

export const personnels = [
  { matricule: 'PER2020003', nom: 'Mme OWONA Sandrine', fonction: 'Chef de service', service: 'Scolarité', statut: 'Actif' },
  { matricule: 'PER2022011', nom: 'M. ABANDA Jules', fonction: 'Gestionnaire', service: 'Finances', statut: 'Actif' },
  { matricule: 'PER2023027', nom: 'Mme TSIMI Alice', fonction: "Agent d'accueil", service: 'Scolarité', statut: 'Congé' },
  { matricule: 'PER2024005', nom: 'M. FOUDA Brice', fonction: 'Informaticien', service: "Système d'information", statut: 'Actif' },
]

export const optionsServicePersonnel = [
  'Scolarité',
  'Finances',
  "Système d'information",
  'Ressources humaines',
  'Bibliothèque',
  'Maintenance',
]

export const nouveauPersonnelInitial = {
  nom: '',
  fonction: '',
  service: 'Scolarité',
}

// ----- Paramètres : comptes et rôles -----
export const rolesUtilisateurs = [
  { role: 'Administrateur', utilisateurs: 2, acces: 'Accès complet' },
  { role: 'Scolarité', utilisateurs: 6, acces: 'Dossiers, résultats' },
  { role: 'Enseignant', utilisateurs: 124, acces: 'Notes de ses classes' },
  { role: 'Étudiant', utilisateurs: 2847, acces: 'Espace personnel' },
]

export const derniersComptes = [
  { compte: 'ENS2024031 — M. BIYIHA Robert', role: 'Enseignant', creeLe: '24/11/2026' },
  { compte: 'PER2024005 — M. FOUDA Brice', role: 'Scolarité', creeLe: '18/11/2026' },
]

export const optionsRoles = ['Administrateur', 'Scolarité', 'Enseignant', 'Étudiant']

export const nouveauCompteInitial = {
  compte: '',
  role: 'Enseignant',
}
