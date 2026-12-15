-- ============================================================================
-- ScolarNova — Jeu de donnees fictives de demonstration et tests (H-03)
-- Auteur : Membre 2 (Pole Base de donnees 1)
-- Prerequis : executer apres 01_schema.sql et 02_seed.sql
-- ============================================================================

BEGIN;

-- 1. Annee academique et semestres
INSERT INTO annee_academique (libelle, date_debut, date_fin) VALUES
    ('2025-2026', '2025-10-01', '2026-07-31'),
    ('2026-2027', '2026-10-01', '2027-07-31')
ON CONFLICT (libelle) DO NOTHING;

INSERT INTO semestre (annee_academique_id, numero)
SELECT id, s.num
FROM annee_academique
CROSS JOIN (VALUES (1), (2)) AS s(num)
WHERE libelle = '2026-2027'
ON CONFLICT (annee_academique_id, numero) DO NOTHING;

-- 2. Comptes utilisateurs fictifs (hashes factices de demonstration)
INSERT INTO utilisateur (identifiant, mot_de_passe_hash, actif) VALUES
    ('admin.scolar', '$2b$12$demo_hash_admin_non_reel', TRUE),
    ('scolarite.supptic', '$2b$12$demo_hash_scolarite_non_reel', TRUE),
    ('ens.mbarga', '$2b$12$demo_hash_ens1_non_reel', TRUE),
    ('ens.ngono', '$2b$12$demo_hash_ens2_non_reel', TRUE),
    ('etu.26itt001', '$2b$12$demo_hash_etu1_non_reel', TRUE),
    ('etu.26ing002', '$2b$12$demo_hash_etu2_non_reel', TRUE)
ON CONFLICT (identifiant) DO NOTHING;

INSERT INTO utilisateur_role (utilisateur_id, role_id)
SELECT u.id, r.id
FROM (VALUES
    ('admin.scolar', 'administrateur'),
    ('scolarite.supptic', 'scolarite'),
    ('ens.mbarga', 'enseignant'),
    ('ens.ngono', 'enseignant'),
    ('etu.26itt001', 'etudiant'),
    ('etu.26ing002', 'etudiant')
) AS m(uname, rcode)
JOIN utilisateur u ON u.identifiant = m.uname
JOIN role r ON r.code = m.rcode
ON CONFLICT DO NOTHING;

-- 3. Fiches etudiants, enseignants et personnel administratif
INSERT INTO etudiant (matricule, nom, prenom, actif, utilisateur_id)
SELECT v.matricule, v.nom, v.prenom, TRUE, u.id
FROM (VALUES
    ('26ITT001', 'Kamga', 'Junior', 'etu.26itt001'),
    ('26ING002', 'Mballa', 'Claire', 'etu.26ing002'),
    ('26IPT003', 'Tchoumi', 'Alain', NULL)
) AS v(matricule, nom, prenom, uname)
LEFT JOIN utilisateur u ON u.identifiant = v.uname
ON CONFLICT (matricule) DO NOTHING;

INSERT INTO enseignant (nom, prenom, actif, utilisateur_id)
SELECT v.nom, v.prenom, TRUE, u.id
FROM (VALUES
    ('Mbarga', 'Paul', 'ens.mbarga'),
    ('Ngono', 'Sylvie', 'ens.ngono')
) AS v(nom, prenom, uname)
JOIN utilisateur u ON u.identifiant = v.uname
ON CONFLICT (utilisateur_id) DO NOTHING;

INSERT INTO personnel_administratif (nom, prenom, fonction, actif, utilisateur_id)
SELECT 'Atangana', 'Rose', 'Responsable scolarite', TRUE, u.id
FROM utilisateur u
WHERE u.identifiant = 'scolarite.supptic'
ON CONFLICT (utilisateur_id) DO NOTHING;

-- 4. Unites d'enseignement et matieres pour ITT3 (2026-2027)
INSERT INTO unite_enseignement (code, libelle, niveau_id, annee_academique_id, semestre_id, credits, coefficient, volume_horaire)
SELECT v.code, v.libelle, n.id, aa.id, sem.id, v.credits, v.coeff, v.vh
FROM (VALUES
    ('UE-RES301', 'Administration Reseaux et Securite', 6, 3.0, 48),
    ('UE-DEV302', 'Architecture Web et Bases de Donnees', 6, 3.0, 48)
) AS v(code, libelle, credits, coeff, vh)
JOIN niveau n ON n.code = 'ITT3'
JOIN annee_academique aa ON aa.libelle = '2026-2027'
JOIN semestre sem ON sem.annee_academique_id = aa.id AND sem.numero = 1
ON CONFLICT (code, niveau_id, annee_academique_id) DO NOTHING;

INSERT INTO matiere (ue_id, code, libelle)
SELECT ue.id, v.mcode, v.mlib
FROM (VALUES
    ('UE-RES301', 'MAT-RES1', 'Routage et commutation'),
    ('UE-RES301', 'MAT-SEC1', 'Securite des reseaux IP'),
    ('UE-DEV302', 'MAT-BDD1', 'Modelisation et PostgreSQL'),
    ('UE-DEV302', 'MAT-API1', 'Developpement API REST')
) AS v(ucode, mcode, mlib)
JOIN unite_enseignement ue ON ue.code = v.ucode
ON CONFLICT (ue_id, code) DO NOTHING;

-- 5. Inscriptions (RG-01, RG-02) et affectations (RG-06)
INSERT INTO inscription (etudiant_id, annee_academique_id, niveau_id, filiere_id, statut)
SELECT e.id, aa.id, n.id, f.id, 'active'
FROM etudiant e
JOIN annee_academique aa ON aa.libelle = '2026-2027'
JOIN niveau n ON n.code = 'ITT3'
JOIN filiere f ON f.code = 'ITT3-IR' AND f.niveau_id = n.id
WHERE e.matricule = '26ITT001'
  AND NOT EXISTS (
      SELECT 1 FROM inscription i
      WHERE i.etudiant_id = e.id AND i.annee_academique_id = aa.id AND i.statut = 'active'
  );

INSERT INTO affectation (enseignant_id, ue_id, annee_academique_id)
SELECT ens.id, ue.id, aa.id
FROM enseignant ens
JOIN unite_enseignement ue ON ue.code = CASE WHEN ens.nom = 'Mbarga' THEN 'UE-RES301' ELSE 'UE-DEV302' END
JOIN annee_academique aa ON aa.libelle = '2026-2027'
ON CONFLICT (enseignant_id, ue_id, annee_academique_id) DO NOTHING;

-- 6. Notes (brouillon et publiee) + verification du trigger RG-08
INSERT INTO note (inscription_id, ue_id, valeur, statut, saisie_par)
SELECT i.id, ue.id,
       CASE WHEN ue.code = 'UE-RES301' THEN 14.50 ELSE 16.00 END,
       CASE WHEN ue.code = 'UE-RES301' THEN 'publiee' ELSE 'brouillon' END,
       a.enseignant_id
FROM inscription i
JOIN etudiant e ON e.id = i.etudiant_id AND e.matricule = '26ITT001'
JOIN unite_enseignement ue ON ue.niveau_id = i.niveau_id
JOIN affectation a ON a.ue_id = ue.id AND a.annee_academique_id = i.annee_academique_id
ON CONFLICT (inscription_id, ue_id) DO NOTHING;

-- 7. Salles, groupes et creneaux d'emploi du temps (RG-09, RG-10)
INSERT INTO salle (code, libelle, capacite) VALUES
    ('AMPHI-A', 'Amphitheatre A', 150),
    ('LAB-INFO1', 'Laboratoire Informatique 1', 40)
ON CONFLICT (code) DO NOTHING;

INSERT INTO groupe (niveau_id, code)
SELECT n.id, 'ITT3-IR-G1'
FROM niveau n
WHERE n.code = 'ITT3'
ON CONFLICT (niveau_id, code) DO NOTHING;

INSERT INTO creneau (ue_id, enseignant_id, groupe_id, salle_id, date_creneau, heure_debut, heure_fin, publie)
SELECT ue.id, a.enseignant_id, g.id, s.id, DATE '2026-10-12', TIME '08:00', TIME '10:00', TRUE
FROM unite_enseignement ue
JOIN affectation a ON a.ue_id = ue.id
JOIN groupe g ON g.code = 'ITT3-IR-G1'
JOIN salle s ON s.code = 'LAB-INFO1'
WHERE ue.code = 'UE-DEV302'
  AND NOT EXISTS (
      SELECT 1 FROM creneau c
      WHERE c.groupe_id = g.id AND c.date_creneau = DATE '2026-10-12' AND c.heure_debut = TIME '08:00'
  );

-- 8. Notifications et document academique de test (RG-12)
INSERT INTO notification (utilisateur_id, message, lue)
SELECT u.id, 'Votre note pour UE-RES301 est publiee.', FALSE
FROM utilisateur u
WHERE u.identifiant = 'etu.26itt001'
  AND NOT EXISTS (
      SELECT 1 FROM notification n WHERE n.utilisateur_id = u.id
  );

INSERT INTO document_academique (numero, type, etudiant_id, chemin_fichier)
SELECT '26/0001/SCN/SCO', 'certificat_scolarite', e.id, 'documents/26_0001_SCN_SCO.pdf'
FROM etudiant e
WHERE e.matricule = '26ITT001'
ON CONFLICT (numero) DO NOTHING;

COMMIT;
