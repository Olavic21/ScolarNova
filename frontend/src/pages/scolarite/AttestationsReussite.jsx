import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Tableau from '../../components/Tableau'
import Champ from '../../components/Champ'
import {
  attestationsReussite,
  etudiantsParNiveau,
  optionsNiveauxAttestations,
  optionsSemestres,
} from '../../data/mockScolarite'

export default function AttestationsReussite() {
  const [parametres, setParametres] = useState(attestationsReussite.parametres)
  const [emises, setEmises] = useState(attestationsReussite.emises)
  const [message, setMessage] = useState('')

  const champ = (nom) => (e) => setParametres({ ...parametres, [nom]: e.target.value })

  const generer = () => {
    const etudiants = etudiantsParNiveau[parametres.niveau] || []
    const nouvelles = etudiants.filter((e) => !emises.some((a) => a.matricule === e.matricule))
    if (nouvelles.length === 0) {
      return setMessage(`Toutes les attestations du niveau ${parametres.niveau} sont déjà émises.`)
    }
    setEmises([...emises, ...nouvelles.map((e) => ({ ...e, emiseLe: parametres.dateEmission }))])
    setMessage(
      nouvelles.length > 1
        ? `${nouvelles.length} attestations générées pour le niveau ${parametres.niveau}.`
        : `1 attestation générée pour le niveau ${parametres.niveau}.`,
    )
  }

  return (
    <>
      <PageHeader
        chemin="Accueil / Attestations de réussite"
        titre="Attestations de réussite"
        sousTitre={
          <>
            Générées après publication des résultats ·{' '}
            <Link to="/scolarite/releves-attestations" className="font-semibold text-accent hover:underline">
              Relevés de notes
            </Link>
          </>
        }
        actions={<Bouton onClick={generer}>Générer les attestations</Bouton>}
      />

      {message && <p className="mb-3 text-sm font-semibold text-marine">{message}</p>}

      <div className="grid gap-5 xl:grid-cols-2">
        <Carte titre="Paramètres">
          <div className="grid grid-cols-2 gap-4">
            <Champ label="Niveau" value={parametres.niveau} onChange={champ('niveau')} options={optionsNiveauxAttestations} />
            <Champ label="Semestre" value={parametres.semestre} onChange={champ('semestre')} options={optionsSemestres} />
            <Champ label="Signataire" value={parametres.signataire} onChange={champ('signataire')} />
            <Champ label="Date d'émission" value={parametres.dateEmission} onChange={champ('dateEmission')} />
          </div>
        </Carte>

        <Carte titre="Attestations émises">
          <Tableau
            colonnes={[
              {
                cle: 'matricule',
                titre: 'Matricule',
                rendu: (l) => (
                  <Link to={`/scolarite/dossiers/${l.matricule}`} className="font-bold text-accent hover:underline">
                    {l.matricule}
                  </Link>
                ),
              },
              { cle: 'nom', titre: 'Nom' },
              { cle: 'emiseLe', titre: 'Émise le' },
            ]}
            lignes={emises}
            cleLigne="matricule"
            vide="Aucune attestation émise pour le moment."
          />
        </Carte>
      </div>
    </>
  )
}
