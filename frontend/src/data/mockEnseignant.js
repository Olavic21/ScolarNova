// Données simulées de l'espace enseignant (fictives), en attendant l'API du back-end.

export const enseignantProfil = {
  nom: 'Dr. NKOLO',
  nomComplet: 'Dr. NKOLO Eric',
  periode: 'Semestre 1 · 2025 – 2026',
  sousTitre: 'Maître de conférences · Département Réseaux · ENS2019004',
  coordonnees: {
    email: 'e.nkolo@scolarnova.cm',
    telephone: '699 220 114',
    bureau: 'B 214',
    departement: 'Réseaux',
    grade: 'Maître de conférences',
  },
  affectations: [
    { ue: 'Réseaux informatiques', cursus: 'ITT2', heures: '36 h' },
    { ue: 'Sécurité des réseaux', cursus: 'ITT3', heures: '30 h' },
    { ue: 'Transmissions', cursus: 'IPT2', heures: '24 h' },
  ],
}

// ----- Tableau de bord -----
export const statistiquesEnseignant = {
  ueAffectees: 4,
  cursus: 2,
  etudiants: 214,
  classes: 9,
  notesASaisir: 86,
  evaluation: 'Évaluation du 02/12',
  moyenne: '12,4',
  evolution: '+0,3 vs S1 2024',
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

// ----- Unités d'enseignement -----
export const uesEnseignant = [
  { code: 'UE-ITT2-04', intitule: 'Réseaux informatiques', cursus: 'ITT', niveau: 'ITT2', credits: 6, heures: '36 h', classes: 2 },
  { code: 'UE-ITT3-02', intitule: 'Sécurité des réseaux', cursus: 'ITT', niveau: 'ITT3', credits: 5, heures: '30 h', classes: 3 },
  { code: 'UE-IPT2-03', intitule: 'Transmissions', cursus: 'IPT', niveau: 'IPT2', credits: 4, heures: '24 h', classes: 2 },
  { code: 'UE-IT1-01', intitule: 'Systèmes de transmission', cursus: 'IT', niveau: 'IT1', credits: 5, heures: '30 h', classes: 2 },
]

export const detailsUE = {
  'UE-ITT2-04': {
    etudiants: 214,
    classes: 2,
    moyenne: '12,4',
    reussite: '89 %',
    evolution: '+2 pts',
    semestre: 'Semestre 1',
    evaluations: [
      { evaluation: 'Contrôle continu 1', date: '15/10/2025', coefficient: 1, saisie: '100 %', statut: 'Clôturée' },
      { evaluation: 'TP — Routage', date: '12/11/2025', coefficient: 1, saisie: '100 %', statut: 'Clôturée' },
      { evaluation: 'Contrôle continu 2', date: '02/12/2026', coefficient: 1, saisie: '62 %', statut: 'En cours' },
      { evaluation: 'Examen final', date: '07/12/2026', coefficient: 3, saisie: '0 %', statut: 'Planifié' },
    ],
  },
  'UE-ITT3-02': {
    etudiants: 162,
    classes: 3,
    moyenne: '11,8',
    reussite: '84 %',
    evolution: '+1 pt',
    semestre: 'Semestre 1',
    evaluations: [
      { evaluation: 'Contrôle continu 1', date: '17/10/2025', coefficient: 1, saisie: '100 %', statut: 'Clôturée' },
      { evaluation: 'TP — Audit réseau', date: '14/11/2025', coefficient: 1, saisie: '100 %', statut: 'Clôturée' },
      { evaluation: 'Contrôle continu 2', date: '03/12/2026', coefficient: 1, saisie: '45 %', statut: 'En cours' },
      { evaluation: 'Examen final', date: '08/12/2026', coefficient: 3, saisie: '0 %', statut: 'Planifié' },
    ],
  },
  'UE-IPT2-03': {
    etudiants: 48,
    classes: 2,
    moyenne: '13,1',
    reussite: '90 %',
    evolution: '+3 pts',
    semestre: 'Semestre 1',
    evaluations: [
      { evaluation: 'Contrôle continu 1', date: '14/10/2025', coefficient: 1, saisie: '100 %', statut: 'Clôturée' },
      { evaluation: 'TP — Modulation', date: '10/11/2025', coefficient: 1, saisie: '100 %', statut: 'Clôturée' },
      { evaluation: 'Contrôle continu 2', date: '01/12/2026', coefficient: 1, saisie: '75 %', statut: 'En cours' },
      { evaluation: 'Examen final', date: '09/12/2026', coefficient: 3, saisie: '0 %', statut: 'Planifié' },
    ],
  },
  'UE-IT1-01': {
    etudiants: 64,
    classes: 2,
    moyenne: '12,0',
    reussite: '81 %',
    evolution: '+1 pt',
    semestre: 'Semestre 1',
    evaluations: [
      { evaluation: 'Contrôle continu 1', date: '16/10/2025', coefficient: 1, saisie: '100 %', statut: 'Clôturée' },
      { evaluation: 'TP — Codage', date: '13/11/2025', coefficient: 1, saisie: '100 %', statut: 'Clôturée' },
      { evaluation: 'Contrôle continu 2', date: '04/12/2026', coefficient: 1, saisie: '50 %', statut: 'En cours' },
      { evaluation: 'Examen final', date: '10/12/2026', coefficient: 3, saisie: '0 %', statut: 'Planifié' },
    ],
  },
}

// UE de repli si le code demandé dans l'URL est inconnu
export const codeUEParDefaut = 'UE-ITT2-04'

export function trouverUE(code) {
  const ue = uesEnseignant.find((u) => u.code === code) || uesEnseignant.find((u) => u.code === codeUEParDefaut)
  return { ue, detail: detailsUE[ue.code] }
}

// ----- Classes et étudiants -----
export const classesEnseignant = [
  {
    slug: 'itt2-a',
    nom: 'ITT2 — Groupe A',
    titre: 'ITT2 Groupe A',
    ues: 'Réseaux informatiques · Transmissions',
    uePrincipale: 'Réseaux informatiques',
    etudiants: 108,
    nbUe: 2,
  },
  {
    slug: 'itt2-b',
    nom: 'ITT2 — Groupe B',
    titre: 'ITT2 Groupe B',
    ues: 'Réseaux informatiques',
    uePrincipale: 'Réseaux informatiques',
    etudiants: 106,
    nbUe: 1,
  },
  {
    slug: 'itt3-ir',
    nom: 'ITT3 — IR',
    titre: 'ITT3 IR',
    ues: 'Sécurité des réseaux',
    uePrincipale: 'Sécurité des réseaux',
    etudiants: 162,
    nbUe: 1,
  },
  {
    slug: 'it1-securite',
    nom: 'IT1 — Sécurité',
    titre: 'IT1 Sécurité',
    ues: 'Systèmes de transmission',
    uePrincipale: 'Systèmes de transmission',
    etudiants: 64,
    nbUe: 1,
  },
]

// Si le slug de classe est inconnu, on retombe sur ITT2 — Groupe A
export function trouverClasse(slug) {
  return classesEnseignant.find((c) => c.slug === slug) || classesEnseignant[0]
}

// Extrait de la liste des étudiants (mêmes étudiants pour chaque classe en attendant l'API)
export const etudiants = [
  { matricule: 'SCN2024011', nom: 'ESSOMBA Léa', sexe: 'F', email: 'lea.essomba@scolarnova.cm', statut: 'Inscrit' },
  { matricule: 'SCN2024012', nom: 'NKODO Patrick', sexe: 'M', email: 'patrick.nkodo@scolarnova.cm', statut: 'Inscrit' },
  { matricule: 'SCN2024013', nom: 'FOTSO Hervé', sexe: 'M', email: 'herve.fotso@scolarnova.cm', statut: 'Inscrit' },
  { matricule: 'SCN2024014', nom: 'ABOMO Christelle', sexe: 'F', email: 'christelle.abomo@scolarnova.cm', statut: 'Inscrit' },
]

// ----- Saisie des notes (RG-07 : note vide ou nombre entre 0 et 20) -----
export const evaluationSaisie = {
  ue: 'Réseaux informatiques',
  classe: 'ITT2 Groupe A',
  evaluation: 'Contrôle continu 2',
  lignes: [
    { matricule: 'SCN2024011', nom: 'ESSOMBA Léa', note: '14,5', observation: 'Bonne maîtrise du routage' },
    { matricule: 'SCN2024012', nom: 'NKODO Patrick', note: '09,0', observation: 'Revoir le sous-réseau' },
    { matricule: 'SCN2024013', nom: 'FOTSO Hervé', note: '', observation: '' },
    { matricule: 'SCN2024014', nom: 'ABOMO Christelle', note: '', observation: '' },
  ],
}

// ----- Récapitulatif des notes -----
export const recapitulatifNotes = {
  ue: 'Réseaux informatiques',
  classe: 'ITT2',
  semestre: 'Semestre 1',
  notesSaisies: '198 / 214',
  tauxSaisie: '92 %',
  moyenne: '12,4',
  plusHaute: '18,5',
  plusHauteNom: 'ESSOMBA Léa',
  sousDix: '29',
  partSousDix: '14 %',
  evaluations: [
    { evaluation: 'Contrôle continu 1', saisies: '214 / 214', moyenne: '12,9', ecartType: '3,1', statut: 'Clôturée' },
    { evaluation: 'TP — Routage', saisies: '214 / 214', moyenne: '13,4', ecartType: '2,8', statut: 'Clôturée' },
    { evaluation: 'Contrôle continu 2', saisies: '132 / 214', moyenne: '11,8', ecartType: '3,6', statut: 'En cours' },
  ],
}

// ----- Calcul des moyennes : formule (CC1 + TP + 3 × Examen) / 5 -----
// La moyenne affichée au départ est celle de la maquette ; « Recalculer » la recalcule depuis les notes.
export const notesMoyennes = [
  { matricule: 'SCN2024011', nom: 'ESSOMBA Léa', cc1: '14,5', tp: '16,0', examen: '15,0', moyenne: '15,0' },
  { matricule: 'SCN2024012', nom: 'NKODO Patrick', cc1: '9,0', tp: '11,0', examen: '10,0', moyenne: '10,0' },
  { matricule: 'SCN2024013', nom: 'FOTSO Hervé', cc1: '11,0', tp: '12,0', examen: '', moyenne: '' },
]

// ----- Historique des évaluations -----
export const historiqueEvaluations = [
  { date: '12/11/2025', ue: 'Réseaux informatiques', classe: 'ITT2 A', type: 'TP — Routage', notes: 214, statut: 'Archivée' },
  { date: '15/10/2025', ue: 'Réseaux informatiques', classe: 'ITT2 A', type: 'Contrôle continu 1', notes: 214, statut: 'Archivée' },
  { date: '04/06/2025', ue: 'Sécurité des réseaux', classe: 'ITT3 IR', type: 'Examen', notes: 162, statut: 'Archivée' },
  { date: '02/12/2026', ue: 'Réseaux informatiques', classe: 'ITT2 A', type: 'Contrôle continu 2', notes: 132, statut: 'En cours' },
]

// ----- Emploi du temps -----
export const joursEDT = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi']

export const horairesEDT = ['08h – 10h', '10h – 12h', '14h – 16h']

export const emploiDuTemps = {
  '08h – 10h': {
    Lundi: { libelle: 'Réseaux · ITT2 A', teinte: 'bleu' },
    Mardi: null,
    Mercredi: { libelle: 'Réseaux · ITT2 B', teinte: 'bleu' },
    Jeudi: null,
    Vendredi: { libelle: 'Sécurité · ITT3', teinte: 'jaune' },
  },
  '10h – 12h': {
    Lundi: null,
    Mardi: { libelle: 'Sécurité · ITT3', teinte: 'jaune' },
    Mercredi: null,
    Jeudi: { libelle: 'Transmissions · IPT2', teinte: 'vert' },
    Vendredi: null,
  },
  '14h – 16h': {
    Lundi: { libelle: 'Systèmes · IT1', teinte: 'violet' },
    Mardi: null,
    Mercredi: { libelle: 'Systèmes · IT1', teinte: 'violet' },
    Jeudi: null,
    Vendredi: null,
  },
}
