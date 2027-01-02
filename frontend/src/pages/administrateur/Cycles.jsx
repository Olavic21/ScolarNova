import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Champ from '../../components/Champ'
import { cyclesPedagogiques } from '../../data/mockAdminStructure'

export default function Cycles() {
  const [cycles, setCycles] = useState(cyclesPedagogiques)
  const [message, setMessage] = useState('')

  const modifier = (cle, champ, valeur) =>
    setCycles(cycles.map((c) => (c.cle === cle ? { ...c, [champ]: valeur } : c)))

  return (
    <>
      <PageHeader
        chemin="Accueil / Structure pédagogique / Cycles"
        titre="Gestion des cycles"
        sousTitre="2 cycles"
        actions={
          <Bouton
            onClick={() =>
              setMessage("« Nouveau cycle » : formulaire de démonstration, aucune donnée n'est enregistrée.")
            }
          >
            Nouveau cycle
          </Bouton>
        }
      />

      <div className="flex flex-col gap-5">
        {message && <p role="status" className="text-sm font-semibold text-marine">{message}</p>}

        <div className="grid gap-5 xl:grid-cols-2">
          {cycles.map((cycle) => (
            <Carte key={cycle.cle} titre={cycle.titre}>
              <div className="grid gap-5 md:grid-cols-2">
                <Champ
                  label="Intitulé"
                  value={cycle.intitule}
                  onChange={(e) => modifier(cycle.cle, 'intitule', e.target.value)}
                />
                <Champ
                  label="Durée"
                  value={cycle.duree}
                  onChange={(e) => modifier(cycle.cle, 'duree', e.target.value)}
                />
                <Champ
                  label="Cursus rattachés"
                  value={cycle.cursusRattaches}
                  onChange={(e) => modifier(cycle.cle, 'cursusRattaches', e.target.value)}
                  className="md:col-span-2"
                />
              </div>
            </Carte>
          ))}
        </div>

        <div className="flex justify-end">
          <Bouton onClick={() => setMessage('Modifications des cycles enregistrées.')}>
            Enregistrer les modifications
          </Bouton>
        </div>
      </div>
    </>
  )
}
