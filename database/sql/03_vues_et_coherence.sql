-- ============================================================================
-- ScolarNova — Vues analytiques et requetes de coherence metier (BD 1)
-- Auteur : Membre 2 (Pole Base de donnees 1)
-- Cible  : Schema PostgreSQL de reference (01_schema.sql)
-- ============================================================================

-- 1. Vue des notes publiees consultables par les etudiants (RG-11, FON-12)
CREATE OR REPLACE VIEW v_notes_publiees AS
SELECT
    n.id AS note_id,
    i.id AS inscription_id,
    e.id AS etudiant_id,
    e.matricule,
    e.nom,
    e.prenom,
    aa.id AS annee_academique_id,
    aa.libelle AS annee_academique,
    niv.code AS niveau_code,
    ue.id AS ue_id,
    ue.code AS ue_code,
    ue.libelle AS ue_libelle,
    ue.credits,
    ue.coefficient,
    n.valeur,
    n.statut,
    n.modifie_le
FROM note n
JOIN inscription i ON i.id = n.inscription_id
JOIN etudiant e ON e.id = i.etudiant_id
JOIN annee_academique aa ON aa.id = i.annee_academique_id
JOIN niveau niv ON niv.id = i.niveau_id
JOIN unite_enseignement ue ON ue.id = n.ue_id
WHERE n.statut IN ('publiee', 'verrouillee')
  AND i.statut = 'active'
  AND e.actif = TRUE;

-- 2. Vue de synthese des moyennes ponderees par inscription (Document 1 §11, H-01)
-- Utilise le coefficient de l'UE (defaut 1.0 si non renseigne) sur les notes publiees/verrouillees.
CREATE OR REPLACE VIEW v_moyennes_inscriptions AS
SELECT
    i.id AS inscription_id,
    e.id AS etudiant_id,
    e.matricule,
    e.nom,
    e.prenom,
    aa.libelle AS annee_academique,
    niv.code AS niveau_code,
    COUNT(n.id) AS nb_notes_publiees,
    ROUND(
        SUM(n.valeur * COALESCE(ue.coefficient, 1.0))
        / NULLIF(SUM(COALESCE(ue.coefficient, 1.0)), 0),
        2
    ) AS moyenne_ponderee
FROM inscription i
JOIN etudiant e ON e.id = i.etudiant_id
JOIN annee_academique aa ON aa.id = i.annee_academique_id
JOIN niveau niv ON niv.id = i.niveau_id
LEFT JOIN note n ON n.inscription_id = i.id AND n.statut IN ('publiee', 'verrouillee')
LEFT JOIN unite_enseignement ue ON ue.id = n.ue_id
WHERE i.statut = 'active'
GROUP BY i.id, e.id, e.matricule, e.nom, e.prenom, aa.libelle, niv.code;

-- 3. Vue de l'emploi du temps publie (FON-14)
CREATE OR REPLACE VIEW v_emploi_du_temps_publie AS
SELECT
    c.id AS creneau_id,
    c.date_creneau,
    c.heure_debut,
    c.heure_fin,
    ue.code AS ue_code,
    ue.libelle AS ue_libelle,
    ens.id AS enseignant_id,
    ens.nom || ' ' || ens.prenom AS enseignant_nom,
    g.id AS groupe_id,
    g.code AS groupe_code,
    niv.code AS niveau_code,
    s.code AS salle_code,
    s.libelle AS salle_libelle
FROM creneau c
JOIN unite_enseignement ue ON ue.id = c.ue_id
JOIN enseignant ens ON ens.id = c.enseignant_id
JOIN groupe g ON g.id = c.groupe_id
JOIN niveau niv ON niv.id = g.niveau_id
JOIN salle s ON s.id = c.salle_id
WHERE c.publie = TRUE;

-- 4. Fonction de calcul et consolidation des resultats par inscription (Phase 4 - H-01)
-- Calcule un resultat par UE (note publiee/verrouillee) et un resultat annuel (ue_id IS NULL).
CREATE OR REPLACE FUNCTION fn_calculer_resultats_inscription(p_inscription_id INTEGER)
RETURNS TABLE(ue_id INTEGER, moyenne NUMERIC(5,2), decision VARCHAR(30)) AS $$
DECLARE
    v_moy_generale NUMERIC(5,2);
    v_decision_annuelle VARCHAR(30);
BEGIN
    -- Resultats par UE
    INSERT INTO resultat (inscription_id, ue_id, moyenne, decision, publie, calcule_le)
    SELECT
        n.inscription_id,
        n.ue_id,
        n.valeur::NUMERIC(5,2),
        CASE WHEN n.valeur >= 10 THEN 'Validee' ELSE 'Non validee' END,
        TRUE,
        now()
    FROM note n
    WHERE n.inscription_id = p_inscription_id
      AND n.statut IN ('publiee', 'verrouillee')
    ON CONFLICT (inscription_id, COALESCE(ue_id, 0))
    DO UPDATE SET
        moyenne = EXCLUDED.moyenne,
        decision = EXCLUDED.decision,
        calcule_le = now();

    -- Moyenne generale ponderee (coefficient par defaut 1.0 si NULL)
    SELECT ROUND(
        SUM(n.valeur * COALESCE(ue.coefficient, 1.0))
        / NULLIF(SUM(COALESCE(ue.coefficient, 1.0)), 0),
        2
    )
    INTO v_moy_generale
    FROM note n
    JOIN unite_enseignement ue ON ue.id = n.ue_id
    WHERE n.inscription_id = p_inscription_id
      AND n.statut IN ('publiee', 'verrouillee');

    IF v_moy_generale IS NOT NULL THEN
        v_decision_annuelle := CASE WHEN v_moy_generale >= 10 THEN 'Admis' ELSE 'Ajourne' END;

        INSERT INTO resultat (inscription_id, ue_id, moyenne, decision, publie, calcule_le)
        VALUES (p_inscription_id, NULL, v_moy_generale, v_decision_annuelle, TRUE, now())
        ON CONFLICT (inscription_id, COALESCE(ue_id, 0))
        DO UPDATE SET
            moyenne = EXCLUDED.moyenne,
            decision = EXCLUDED.decision,
            calcule_le = now();
    END IF;

    RETURN QUERY
    SELECT r.ue_id, r.moyenne, r.decision
    FROM resultat r
    WHERE r.inscription_id = p_inscription_id
    ORDER BY r.ue_id NULLS LAST;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 5. Requetes de controle de coherence (tests RG-01 a RG-14)
-- Chaque requete ci-dessous doit retourner 0 ligne sur une base saine.
-- ============================================================================

-- RG-01 : verifier qu'aucun etudiant n'a plus d'une inscription active pour une meme annee
SELECT etudiant_id, annee_academique_id, COUNT(*) AS nb_actives
FROM inscription
WHERE statut = 'active'
GROUP BY etudiant_id, annee_academique_id
HAVING COUNT(*) > 1;

-- RG-02 / RG-04 : verifier que la filiere d'une inscription appartient bien au niveau de l'inscription
SELECT i.id AS inscription_id, i.niveau_id AS niveau_inscription, f.niveau_id AS niveau_filiere
FROM inscription i
JOIN filiere f ON f.id = i.filiere_id
WHERE f.niveau_id <> i.niveau_id;

-- RG-06 : verifier qu'une note saisie par un enseignant correspond a une affectation valide
SELECT n.id AS note_id, n.saisie_par, n.ue_id, i.annee_academique_id
FROM note n
JOIN inscription i ON i.id = n.inscription_id
LEFT JOIN affectation a
  ON a.enseignant_id = n.saisie_par
 AND a.ue_id = n.ue_id
 AND a.annee_academique_id = i.annee_academique_id
WHERE n.saisie_par IS NOT NULL
  AND a.id IS NULL;

-- RG-07 : verifier que toutes les notes restent comprises entre 0 et 20
SELECT id, valeur
FROM note
WHERE valeur < 0 OR valeur > 20;

-- RG-09 & RG-10 : verifier l'absence de chevauchement d'enseignant, de salle ou de groupe
SELECT c1.id AS creneau_1, c2.id AS creneau_2,
       (c1.enseignant_id = c2.enseignant_id) AS conflit_enseignant,
       (c1.salle_id = c2.salle_id) AS conflit_salle,
       (c1.groupe_id = c2.groupe_id) AS conflit_groupe
FROM creneau c1
JOIN creneau c2 ON c1.id < c2.id
WHERE c1.date_creneau = c2.date_creneau
  AND c1.heure_debut < c2.heure_fin
  AND c1.heure_fin > c2.heure_debut
  AND (
      c1.enseignant_id = c2.enseignant_id
      OR c1.salle_id = c2.salle_id
      OR c1.groupe_id = c2.groupe_id
  );
