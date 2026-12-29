BEGIN;
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- ===== Identite et acces =====
CREATE TABLE role (
 id SERIAL PRIMARY KEY,
 code VARCHAR(30) NOT NULL UNIQUE,
 libelle VARCHAR(100) NOT NULL
);
CREATE TABLE utilisateur (
 id SERIAL PRIMARY KEY,
 identifiant VARCHAR(100) NOT NULL UNIQUE,
 mot_de_passe_hash VARCHAR(255) NOT NULL,
 actif BOOLEAN NOT NULL DEFAULT TRUE,
 cree_le TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE utilisateur_role (
 utilisateur_id INTEGER NOT NULL REFERENCES utilisateur(id),
 role_id INTEGER NOT NULL REFERENCES role(id),
 PRIMARY KEY (utilisateur_id, role_id)
);

-- ===== Scolarite =====
CREATE TABLE etudiant (
 id SERIAL PRIMARY KEY,
 matricule VARCHAR(20) NOT NULL UNIQUE,
 nom VARCHAR(100) NOT NULL,
 prenom VARCHAR(100) NOT NULL,
 actif BOOLEAN NOT NULL DEFAULT TRUE,
 utilisateur_id INTEGER UNIQUE REFERENCES utilisateur(id)
);
CREATE TABLE enseignant (
 id SERIAL PRIMARY KEY,
 nom VARCHAR(100) NOT NULL,
 prenom VARCHAR(100) NOT NULL,
 actif BOOLEAN NOT NULL DEFAULT TRUE,
 utilisateur_id INTEGER UNIQUE REFERENCES utilisateur(id)
);
CREATE TABLE personnel_administratif (
 id SERIAL PRIMARY KEY,
 nom VARCHAR(100) NOT NULL,
 prenom VARCHAR(100) NOT NULL,
 fonction VARCHAR(100),
 actif BOOLEAN NOT NULL DEFAULT TRUE,
 utilisateur_id INTEGER UNIQUE REFERENCES utilisateur(id)
);

-- ===== Pedagogie =====
CREATE TABLE cycle (
 id SERIAL PRIMARY KEY,
 code VARCHAR(20) NOT NULL UNIQUE,
 libelle VARCHAR(100) NOT NULL
);
CREATE TABLE cursus (
 id SERIAL PRIMARY KEY,
 cycle_id INTEGER NOT NULL REFERENCES cycle(id),
 code VARCHAR(20) NOT NULL UNIQUE,
 libelle VARCHAR(100) NOT NULL
);
CREATE TABLE niveau (
 id SERIAL PRIMARY KEY,
 cursus_id INTEGER NOT NULL REFERENCES cursus(id),
 code VARCHAR(20) NOT NULL UNIQUE,
 libelle VARCHAR(100) NOT NULL
);
CREATE TABLE filiere (
 id SERIAL PRIMARY KEY,
 niveau_id INTEGER NOT NULL REFERENCES niveau(id),
 code VARCHAR(30) NOT NULL UNIQUE,
 libelle VARCHAR(100) NOT NULL,
 UNIQUE (id, niveau_id)
);
CREATE TABLE specialite (
 id SERIAL PRIMARY KEY,
 cursus_id INTEGER REFERENCES cursus(id),
 niveau_id INTEGER REFERENCES niveau(id),
 code VARCHAR(30) NOT NULL UNIQUE,
 libelle VARCHAR(100) NOT NULL,
 CHECK ((cursus_id IS NULL) <> (niveau_id IS NULL))
);
CREATE TABLE annee_academique (
 id SERIAL PRIMARY KEY,
 libelle VARCHAR(20) NOT NULL UNIQUE,
 date_debut DATE NOT NULL,
 date_fin DATE NOT NULL,
 CHECK (date_fin > date_debut)
);
CREATE TABLE semestre (
 id SERIAL PRIMARY KEY,
 annee_academique_id INTEGER NOT NULL REFERENCES annee_academique(id),
 numero SMALLINT NOT NULL CHECK (numero IN (1, 2)),
 UNIQUE (annee_academique_id, numero)
);
CREATE TABLE unite_enseignement (
 id SERIAL PRIMARY KEY,
 code VARCHAR(20) NOT NULL,
 libelle VARCHAR(150) NOT NULL,
 niveau_id INTEGER NOT NULL REFERENCES niveau(id),
 annee_academique_id INTEGER NOT NULL REFERENCES annee_academique(id),
 semestre_id INTEGER REFERENCES semestre(id),
 credits SMALLINT CHECK (credits > 0),
 coefficient NUMERIC(4,2) CHECK (coefficient > 0),
 volume_horaire SMALLINT CHECK (volume_horaire > 0),
 UNIQUE (code, niveau_id, annee_academique_id)
);
CREATE TABLE matiere (
 id SERIAL PRIMARY KEY,
 ue_id INTEGER NOT NULL REFERENCES unite_enseignement(id),
 code VARCHAR(20) NOT NULL,
 libelle VARCHAR(150) NOT NULL,
 UNIQUE (ue_id, code)
);

-- ===== Inscriptions et affectations =====
CREATE TABLE inscription (
 id SERIAL PRIMARY KEY,
 etudiant_id INTEGER NOT NULL REFERENCES etudiant(id),
 annee_academique_id INTEGER NOT NULL REFERENCES annee_academique(id),
 niveau_id INTEGER NOT NULL REFERENCES niveau(id),
 filiere_id INTEGER,
 specialite_id INTEGER REFERENCES specialite(id),
 statut VARCHAR(12) NOT NULL DEFAULT 'en_attente'
  CHECK (statut IN ('en_attente', 'active', 'annulee')),
 cree_le TIMESTAMPTZ NOT NULL DEFAULT now(),
 FOREIGN KEY (filiere_id, niveau_id) REFERENCES filiere (id, niveau_id)
);
-- RG-01 : une seule inscription active par etudiant et par annee
CREATE UNIQUE INDEX ux_inscription_active
 ON inscription (etudiant_id, annee_academique_id) WHERE statut = 'active';
CREATE INDEX ix_inscription_etudiant ON inscription (etudiant_id);

CREATE TABLE affectation (
 id SERIAL PRIMARY KEY,
 enseignant_id INTEGER NOT NULL REFERENCES enseignant(id),
 ue_id INTEGER NOT NULL REFERENCES unite_enseignement(id),
 annee_academique_id INTEGER NOT NULL REFERENCES annee_academique(id),
 UNIQUE (enseignant_id, ue_id, annee_academique_id)
);

-- ===== Evaluation =====
CREATE TABLE note (
 id SERIAL PRIMARY KEY,
 inscription_id INTEGER NOT NULL REFERENCES inscription(id),
 ue_id INTEGER NOT NULL REFERENCES unite_enseignement(id),
 valeur NUMERIC(4,2) CHECK (valeur >= 0 AND valeur <= 20),
 statut VARCHAR(12) NOT NULL DEFAULT 'brouillon'
  CHECK (statut IN ('brouillon', 'publiee', 'verrouillee')),
 saisie_par INTEGER REFERENCES enseignant(id),
 modifie_le TIMESTAMPTZ NOT NULL DEFAULT now(),
 UNIQUE (inscription_id, ue_id)
);
CREATE INDEX ix_note_ue ON note (ue_id);

-- RG-08 : tracabilite des modifications d'une note publiee
CREATE TABLE note_historique (
 id SERIAL PRIMARY KEY,
 note_id INTEGER NOT NULL REFERENCES note(id),
 ancienne_valeur NUMERIC(4,2),
 nouvelle_valeur NUMERIC(4,2),
 modifie_par INTEGER REFERENCES utilisateur(id),
 modifie_le TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION trg_note_historique() RETURNS trigger AS $$
BEGIN
 INSERT INTO note_historique (note_id, ancienne_valeur, nouvelle_valeur, modifie_par)
 VALUES (OLD.id, OLD.valeur, NEW.valeur,
         NULLIF(current_setting('app.user_id', true), '')::INTEGER);
 RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER note_historique_trg AFTER UPDATE ON note
 FOR EACH ROW
 WHEN (OLD.valeur IS DISTINCT FROM NEW.valeur
       AND OLD.statut IN ('publiee', 'verrouillee'))
 EXECUTE FUNCTION trg_note_historique();

CREATE TABLE resultat (
 id SERIAL PRIMARY KEY,
 inscription_id INTEGER NOT NULL REFERENCES inscription(id),
 ue_id INTEGER REFERENCES unite_enseignement(id),
 moyenne NUMERIC(5,2) CHECK (moyenne >= 0 AND moyenne <= 20),
 decision VARCHAR(30),
 publie BOOLEAN NOT NULL DEFAULT FALSE,
 calcule_le TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX ux_resultat ON resultat (inscription_id, COALESCE(ue_id, 0));

-- ===== Planning =====
CREATE TABLE salle (
 id SERIAL PRIMARY KEY,
 code VARCHAR(20) NOT NULL UNIQUE,
 libelle VARCHAR(100) NOT NULL,
 capacite SMALLINT CHECK (capacite > 0)
);
CREATE TABLE groupe (
 id SERIAL PRIMARY KEY,
 niveau_id INTEGER NOT NULL REFERENCES niveau(id),
 code VARCHAR(30) NOT NULL,
 UNIQUE (niveau_id, code)
);
CREATE TABLE creneau (
 id SERIAL PRIMARY KEY,
 ue_id INTEGER NOT NULL REFERENCES unite_enseignement(id),
 enseignant_id INTEGER NOT NULL REFERENCES enseignant(id),
 groupe_id INTEGER NOT NULL REFERENCES groupe(id),
 salle_id INTEGER NOT NULL REFERENCES salle(id),
 date_creneau DATE NOT NULL,
 heure_debut TIME NOT NULL,
 heure_fin TIME NOT NULL,
 publie BOOLEAN NOT NULL DEFAULT FALSE,
 plage TSRANGE GENERATED ALWAYS AS
  (tsrange(date_creneau + heure_debut, date_creneau + heure_fin)) STORED,
 CHECK (heure_fin > heure_debut),
 CONSTRAINT ex_creneau_enseignant EXCLUDE USING gist (enseignant_id WITH =, plage WITH &&),
 CONSTRAINT ex_creneau_salle EXCLUDE USING gist (salle_id WITH =, plage WITH &&),
 CONSTRAINT ex_creneau_groupe EXCLUDE USING gist (groupe_id WITH =, plage WITH &&)
);

-- ===== Notifications et documents =====
CREATE TABLE notification (
 id SERIAL PRIMARY KEY,
 utilisateur_id INTEGER NOT NULL REFERENCES utilisateur(id),
 message VARCHAR(500) NOT NULL,
 lue BOOLEAN NOT NULL DEFAULT FALSE,
 cree_le TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE document_academique (
 id SERIAL PRIMARY KEY,
 numero VARCHAR(30) NOT NULL UNIQUE,
 type VARCHAR(30) NOT NULL
  CHECK (type IN ('certificat_scolarite', 'releve_notes', 'attestation_reussite', 'emploi_du_temps')),
 etudiant_id INTEGER REFERENCES etudiant(id),
 enseignant_id INTEGER REFERENCES enseignant(id),
 date_emission TIMESTAMPTZ NOT NULL DEFAULT now(),
 chemin_fichier VARCHAR(255),
 CHECK (etudiant_id IS NOT NULL OR enseignant_id IS NOT NULL)
);
COMMIT;