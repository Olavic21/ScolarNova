// Données simulées de l'espace Scolarité (aucune API : tout est local).
// Libellés, statuts et couleurs sont conformes aux maquettes.

export const anneeScolaire = '2025 – 2026'

// ----- Tableau de bord -----
export const indicateursScolarite = [
  { titre: 'Dossiers en attente', valeur: '198', detail: "+12 aujourd'hui", couleurDetail: 'text-amber-700' },
  { titre: 'Inscriptions validées', valeur: '2 611', detail: '91,7 %', couleurDetail: 'text-ok' },
  { titre: 'Résultats à publier', valeur: '3', detail: 'Niveau ITT2, IPT1...', couleurDetail: 'text-amber-700' },
  { titre: 'Attestations générées', valeur: '146', detail: 'Ce mois', couleurDetail: 'text-ok' },
]

export const dossiersATraiter = [
  { matricule: 'SCN2025005', nom: 'DZOUMO Kevin', niveau: 'IT1', soumisLe: '28/11/2026', statut: 'En attente', couleur: 'orange' },
  { matricule: 'SCN2026014', nom: 'MBOUO Jean Pierre', niveau: 'ITT1', soumisLe: '27/11/2026', statut: 'Pièce manquante', couleur: 'rouge' },
  { matricule: 'SCN2025002', nom: 'NGUEMA Grâce', niveau: 'IPT2', soumisLe: '26/11/2026', statut: 'En attente', couleur: 'orange' },
]

export const calendrierPublication = [
  { niveau: 'ITT1', deliberation: '04/12/2026', publication: 'Programmée', couleur: 'vert' },
  { niveau: 'IPT1', deliberation: '06/12/2026', publication: 'Programmée', couleur: 'vert' },
  { niveau: 'IT2', deliberation: '10/12/2026', publication: 'À planifier', couleur: 'orange' },
]

// ----- Inscriptions -----
export const inscriptionsInitiales = [
  {
    matricule: 'SCN2025001',
    nom: 'MBOUO Jean Pierre',
    cursus: 'ITT',
    niveau: 'ITT1',
    filiere: 'Informatique et réseaux',
    date: '12/09/2025',
    statut: 'Validée',
    couleur: 'vert',
  },
  {
    matricule: 'SCN2026014',
    nom: 'MBOUO Jean Pierre',
    cursus: 'ITT',
    niveau: 'ITT1',
    filiere: 'Informatique et réseaux',
    date: '27/11/2026',
    statut: 'Pièce manquante',
    couleur: 'rouge',
  },
  {
    matricule: 'SCN2025005',
    nom: 'DZOUMO Kevin',
    cursus: 'IT',
    niveau: 'IT1',
    filiere: 'Sécurité des réseaux',
    date: '28/11/2026',
    statut: 'En attente',
    couleur: 'orange',
  },
  {
    matricule: 'SCN2025004',
    nom: 'BILONG Marie-Claire',
    cursus: 'IPT',
    niveau: 'IPT1',
    filiere: "Techniques d'exploitation postale",
    date: '11/09/2025',
    statut: 'Validée',
    couleur: 'vert',
  },
]

export const optionsCursus = ['ITT', 'IT', 'IPT']

export const optionsNiveauxInscription = ['ITT1', 'ITT2', 'IT1', 'IPT1', 'IPT2']

export const optionsFilieres = [
  'Informatique et réseaux',
  'Sécurité des réseaux',
  "Techniques d'exploitation postale",
]

// ----- Réinscriptions -----
export const reinscriptions = {
  sousTitre: 'Campagne 2026 – 2027 · 1 214 étudiants éligibles',
  indicateurs: [
    { titre: 'Éligibles', valeur: '1 214', detail: 'Campagne ouverte', couleurDetail: 'text-ok' },
    { titre: 'Réinscrits', valeur: '962', detail: '79 %', couleurDetail: 'text-ok' },
    { titre: 'En attente', valeur: '187', detail: '15 %', couleurDetail: 'text-amber-700' },
    { titre: 'Non réinscrits', valeur: '65', detail: '5 %', couleurDetail: 'text-red-600' },
  ],
  lignes: [
    { matricule: 'SCN2025001', nom: 'MBOUO Jean Pierre', niveauActuel: 'ITT1', niveauSuivant: 'ITT2', statut: 'Réinscrit', couleur: 'vert' },
    { matricule: 'SCN2025002', nom: 'NGUEMA Grâce', niveauActuel: 'IPT2', niveauSuivant: 'IPT3', statut: 'En attente', couleur: 'orange' },
    { matricule: 'SCN2025003', nom: 'TCHOKOTE Arnaud', niveauActuel: 'ITT3-IR', niveauSuivant: 'IT1', statut: 'Réinscrit', couleur: 'vert' },
  ],
}

// ----- Dossiers administratifs (liste) -----
export const dossiersAdministratifs = [
  {
    matricule: 'SCN2025001',
    nom: 'MBOUO Jean Pierre',
    niveau: 'ITT1',
    documents: '4 / 4',
    statut: 'Validé',
    couleur: 'vert',
    filiere: 'Informatique et réseaux',
    annee: '2025 – 2026',
  },
  {
    matricule: 'SCN2026014',
    nom: 'MBOUO Jean Pierre',
    niveau: 'ITT1',
    documents: '3 / 4',
    statut: 'Incomplet',
    couleur: 'rouge',
    filiere: 'Informatique et réseaux',
    annee: '2025 – 2026',
  },
  {
    matricule: 'SCN2025005',
    nom: 'DZOUMO Kevin',
    niveau: 'IT1',
    documents: '4 / 4',
    statut: 'En attente',
    couleur: 'orange',
    filiere: 'Sécurité des réseaux',
    annee: '2025 – 2026',
  },
]

export const optionsNiveauxDossiers = ['Tous les niveaux', 'ITT1', 'IT1', 'IPT1', 'IPT2']

export const optionsStatutsDossiers = ['Tous', 'Validé', 'En attente', 'Incomplet']

export const optionsAnneesDossiers = ['Toutes les années', '2025 – 2026', '2026 – 2027']

export const optionsFilieresDossiers = ['Toutes', ...optionsFilieres]

// ----- Dossiers administratifs (détail) -----
const piecesCompletes = [
  { document: 'Acte de naissance', statut: 'Validé', couleur: 'vert' },
  { document: 'Diplôme de Licence', statut: 'Validé', couleur: 'vert' },
  { document: "Photo d'identité", statut: 'Validé', couleur: 'vert' },
  { document: 'Attestation de nationalité', statut: 'Validé', couleur: 'vert' },
]

export const matriculeDossierDefaut = 'SCN2025005'

export const dossiersDetail = {
  SCN2025005: {
    matricule: 'SCN2025005',
    nom: 'DZOUMO Kevin',
    dateNaissance: '30/01/2004',
    telephone: '675 777 888',
    email: 'kevin.dzoumo@scolarnova.cm',
    cursus: 'IT',
    niveau: 'IT1',
    filiere: 'Sécurité des réseaux',
    annee: '2025 – 2026',
    pieces: [
      { document: 'Acte de naissance', statut: 'Validé', couleur: 'vert' },
      { document: 'Diplôme de Licence', statut: 'Validé', couleur: 'vert' },
      { document: "Photo d'identité", statut: 'Validé', couleur: 'vert' },
      { document: 'Attestation de nationalité', statut: 'En attente', couleur: 'orange' },
    ],
  },
  SCN2025001: {
    matricule: 'SCN2025001',
    nom: 'MBOUO Jean Pierre',
    dateNaissance: '14/05/2003',
    telephone: '690 123 456',
    email: 'jean.mbouo@scolarnova.cm',
    cursus: 'ITT',
    niveau: 'ITT1',
    filiere: 'Informatique et réseaux',
    annee: '2025 – 2026',
    pieces: piecesCompletes,
  },
  SCN2026014: {
    matricule: 'SCN2026014',
    nom: 'MBOUO Jean Pierre',
    dateNaissance: '14/05/2003',
    telephone: '690 123 456',
    email: 'jean.mbouo@scolarnova.cm',
    cursus: 'ITT',
    niveau: 'ITT1',
    filiere: 'Informatique et réseaux',
    annee: '2025 – 2026',
    pieces: [
      { document: 'Acte de naissance', statut: 'Validé', couleur: 'vert' },
      { document: 'Diplôme de Licence', statut: 'Validé', couleur: 'vert' },
      { document: "Photo d'identité", statut: 'Validé', couleur: 'vert' },
      { document: 'Attestation de nationalité', statut: 'Manquante', couleur: 'rouge' },
    ],
  },
  SCN2025002: {
    matricule: 'SCN2025002',
    nom: 'NGUEMA Grâce',
    dateNaissance: '22/08/2002',
    telephone: '691 234 567',
    email: 'grace.nguema@scolarnova.cm',
    cursus: 'IPT',
    niveau: 'IPT2',
    filiere: "Techniques d'exploitation postale",
    annee: '2025 – 2026',
    pieces: piecesCompletes,
  },
  SCN2025003: {
    matricule: 'SCN2025003',
    nom: 'TCHOKOTE Arnaud',
    dateNaissance: '03/11/2001',
    telephone: '692 345 678',
    email: 'arnaud.tchokote@scolarnova.cm',
    cursus: 'ITT',
    niveau: 'ITT3-IR',
    filiere: 'Informatique et réseaux',
    annee: '2025 – 2026',
    pieces: piecesCompletes,
  },
  SCN2025004: {
    matricule: 'SCN2025004',
    nom: 'BILONG Marie-Claire',
    dateNaissance: '19/02/2004',
    telephone: '693 456 789',
    email: 'marie-claire.bilong@scolarnova.cm',
    cursus: 'IPT',
    niveau: 'IPT1',
    filiere: "Techniques d'exploitation postale",
    annee: '2025 – 2026',
    pieces: piecesCompletes,
  },
  SCN2025006: {
    matricule: 'SCN2025006',
    nom: 'ESSOMBA Léa',
    dateNaissance: '25/06/2004',
    telephone: '694 567 890',
    email: 'lea.essomba@scolarnova.cm',
    cursus: 'ITT',
    niveau: 'ITT1',
    filiere: 'Informatique et réseaux',
    annee: '2025 – 2026',
    pieces: piecesCompletes,
  },
  SCN2025007: {
    matricule: 'SCN2025007',
    nom: 'FOTSO Hervé',
    dateNaissance: '09/10/2003',
    telephone: '695 678 901',
    email: 'herve.fotso@scolarnova.cm',
    cursus: 'ITT',
    niveau: 'ITT1',
    filiere: 'Informatique et réseaux',
    annee: '2025 – 2026',
    pieces: piecesCompletes,
  },
}

// Retourne le dossier demandé ou, à défaut, le dossier de référence SCN2025005.
export function getDossier(matricule) {
  return dossiersDetail[matricule] || dossiersDetail[matriculeDossierDefaut]
}

// ----- Validation d'un dossier -----
export const controlesDossier = [
  { controle: 'Identité conforme', resultat: 'OK', couleur: 'vert' },
  { controle: 'Diplôme antérieur reconnu', resultat: 'OK', couleur: 'vert' },
  { controle: 'Attestation de nationalité', resultat: 'À vérifier', couleur: 'orange' },
  { controle: "Frais d'inscription", resultat: 'Payés', couleur: 'vert' },
]

// ----- Publication des résultats -----
export const publicationResultats = [
  { niveau: 'ITT1', cursus: 'ITT', deliberation: 'Clôturée', admis: '441', ajournes: '71', publication: 'Publié', couleur: 'vert' },
  { niveau: 'ITT2', cursus: 'ITT', deliberation: 'Clôturée', admis: '424', ajournes: '64', publication: 'À publier', couleur: 'orange' },
  { niveau: 'IPT1', cursus: 'IPT', deliberation: 'Programmée', admis: '—', ajournes: '—', publication: 'En attente', couleur: 'orange' },
  { niveau: 'IT1', cursus: 'IT', deliberation: 'Non programmée', admis: '—', ajournes: '—', publication: 'Non planifié', couleur: 'rouge' },
]

// ----- Résultats par niveau -----
export const resultatsNiveau = {
  niveau: 'ITT1',
  sousTitre: 'Niveau ITT1 · Semestre 1 · 2025 – 2026',
  lignes: [
    { matricule: 'SCN2025001', nom: 'MBOUO Jean Pierre', moyenneUE1: '14,20', moyenneUE2: '12,60', moyenneS1: '13,40', decision: 'Admis', couleur: 'vert' },
    { matricule: 'SCN2025006', nom: 'ESSOMBA Léa', moyenneUE1: '11,05', moyenneUE2: '10,40', moyenneS1: '10,70', decision: 'Admis', couleur: 'vert' },
    { matricule: 'SCN2025007', nom: 'FOTSO Hervé', moyenneUE1: '8,30', moyenneUE2: '9,10', moyenneS1: '8,75', decision: 'Ajourné', couleur: 'rouge' },
  ],
}

// ----- Délibérations -----
export const deliberations = {
  sousTitre: 'Jury du 4 décembre 2026 · Niveau ITT1',
  indicateurs: [
    { titre: 'Étudiants délibérés', valeur: '512', detail: 'Niveau ITT1', couleurDetail: 'text-ok' },
    { titre: 'Admis', valeur: '441', detail: '86 %', couleurDetail: 'text-ok' },
    { titre: 'Admis avec dettes', valeur: '37', detail: '7 %', couleurDetail: 'text-amber-700' },
    { titre: 'Ajournés', valeur: '34', detail: '7 %', couleurDetail: 'text-red-600' },
  ],
  lignes: [
    { matricule: 'SCN2025001', nom: 'MBOUO Jean Pierre', moyenneS1: '13,40', credits: '24 / 30', decision: 'Admis', couleur: 'vert' },
    { matricule: 'SCN2025002', nom: 'NGUEMA Grâce', moyenneS1: '9,85', credits: '18 / 30', decision: 'Admis avec dettes', couleur: 'orange' },
    { matricule: 'SCN2025003', nom: 'TCHOKOTE Arnaud', moyenneS1: '8,10', credits: '12 / 30', decision: 'Ajourné', couleur: 'rouge' },
  ],
}

// ----- Relevés de notes -----
export const relevesNotes = [
  { matricule: 'SCN2025001', nom: 'MBOUO Jean Pierre', niveau: 'ITT1', format: 'PDF', genereLe: '27/11/2026' },
  { matricule: 'SCN2025002', nom: 'NGUEMA Grâce', niveau: 'IPT2', format: 'PDF', genereLe: '27/11/2026' },
  { matricule: 'SCN2025005', nom: 'DZOUMO Kevin', niveau: 'IT1', format: '—', genereLe: '—' },
]

// ----- Attestations de réussite -----
export const attestationsReussite = {
  parametres: {
    niveau: 'ITT1',
    semestre: 'Semestre 1',
    signataire: 'Directeur des études',
    dateEmission: '30/11/2026',
  },
  emises: [
    { matricule: 'SCN2025001', nom: 'MBOUO Jean Pierre', emiseLe: '30/11/2026' },
    { matricule: 'SCN2025006', nom: 'ESSOMBA Léa', emiseLe: '30/11/2026' },
  ],
}

export const optionsNiveauxAttestations = ['ITT1', 'ITT2', 'IPT1', 'IT1']

export const optionsSemestres = ['Semestre 1', 'Semestre 2']

// Étudiants éligibles à une attestation, par niveau.
export const etudiantsParNiveau = {
  ITT1: [
    { matricule: 'SCN2025001', nom: 'MBOUO Jean Pierre' },
    { matricule: 'SCN2025006', nom: 'ESSOMBA Léa' },
    { matricule: 'SCN2025007', nom: 'FOTSO Hervé' },
  ],
  ITT2: [
    { matricule: 'SCN2024003', nom: 'ATANGANA Serge' },
    { matricule: 'SCN2024008', nom: 'MABOU Clarisse' },
  ],
  IPT1: [{ matricule: 'SCN2025004', nom: 'BILONG Marie-Claire' }],
  IT1: [{ matricule: 'SCN2025005', nom: 'DZOUMO Kevin' }],
}

// ----- Certificats de scolarité -----
export const certificatScolarite = {
  matricule: 'SCN2025001',
  nom: 'MBOUO Jean Pierre',
  cursusNiveau: 'ITT · ITT1',
  annee: '2025 – 2026',
}
