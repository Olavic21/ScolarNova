// Données simulées (fictives) de l'espace étudiant et quelques données de base.
// En attendant l'API du back-end, chaque espace possède son propre fichier de données.

// ----- Espace étudiant : tableau de bord -----
export const etudiant = {
  nom: 'MBOOU',
  prenom: 'Jean Pierre',
  niveau: 'ITT1 · Informatique et réseaux',
  cursus: 'ITT',
  filiere: 'Informatique et réseaux',
  matricule: 'SCN2025001',
  annee: '2025 – 2026',
  moyenneS1: '13,40',
  decision: 'Admis',
  creditsValides: 24,
  creditsTotal: 30,
}

export const prochainsCours = [
  { date: 'Mardi 01/12', horaire: '08h – 10h', ue: 'Architecture des ordinateurs', salle: 'Amphi 2' },
  { date: 'Jeudi 03/12', horaire: '10h – 12h', ue: 'Logique numérique', salle: 'TP 4' },
  { date: 'Vendredi 04/12', horaire: '14h – 16h', ue: 'Protocoles TCP/IP', salle: 'Salle 12' },
]

export const actualites = [
  { date: '28/11/2026', info: 'Résultats du semestre 1 publiés' },
  { date: '27/11/2026', info: 'Relevé de notes disponible' },
  { date: '25/11/2026', info: 'Document à fournir : certificat de nationalité' },
]

// ----- Espace étudiant : profil -----
export const identiteEtudiant = {
  nom: 'MBOOU',
  prenom: 'Jean Pierre',
  dateNaissance: '12/03/2003',
  sexe: 'Masculin',
  telephone: '677 123 456',
  email: 'jp.mbouo@scolarnova.com',
  adresse: 'Quartier Bastos, Yaoundé',
}

export const dossierAcademiqueEtudiant = {
  matricule: 'SCN2025001',
  cursus: 'ITT',
  niveau: 'ITT1',
  filiere: 'Informatique et réseaux',
  statut: 'Inscrit',
  annee: '2025 – 2026',
}

// ----- Espace étudiant : parcours et inscriptions -----
export const parcoursEtudiant = [
  { annee: '2025 – 2026', cursus: 'ITT', niveau: 'ITT1', filiere: 'Informatique et réseaux', decision: 'En cours' },
  { annee: '2024 – 2025', cursus: 'ITT', niveau: 'Préparatoire', filiere: 'Tronc commun', decision: 'Admis' },
]

export const inscriptionsEtudiant = [
  { date: '12/09/2025', niveau: 'ITT1', filiere: 'Informatique et réseaux', frais: 'Payés', statut: 'Validée' },
  { date: '10/09/2024', niveau: 'Préparatoire', filiere: 'Tronc commun', frais: 'Payés', statut: 'Validée' },
]

// ----- Espace étudiant : unités d'enseignement et matières -----
export const ueEtudiant = [
  { code: 'UE-ITT1-03', intitule: 'Architecture des ordinateurs', credits: 6, enseignant: 'M. ESSOMBA Carine', statut: 'Validée' },
  { code: 'UE-ITT1-05', intitule: "Mathématiques pour l'ingénieur", credits: 5, enseignant: 'M. BIYIHA Robert', statut: 'Validée' },
  { code: 'UE-ITT1-06', intitule: 'Protocoles TCP/IP', credits: 6, enseignant: 'Dr. NKOLO Eric', statut: 'En cours' },
]

export const matieresEtudiant = [
  { matiere: 'Logique numérique', ue: 'UE-ITT1-03', coefficient: 2, heures: '30 h', moyenne: '14,0' },
  { matiere: 'Architecture processeur', ue: 'UE-ITT1-03', coefficient: 4, heures: '42 h', moyenne: '13,2' },
  { matiere: 'Protocoles TCP/IP', ue: 'UE-ITT1-06', coefficient: 3, heures: '36 h', moyenne: '12,5' },
]

// ----- Espace étudiant : notes -----
// note: null = pas encore publiée (affichée « En attente »)
export const notesEtudiant = [
  { date: '12/11/2025', ue: 'UE-ITT1-03', evaluation: 'TP — Logique numérique', coefficient: 2, note: 15 },
  { date: '15/10/2025', ue: 'UE-ITT1-03', evaluation: 'Contrôle continu 1', coefficient: 1, note: 13.5 },
  { date: '07/12/2025', ue: 'UE-ITT1-05', evaluation: 'Examen', coefficient: 3, note: 12 },
  { date: '02/12/2026', ue: 'UE-ITT1-06', evaluation: 'Contrôle continu 2', coefficient: 1, note: null },
]

// ----- Espace étudiant : résultats semestriels -----
export const resultatsSemestriels = {
  sousTitre: 'Semestre 1 · 2025 – 2026 · Publiés le 28/11/2026',
  indicateurs: [
    { titre: 'Moyenne du semestre', valeur: '13,40', detail: 'Sur 20' },
    { titre: 'Crédits obtenus', valeur: '24 / 30', detail: 'Semestre 1' },
    { titre: 'Rang', valeur: '14 / 512', detail: 'Dans la promotion' },
    { titre: 'Décision', valeur: 'Admis', detail: 'Session normale' },
  ],
  lignes: [
    { ue: 'Architecture des ordinateurs', moyenne: '14,20', credits: 6, resultat: 'Validée' },
    { ue: "Mathématiques pour l'ingénieur", moyenne: '12,10', credits: 5, resultat: 'Validée' },
    { ue: 'Protocoles TCP/IP', moyenne: '12,60', credits: 6, resultat: 'Validée' },
  ],
}

export const moyennesParUE = [
  { ue: 'Architecture des ordinateurs', moyenne: '14,20' },
  { ue: "Mathématiques pour l'ingénieur", moyenne: '12,10' },
  { ue: 'Protocoles TCP/IP', moyenne: '12,60' },
]

export const decisionJury = {
  decision: 'Admis — Semestre 1',
  deliberation: 'Délibération du 04/12/2026 · Jury ITT1',
}

// ----- Espace étudiant : relevé de notes -----
export const releveNotes = {
  lignes: [
    { ue: 'UE-ITT1-03', matiere: 'Architecture processeur', note: '13,2', credits: '6' },
    { ue: 'UE-ITT1-03', matiere: 'Logique numérique', note: '14,0', credits: '—' },
    { ue: 'UE-ITT1-05', matiere: 'Analyse', note: '12,1', credits: '5' },
  ],
  synthese: [
    { libelle: 'Moyenne générale', valeur: '13,40 / 20' },
    { libelle: 'Décision', valeur: 'Admis' },
    { libelle: 'Crédits validés', valeur: '24 / 30' },
    { libelle: 'Mention', valeur: 'Assez bien' },
  ],
}

// ----- Espace étudiant : attestation d'inscription -----
export const attestation = {
  titre: "ATTESTATION D'INSCRIPTION",
  corps:
    "Le Directeur de SUP'PTIC atteste que MBOOU Jean Pierre, né le 12/03/2003, est régulièrement inscrit en ITT1, filière Informatique et réseaux, pour l'année académique 2025 – 2026.",
  infos: [
    { libelle: 'Numéro', valeur: 'ATT-2025-00412' },
    { libelle: "Date d'émission", valeur: '12/09/2025' },
    { libelle: "Valable jusqu'au", valeur: '30/09/2026' },
    { libelle: 'Vérification', valeur: 'Code QR' },
  ],
}

// ----- Espace étudiant : documents -----
export const documentsEtudiant = [
  { nom: 'Relevé de notes — Semestre 1', date: '28/11/2026', format: 'PDF', statut: 'Disponible', lien: '/etudiant/documents/releve' },
  { nom: "Attestation d'inscription 2025 – 2026", date: '12/09/2025', format: 'PDF', statut: 'Disponible', lien: '/etudiant/documents/attestation' },
  { nom: 'Certificat de nationalité', date: '—', format: '—', statut: 'À fournir', lien: null },
]

// ----- Espace étudiant : emploi du temps -----
// cle = jour-horaire ; valeur = { texte, couleur } ou null (créneau libre)
export const emploiDuTempsEtudiant = {
  horaires: ['08h – 10h', '10h – 12h', '14h – 16h'],
  jours: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'],
  creneaux: {
    'Lundi-08h – 10h': { texte: 'Architecture · Amphi 2', couleur: 'bleu' },
    'Mercredi-08h – 10h': { texte: 'Architecture · Amphi 2', couleur: 'bleu' },
    'Vendredi-08h – 10h': { texte: 'Math · Salle 4', couleur: 'vert' },
    'Mardi-10h – 12h': { texte: 'Logique · TP 4', couleur: 'jaune' },
    'Jeudi-10h – 12h': { texte: 'Logique · TP 4', couleur: 'jaune' },
    'Lundi-14h – 16h': { texte: 'TCP/IP · Salle 12', couleur: 'violet' },
    'Mercredi-14h – 16h': { texte: 'TCP/IP · Salle 12', couleur: 'violet' },
  },
}

// ----- Espace enseignant (données de base) -----
export const classeCC2 = {
  ue: 'Réseaux informatiques',
  groupe: 'ITT2 Groupe A',
  evaluation: 'Contrôle continu 2',
  etudiants: [
    { matricule: 'SCN2024011', nom: 'ESSOMBA Léa', note: '14.5', observation: 'Bonne maîtrise du routage' },
    { matricule: 'SCN2024012', nom: 'NKODO Patrick', note: '9', observation: 'Revoir le sous-réseau' },
    { matricule: 'SCN2024013', nom: 'FOTSO Hervé', note: '', observation: '' },
    { matricule: 'SCN2024014', nom: 'ABOMO Christelle', note: '', observation: '' },
  ],
}

export const enseignant = {
  nom: 'Dr. NKOLO',
  periode: 'Semestre 1 · 2025 – 2026',
  statistiques: {
    ueAffectees: 4, cursus: 2, etudiants: 214, classes: 9,
    notesASaisir: 86, evaluation: 'Évaluation du 02/12', moyenne: '12,4', evolution: '+0,3 vs S1 2024',
  },
}

export const prochainesEvaluations = [
  { date: '02/12/2026', ue: 'Réseaux informatiques', classe: 'ITT2', type: 'Contrôle continu' },
  { date: '04/12/2026', ue: 'Sécurité des réseaux', classe: 'ITT3', type: 'TP noté' },
  { date: '07/12/2026', ue: 'Réseaux informatiques', classe: 'ITT2', type: 'Examen' },
]

export const saisiesAFinaliser = [
  { ue: 'Réseaux informatiques', classe: 'ITT2', progression: 62, echeance: '05/12/2026' },
  { ue: 'Sécurité des réseaux', classe: 'ITT3', progression: 100, echeance: '—' },
]

export const uesEnseignant = [
  { code: 'UE-ITT2-04', intitule: 'Réseaux informatiques', cursus: 'ITT', niveau: 'ITT2', credits: 6, heures: '36 h', classes: 2 },
  { code: 'UE-ITT3-02', intitule: 'Sécurité des réseaux', cursus: 'ITT', niveau: 'ITT3', credits: 5, heures: '30 h', classes: 3 },
  { code: 'UE-IPT2-03', intitule: 'Transmissions', cursus: 'IPT', niveau: 'IPT2', credits: 4, heures: '24 h', classes: 2 },
  { code: 'UE-IT1-01', intitule: 'Systèmes de transmission', cursus: 'IT', niveau: 'IT1', credits: 5, heures: '30 h', classes: 2 },
]

export const classesEnseignant = [
  { nom: 'ITT2 — Groupe A', slug: 'itt2-a', ues: 'Réseaux informatiques · Transmissions', etudiants: 108, nbUe: 2 },
  { nom: 'ITT2 — Groupe B', slug: 'itt2-b', ues: 'Réseaux informatiques', etudiants: 106, nbUe: 1 },
  { nom: 'ITT3 — IR', slug: 'itt3-ir', ues: 'Sécurité des réseaux', etudiants: 162, nbUe: 1 },
  { nom: 'IT1 — Sécurité', slug: 'it1-securite', ues: 'Systèmes de transmission', etudiants: 64, nbUe: 1 },
]
