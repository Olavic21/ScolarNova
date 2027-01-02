import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import StatCard from '../../components/StatCard'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import Champ from '../../components/Champ'
import { ficheEnseignant, ueEnseignant, teinteStatut } from '../../data/mockAdmin'

export default function ProfilEnseignant() {
  const { matricule = ficheEnseignant.matriculeDefaut } = useParams()
  const navigate = useNavigate()
  const f = ficheEnseignant
  const [coord, setCoord] = useState({ email: f.email, telephone: f.telephone, bureau: f.bureau })
  const [modifiable, setModifiable] = useState(false)
  const [message, setMessage] = useState(null)

  const majCoord = (champ) => (e) => setCoord({ ...coord, [champ]: e.target.value })

  const annuler = () => {
    setCoord({ email: f.email, telephone: f.telephone, bureau: f.bureau })
    setModifiable(false)
    setMessage(null)
  }

  const enregistrer = () => {
    if (!coord.email.trim() || !coord.telephone.trim() || !coord.bureau.trim()) {
      setMessage({ ok: false, texte: "Veuillez renseigner l'e-mail, le téléphone et le bureau." })
      return
    }
    setModifiable(false)
    setMessage({ ok: true, texte: 'Les coordonnées ont été enregistrées.' })
  }

  return (
    <>
      <PageHeader
        chemin={`Accueil / Gestion des enseignants / ${matricule}`}
        titre={f.nom}
        sousTitre={`${f.grade} · Département ${f.departement} · Matricule ${matricule}`}
        actions={
          modifiable ? (
            <>
              <Bouton secondaire onClick={annuler}>
                Annuler
              </Bouton>
              <Bouton onClick={enregistrer}>Enregistrer</Bouton>
            </>
          ) : (
            <>
              <Bouton
                secondaire
                onClick={() => {
                  setMessage(null)
                  setModifiable(true)
                }}
              >
                Modifier
              </Bouton>
              <Bouton onClick={() => navigate('/administrateur/ue/affectations')}>
                Affecter une UE
              </Bouton>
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

      <div className="mb-5 grid grid-cols-4 gap-4">
        <StatCard titre="UE affectées" valeur={f.ueAffectees} detail={`${f.cursusCount} cursus`} />
        <StatCard titre="Classes" valeur={f.classes} detail={f.niveauxClasses} />
        <StatCard titre="Heures prévues" valeur={f.heuresPrevues} detail={f.annee} />
        <StatCard titre="Évaluations saisies" valeur={f.evaluationsSaisies} detail={f.semestre} />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Carte titre="Coordonnées">
          <div className="grid gap-5 md:grid-cols-2">
            <Champ
              label="E-mail"
              type="email"
              value={coord.email}
              onChange={modifiable ? majCoord('email') : undefined}
              readOnly={!modifiable}
              name="email"
            />
            <Champ
              label="Téléphone"
              value={coord.telephone}
              onChange={modifiable ? majCoord('telephone') : undefined}
              readOnly={!modifiable}
              name="telephone"
            />
            <Champ
              label="Bureau"
              value={coord.bureau}
              onChange={modifiable ? majCoord('bureau') : undefined}
              readOnly={!modifiable}
              name="bureau"
              className="md:col-span-2"
            />
          </div>
        </Carte>

        <Carte titre="Unités d'enseignement">
          <Tableau
            colonnes={[
              { cle: 'cursus', titre: 'Cursus' },
              { cle: 'niveau', titre: 'Niveau' },
              { cle: 'ue', titre: 'UE' },
              {
                cle: 'statut',
                titre: 'Statut',
                rendu: (u) => <Badge couleur={teinteStatut(u.statut)}>{u.statut}</Badge>,
              },
            ]}
            lignes={ueEnseignant}
            cleLigne="ue"
          />
        </Carte>
      </div>
    </>
  )
}
