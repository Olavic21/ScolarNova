INSERT INTO role (code, libelle) VALUES
 ('administrateur','Administrateur'),
 ('scolarite','Service de la scolarite'),
 ('enseignant','Enseignant'),
 ('etudiant','Etudiant')
ON CONFLICT (code) DO NOTHING;

INSERT INTO cycle (code, libelle) VALUES
 ('LIC','Licence'), ('MAS','Master')
ON CONFLICT (code) DO NOTHING;

INSERT INTO cursus (cycle_id, code, libelle)
SELECT c.id, v.code, v.libelle
FROM (VALUES ('LIC','ITT','ITT'), ('LIC','IPT','IPT'),
             ('MAS','ING','Ingenieurs'), ('MAS','ADM','Administrateurs'))
     AS v(cycle_code, code, libelle)
JOIN cycle c ON c.code = v.cycle_code
ON CONFLICT (code) DO NOTHING;

INSERT INTO niveau (cursus_id, code, libelle)
SELECT cu.id, v.code, v.code
FROM (VALUES ('ITT','ITT1'), ('ITT','ITT2'), ('ITT','ITT3'),
             ('IPT','IPT1'), ('IPT','IPT2'), ('IPT','IPT3'),
             ('ING','IT1'), ('ING','IT2'),
             ('ADM','ADM1'), ('ADM','ADM2'))
     AS v(cursus_code, code)
JOIN cursus cu ON cu.code = v.cursus_code
ON CONFLICT (code) DO NOTHING;

INSERT INTO filiere (niveau_id, code, libelle)
SELECT n.id, v.code, v.code
FROM (VALUES ('ITT3','ITT3-IR'), ('ITT3','ITT3-RC'), ('ITT3','ITT3-RT'))
     AS v(niveau_code, code)
JOIN niveau n ON n.code = v.niveau_code
ON CONFLICT (code) DO NOTHING;

INSERT INTO specialite (cursus_id, code, libelle)
SELECT cu.id, v.code, v.code
FROM (VALUES ('ING','SERES'), ('ING','SRM')) AS v(cursus_code, code)
JOIN cursus cu ON cu.code = v.cursus_code
ON CONFLICT (code) DO NOTHING;