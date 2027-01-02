import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Tableau from '../../components/Tableau'
import { affectationsUE, enseignantsDisponibles } from '../../data/mockAdminStructure'

export default function AffectationEnseignants() {
  const [affectations, setAffectations] = useState(affectationsUE)
  const [message, setMessage] = useState('')

  const attribuer = (ue, enseignant) =>
    setAffectations(affectations.map((a) => (a.ue === ue ? { ...a, enseignant } : a)))

  const enregistrer = () => {
    const sansEnseignant = affectations.filter((a) => !a.enseignant).length
    if (sansEnseignant === 0) return setMessage('Affectations enregistrées.')
    const reste = sansEnseignant > 1 ? 'restent' : 'reste'
    setMessage(`Affectations enregistrées. ${sansEnseignant} UE ${reste} sans enseignant.`)
  }

  return (
    <>
      <PageHeader
        chemin="Accueil / Gestion des UE / Affectations"
        titre="Affectation des enseignants aux UE"
        sousTitre="Attribuez un enseignant à chaque unité d'enseignement"
        actions={<Bouton onClick={enregistrer}>Enregistrer</Bouton>}
      />

      <div className="flex flex-col gap-5">
        {message && <p role="status" className="text-sm font-semibold text-marine">{message}</p>}

        <Carte>
          <Tableau
            colonnes={[
              {
                cle: 'ue',
                titre: 'UE',
                rendu: (a) => (
                  <Link to="/administrateur/ue" className="font-bold text-accent hover:underline">
                    {a.ue}
                  </Link>
                ),
              },
              { cle: 'intitule', titre: 'Intitulé' },
              { cle: 'niveau', titre: 'Niveau' },
              {
                cle: 'enseignant',
                titre: 'Enseignant affecté',
                rendu: (a) => (
                  <span className="relative inline-flex items-center text-[15px] text-slate-700">
                    <span aria-hidden="true" className="invisible pr-5">
                      {a.enseignant || 'Sélectionner'}
                    </span>
                    <select
                      aria-label={`Enseignant affecté pour ${a.ue}`}
                      value={a.enseignant}
                      onChange={(e) => attribuer(a.ue, e.target.value)}
                      className="absolute inset-0 h-full w-full cursor-pointer appearance-none rounded bg-transparent py-0 pl-0 pr-5 text-[15px] text-slate-700 outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
                    >
                      <option value="">Sélectionner</option>
                      {enseignantsDisponibles.map((enseignant) => (
                        <option key={enseignant} value={enseignant}>
                          {enseignant}
                        </option>
                      ))}
                    </select>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-[9px] text-slate-700"
                    >
                      ▼
                    </span>
                  </span>
                ),
              },
              { cle: 'heures', titre: 'Heures' },
            ]}
            lignes={affectations}
            cleLigne="ue"
          />
        </Carte>
      </div>
    </>
  )
}
