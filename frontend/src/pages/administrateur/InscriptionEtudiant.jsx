import { Fragment, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import Champ from '../../components/Champ'
import {
  academiqueInscription,
  etapesInscription,
  identiteInscription,
  matriculeGenere,
  optionsCycle,
  optionsCursus,
  optionsFilieres,
  optionsModeAdmission,
  optionsNiveaux,
  optionsSexe,
  piecesInscription,
  teinteStatut,
} from '../../data/mockAdmin'

const stylesEtape = {
  validee: 'bg-ok text-white',
  courante: 'bg-accent text-white',
  aVenir: 'bg-slate-200 text-slate-500',
}

export default function InscriptionEtudiant() {
  const navigate = useNavigate()
  const [etape, setEtape] = useState(1)
  const [identite, setIdentite] = useState(identiteInscription)
  const [academique, setAcademique] = useState(academiqueInscription)
  const [message, setMessage] = useState(null)

  const majIdentite = (champ) => (e) => setIdentite({ ...identite, [champ]: e.target.value })
  const majAcademique = (champ) => (e) => setAcademique({ ...academique, [champ]: e.target.value })

  const retour = () => {
    setMessage(null)
    if (etape === 1) {
      navigate('/administrateur/etudiants')
      return
    }
    setEtape(etape - 1)
  }

  const continuer = () => {
    setMessage(null)
    setEtape(Math.min(etape + 1, 4))
  }

  const valider = () => {
    setMessage({
      ok: true,
      texte: `Inscription validée : ${identite.prenom} ${identite.nom} (${matriculeGenere}) est inscrit en ${academique.niveau}.`,
    })
    setTimeout(() => navigate(`/administrateur/etudiants/${matriculeGenere}`), 1500)
  }

  // Résumé et points de contrôle recalculés à partir des saisies de l'utilisateur
  const resume = [
    { champ: 'Étudiant', valeur: `${identite.nom} ${identite.prenom}`.trim() },
    { champ: 'Matricule', valeur: matriculeGenere },
    { champ: 'Cursus / Niveau', valeur: `${academique.cursus} · ${academique.niveau}` },
    { champ: 'Filière', valeur: academique.filiere },
    { champ: 'Année', valeur: academique.annee },
  ]
  const identiteComplete = Object.values(identite).every((v) => String(v).trim() !== '')
  const piecesManquantes = piecesInscription.filter((p) => p.statut !== 'Validé').length
  const pointsControle = [
    { controle: 'Identité complète', resultat: identiteComplete ? 'OK' : 'À compléter' },
    {
      controle: 'Documents obligatoires',
      resultat:
        piecesManquantes === 0
          ? 'OK'
          : `${piecesManquantes} manquant${piecesManquantes > 1 ? 's' : ''}`,
    },
    { controle: `Filière cohérente avec ${academique.niveau}`, resultat: 'OK' },
  ]

  return (
    <>
      <PageHeader
        chemin="Accueil / Gestion des étudiants / Inscription"
        titre="Inscription d'un étudiant"
        sousTitre={`Étape ${etape} sur 4 — ${etapesInscription[etape - 1].titre}`}
        actions={
          etape < 4 ? (
            <>
              <Bouton secondaire onClick={retour}>
                Retour
              </Bouton>
              <Bouton onClick={continuer}>Continuer</Bouton>
            </>
          ) : (
            <>
              <Bouton
                secondaire
                onClick={() => {
                  setMessage(null)
                  setEtape(1)
                }}
              >
                Modifier
              </Bouton>
              <Bouton onClick={valider}>Valider l'inscription</Bouton>
            </>
          )
        }
      />

      {message && (
        <p
          role={message.ok ? 'status' : 'alert'}
          className={`mb-4 text-sm font-semibold ${message.ok ? 'text-ok' : 'text-red-600'}`}
        >
          {message.texte}
        </p>
      )}

      <Carte className="mb-5">
        <div className="flex flex-wrap items-center gap-y-3">
          {etapesInscription.map((e, i) => {
            const numero = i + 1
            const etat = numero < etape ? 'validee' : numero === etape ? 'courante' : 'aVenir'
            return (
              <Fragment key={e.court}>
                <div className={`flex items-center gap-3 ${numero < 4 ? 'flex-1' : ''}`}>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${stylesEtape[etat]}`}
                  >
                    {etat === 'validee' ? '✓' : numero}
                  </span>
                  <span
                    className={`whitespace-nowrap text-[15px] ${
                      etat === 'courante'
                        ? 'font-bold text-marine'
                        : etat === 'validee'
                          ? 'font-medium text-slate-700'
                          : 'font-medium text-slate-500'
                    }`}
                  >
                    {e.court}
                  </span>
                  {numero < 4 && <span className="mx-4 h-px min-w-4 flex-1 bg-slate-300" />}
                </div>
              </Fragment>
            )
          })}
        </div>
      </Carte>

      {etape === 1 && (
        <Carte titre="Identité de l'étudiant">
          <div className="grid gap-5 md:grid-cols-2">
            <Champ label="Nom *" value={identite.nom} onChange={majIdentite('nom')} name="nom" />
            <Champ
              label="Prénom *"
              value={identite.prenom}
              onChange={majIdentite('prenom')}
              name="prenom"
            />
            <Champ
              label="Date de naissance *"
              value={identite.dateNaissance}
              onChange={majIdentite('dateNaissance')}
              name="dateNaissance"
            />
            <Champ
              label="Lieu de naissance *"
              value={identite.lieuNaissance}
              onChange={majIdentite('lieuNaissance')}
              name="lieuNaissance"
            />
            <Champ
              label="Sexe *"
              value={identite.sexe}
              onChange={majIdentite('sexe')}
              options={optionsSexe}
              name="sexe"
            />
            <Champ
              label="Nationalité *"
              value={identite.nationalite}
              onChange={majIdentite('nationalite')}
              name="nationalite"
            />
            <Champ
              label="Téléphone *"
              value={identite.telephone}
              onChange={majIdentite('telephone')}
              name="telephone"
            />
            <Champ
              label="E-mail *"
              type="email"
              value={identite.email}
              onChange={majIdentite('email')}
              name="email"
            />
            <Champ
              label="Adresse *"
              value={identite.adresse}
              onChange={majIdentite('adresse')}
              name="adresse"
              className="md:col-span-2"
            />
          </div>
        </Carte>
      )}

      {etape === 2 && (
        <div className="grid gap-5 xl:grid-cols-2">
          <Carte titre="Cursus et niveau">
            <div className="grid gap-5 md:grid-cols-2">
              <Champ
                label="Cycle"
                value={academique.cycle}
                onChange={majAcademique('cycle')}
                options={optionsCycle}
                name="cycle"
              />
              <Champ
                label="Cursus"
                value={academique.cursus}
                onChange={majAcademique('cursus')}
                options={optionsCursus}
                name="cursus"
              />
              <Champ
                label="Niveau"
                value={academique.niveau}
                onChange={majAcademique('niveau')}
                options={optionsNiveaux}
                name="niveau"
              />
              <Champ
                label="Année académique"
                value={academique.annee}
                onChange={majAcademique('annee')}
                name="annee"
              />
            </div>
          </Carte>

          <Carte titre="Filière et spécialité">
            <div className="grid gap-5 md:grid-cols-2">
              <Champ
                label="Filière"
                value={academique.filiere}
                onChange={majAcademique('filiere')}
                options={optionsFilieres}
                name="filiere"
                className="md:col-span-2"
              />
              <Champ
                label="Mode d'admission"
                value={academique.admission}
                onChange={majAcademique('admission')}
                options={optionsModeAdmission}
                name="admission"
              />
              <Champ
                label="Rang de classement"
                value={academique.rang}
                onChange={majAcademique('rang')}
                name="rang"
              />
            </div>
          </Carte>
        </div>
      )}

      {etape === 3 && (
        <Carte titre="Pièces requises">
          <Tableau
            colonnes={[
              { cle: 'document', titre: 'Document' },
              { cle: 'format', titre: 'Format' },
              { cle: 'recuLe', titre: 'Reçu le' },
              {
                cle: 'statut',
                titre: 'Statut',
                rendu: (p) => <Badge couleur={teinteStatut(p.statut)}>{p.statut}</Badge>,
              },
            ]}
            lignes={piecesInscription}
            cleLigne="document"
          />
        </Carte>
      )}

      {etape === 4 && (
        <div className="grid gap-5 xl:grid-cols-2">
          <Carte titre="Résumé">
            <Tableau
              colonnes={[
                { cle: 'champ', titre: 'Champ' },
                { cle: 'valeur', titre: 'Valeur' },
              ]}
              lignes={resume}
              cleLigne="champ"
            />
          </Carte>

          <Carte titre="Points de contrôle">
            <Tableau
              colonnes={[
                { cle: 'controle', titre: 'Contrôle' },
                {
                  cle: 'resultat',
                  titre: 'Résultat',
                  rendu: (p) => <Badge couleur={teinteStatut(p.resultat)}>{p.resultat}</Badge>,
                },
              ]}
              lignes={pointsControle}
              cleLigne="controle"
            />
          </Carte>
        </div>
      )}
    </>
  )
}
