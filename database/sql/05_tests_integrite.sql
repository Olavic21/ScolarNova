-- SIGIS — Requêtes de contrôle d'intégrité (lecture seule)
-- À exécuter après une migration, une restauration ou un import de données.

-- 1. Étudiants actifs sans matière unique / doublons de matricule
SELECT 'Doublons matricule étudiant' AS controle, count(*) AS anomalies FROM (
    SELECT matricule FROM etudiant GROUP BY matricule HAVING count(*) > 1
) t;

-- 2. Plus d'une inscription active par étudiant et par année (RG-01)
SELECT 'Inscriptions actives dupliquées' AS controle, count(*) AS anomalies FROM (
    SELECT etudiant_id, annee_id FROM inscription
    WHERE statut = 'active' GROUP BY etudiant_id, annee_id HAVING count(*) > 1
) t;

-- 3. Notes hors bornes [0, 20] (RG-07)
SELECT 'Notes hors bornes' AS controle, count(*) AS anomalies
FROM note WHERE valeur < 0 OR valeur > 20;

-- 4. Notes orphelines (inscription ou UE inexistante)
SELECT 'Notes orphelines' AS controle, count(*) AS anomalies
FROM note n
LEFT JOIN inscription i ON i.id = n.inscription_id
LEFT JOIN unite_enseignement u ON u.id = n.ue_id
WHERE i.id IS NULL OR u.id IS NULL;

-- 5. Créneaux avec horaires incohérents (RG-09 / RG-10)
SELECT 'Créneaux invalides' AS controle, count(*) AS anomalies
FROM creneau WHERE fin <= debut;

-- 6. Documents sans étudiant ni année
SELECT 'Documents incohérents' AS controle, count(*) AS anomalies
FROM document_emis d
LEFT JOIN etudiant e ON e.id = d.etudiant_id
LEFT JOIN annee_academique a ON a.id = d.annee_id
WHERE e.id IS NULL OR a.id IS NULL;

-- 7. Comptes liés à une fiche d'un autre rôle
SELECT 'Liaisons compte/fiche incohérentes' AS controle, count(*) AS anomalies
FROM etudiant e JOIN utilisateur u ON u.id = e.utilisateur_id
WHERE u.role <> 'etudiant'
UNION ALL
SELECT 'Liaisons enseignant/compte incohérentes', count(*)
FROM enseignant e JOIN utilisateur u ON u.id = e.utilisateur_id
WHERE u.role <> 'enseignant';

-- 8. État global des données
SELECT
    (SELECT count(*) FROM utilisateur) AS utilisateurs,
    (SELECT count(*) FROM etudiant) AS etudiants,
    (SELECT count(*) FROM enseignant) AS enseignants,
    (SELECT count(*) FROM inscription) AS inscriptions,
    (SELECT count(*) FROM note) AS notes,
    (SELECT count(*) FROM document_emis) AS documents,
    (SELECT count(*) FROM journal_operation) AS operations_tracees;
