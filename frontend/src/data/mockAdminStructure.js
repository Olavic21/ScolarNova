// Données simulées de l'espace administrateur : structure pédagogique, UE, emplois du temps,
// statistiques et rapports. Aucune donnée réelle : en attendant l'API, les pages s'appuient sur ces constantes.

// ----- Structure pédagogique -----
export const liensStructure = [
  { label: 'Années académiques et semestres', chemin: '/administrateur/structure/annees' },
  { label: 'Cycles', chemin: '/administrateur/structure/cycles' },
  { label: 'Cursus', chemin: '/administrateur/structure/cursus' },
  { label: 'Niveaux', chemin: '/administrateur/structure/niveaux' },
  { label: 'Filières et spécialités', chemin: '/administrateur/structure/filieres' },
]

export const structurePedagogique = [
  {
    cle: 'licence',
    titre: 'Premier cycle — Licence',
    colonneFiliere: 'Filières',
    lignes: [
      { cursus: 'ITT', niveaux: 'ITT1 · ITT2 · ITT3', filiere: 'IR · RC · RT (ITT3)', etudiants: '1 480' },
      { cursus: 'IPT', niveaux: 'IPT1 · IPT2 · IPT3', filiere: "Techniques d'exploitation postale", etudiants: '1 367' },
    ],
  },
  {
    cle: 'master',
    titre: 'Deuxième cycle — Master',
    colonneFiliere: 'Spécialités',
    lignes: [
      { cursus: 'Ingénieur', niveaux: 'IT1 · IT2', filiere: 'Réseaux · Sécurité des réseaux', etudiants: '1 023' },
      { cursus: 'Administrateur', niveaux: 'ADM1 · ADM2', filiere: 'Management des télécommunications', etudiants: '576' },
    ],
  },
]

// Badge coloré selon le statut (vert = en cours ou archivé, orange = clôturé)
export const anneesAcademiques = [
  { annee: '2025 – 2026', statut: 'En cours', couleur: 'vert' },
  { annee: '2024 – 2025', statut: 'Clôturée', couleur: 'orange' },
  { annee: '2023 – 2024', statut: 'Archivée', couleur: 'vert' },
]

export const semestresAnnee = [
  { semestre: 'Semestre 1', debut: '15/09/2025', fin: '20/01/2026', resultats: 'Publiés', couleur: 'vert' },
  { semestre: 'Semestre 2', debut: '02/02/2026', fin: '30/06/2026', resultats: 'Publiés', couleur: 'vert' },
  {
    semestre: 'Session de rattrapage',
    debut: '15/07/2026',
    fin: '31/07/2026',
    resultats: 'Clôturée',
    couleur: 'orange',
  },
]

export const cyclesPedagogiques = [
  { cle: 'premier', titre: 'Premier cycle', intitule: 'Licence', duree: '3 ans', cursusRattaches: 'ITT · IPT' },
  { cle: 'deuxieme', titre: 'Deuxième cycle', intitule: 'Master', duree: '2 ans', cursusRattaches: 'IT · ADM' },
]

export const cursusPedagogiques = [
  {
    code: 'ITT',
    intitule: 'Ingénierie des télécommunications et des TIC',
    cycle: 'Licence',
    niveaux: 'ITT1 – ITT3',
    etudiants: '1 480',
    statut: 'Actif',
  },
  {
    code: 'IPT',
    intitule: 'Ingénierie de la poste et des transmissions',
    cycle: 'Licence',
    niveaux: 'IPT1 – IPT3',
    etudiants: '1 367',
    statut: 'Actif',
  },
  {
    code: 'IT',
    intitule: 'Cursus Ingénieur',
    cycle: 'Master',
    niveaux: 'IT1 – IT2',
    etudiants: '1 023',
    statut: 'Actif',
  },
  {
    code: 'ADM',
    intitule: 'Cursus Administrateur',
    cycle: 'Master',
    niveaux: 'ADM1 – ADM2',
    etudiants: '576',
    statut: 'Actif',
  },
]

// La maquette n'affiche que ces 6 niveaux (ITT1 → IT2)
export const niveauxPedagogiques = [
  { niveau: 'ITT1', cursus: 'ITT', cycle: 'Licence', effectif: '512', responsable: 'Dr. NKOLO Eric' },
  { niveau: 'ITT2', cursus: 'ITT', cycle: 'Licence', effectif: '488', responsable: 'M. ESSOMBA Carine' },
  { niveau: 'ITT3', cursus: 'ITT', cycle: 'Licence', effectif: '480', responsable: 'Pr. ATANGANA Paul' },
  { niveau: 'IPT1', cursus: 'IPT', cycle: 'Licence', effectif: '455', responsable: 'Mme MBALLA Sylvie' },
  { niveau: 'IT1', cursus: 'IT', cycle: 'Master', effectif: '520', responsable: 'Dr. NKOLO Eric' },
  { niveau: 'IT2', cursus: 'IT', cycle: 'Master', effectif: '503', responsable: 'Pr. ATANGANA Paul' },
]

export const filieresITT3 = [
  { filiere: 'IR — Informatique et réseaux', rattachement: 'ITT3', etudiants: '162' },
  { filiere: 'RC — Réseaux et communication', rattachement: 'ITT3', etudiants: '148' },
  { filiere: 'RT — Réseaux et télécommunications', rattachement: 'ITT3', etudiants: '170' },
]

export const specialitesMaster = [
  { specialite: 'Réseaux et sécurité des réseaux', cursus: 'IT', niveau: 'IT1 – IT2' },
  { specialite: 'Management des télécommunications', cursus: 'ADM', niveau: 'ADM1 – ADM2' },
]

// ----- Unités d'enseignement, matières et affectations -----
export const uesAdministration = [
  {
    code: 'UE-ITT1-03',
    intitule: 'Architecture des ordinateurs',
    cursus: 'ITT',
    niveau: 'ITT1',
    credits: 6,
    enseignant: 'M. ESSOMBA Carine',
  },
  {
    code: 'UE-ITT2-04',
    intitule: 'Réseaux informatiques',
    cursus: 'ITT',
    niveau: 'ITT2',
    credits: 6,
    enseignant: 'Dr. NKOLO Eric',
  },
  {
    code: 'UE-ITT3-02',
    intitule: 'Sécurité des réseaux',
    cursus: 'ITT',
    niveau: 'ITT3',
    credits: 5,
    enseignant: 'Mme MBALLA Sylvie',
  },
  {
    code: 'UE-IT1-01',
    intitule: 'Systèmes de transmission',
    cursus: 'IT',
    niveau: 'IT1',
    credits: 5,
    enseignant: 'Pr. ATANGANA Paul',
  },
]

export const matieresUE = [
  { matiere: 'Logique numérique', ue: 'UE-ITT1-03', coefficient: 2, heures: '30 h', evaluation: 'Contrôle + TP' },
  { matiere: 'Architecture processeur', ue: 'UE-ITT1-03', coefficient: 4, heures: '42 h', evaluation: 'Examen écrit' },
  { matiere: 'Protocoles TCP/IP', ue: 'UE-ITT2-04', coefficient: 3, heures: '36 h', evaluation: 'Projet + examen' },
  { matiere: 'Pare-feu et VPN', ue: 'UE-ITT3-02', coefficient: 3, heures: '30 h', evaluation: 'TP noté' },
]

export const enseignantsDisponibles = [
  'Dr. NKOLO Eric',
  'Mme MBALLA Sylvie',
  'M. ESSOMBA Carine',
  'Pr. ATANGANA Paul',
  'M. BIYIHA Robert',
]

// enseignant vide = aucune affectation (« Sélectionner » dans la liste)
export const affectationsUE = [
  { ue: 'UE-ITT2-04', intitule: 'Réseaux informatiques', niveau: 'ITT2', enseignant: 'Dr. NKOLO Eric', heures: '36 h' },
  { ue: 'UE-ITT3-02', intitule: 'Sécurité des réseaux', niveau: 'ITT3', enseignant: 'Mme MBALLA Sylvie', heures: '30 h' },
  { ue: 'UE-IT1-01', intitule: 'Systèmes de transmission', niveau: 'IT1', enseignant: '', heures: '30 h' },
]

// ----- Emplois du temps -----
export const joursEDT = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi']

// Une entrée par jour (même ordre que joursEDT) ; null = aucun cours sur le créneau.
// teinte : bleu | jaune | vert | violet (couleurs des blocs de la grille).
export const creneauxEDT = [
  {
    horaire: '08h – 10h',
    cours: [
      { intitule: 'Réseaux', groupe: 'ITT2', teinte: 'bleu' },
      { intitule: 'Sécurité', groupe: 'ITT3', teinte: 'jaune' },
      { intitule: 'Réseaux', groupe: 'ITT2', teinte: 'bleu' },
      null,
      { intitule: 'TCP/IP', groupe: 'IPT2', teinte: 'vert' },
    ],
  },
  {
    horaire: '10h – 12h',
    cours: [
      null,
      { intitule: 'Architecture', groupe: 'ITT1', teinte: 'bleu' },
      { intitule: 'Pare-feu', groupe: 'ITT3', teinte: 'jaune' },
      { intitule: 'TCP/IP', groupe: 'IPT2', teinte: 'vert' },
      { intitule: 'Architecture', groupe: 'ITT1', teinte: 'bleu' },
    ],
  },
  {
    horaire: '14h – 16h',
    cours: [
      { intitule: 'Transmissions', groupe: 'IT1', teinte: 'violet' },
      null,
      { intitule: 'Transmissions', groupe: 'IT1', teinte: 'violet' },
      { intitule: 'Pare-feu', groupe: 'ITT3', teinte: 'jaune' },
      null,
    ],
  },
]

// ----- Statistiques -----
export const anneesAcademiquesOptions = ['2025 – 2026', '2024 – 2025', '2023 – 2024']

export const indicateursStatistiques = [
  { titre: 'Étudiants inscrits', valeur: '2 847', detail: '+5,2 %' },
  { titre: 'Taux de réussite', valeur: '92 %', detail: '+0,8 pt' },
  { titre: 'Enseignants', valeur: '124', detail: '+1,6 %' },
  { titre: "Taux d'inscription", valeur: '96 %', detail: '+4,8 %' },
]

export const reussiteParCursus = [
  { cursus: 'ITT', presents: '1 480', admis: '1 368', taux: '92,4 %' },
  { cursus: 'IPT', presents: '1 367', admis: '1 245', taux: '91,1 %' },
  { cursus: 'IT', presents: '1 023', admis: '968', taux: '94,6 %' },
  { cursus: 'ADM', presents: '576', admis: '533', taux: '92,5 %' },
]

export const dossiersAdministratifs = [
  { statut: 'Validés', nombre: '2 611', couleur: 'vert' },
  { statut: 'En attente', nombre: '198', couleur: 'orange' },
  { statut: 'Rejetés', nombre: '38', couleur: 'rouge' },
]

// ----- Rapports et exports -----
export const rapportsDisponibles = [
  { rapport: 'Liste des inscrits par cursus', format: 'CSV · PDF', derniereGeneration: '29/11/2026 09:12' },
  { rapport: 'Résultats par niveau — Semestre 1', format: 'PDF', derniereGeneration: '27/11/2026 16:40' },
  { rapport: 'Effectifs enseignants', format: 'XLSX', derniereGeneration: '20/11/2026 11:05' },
]

export const optionsRapports = {
  cursus: ['Tous', 'ITT', 'IPT', 'IT', 'ADM'],
  annees: anneesAcademiquesOptions,
  formats: ['CSV', 'PDF', 'XLSX'],
  periodes: ['Semestre 1', 'Semestre 2'],
}
