import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Tableau from '../../components/Tableau'
import { niveauxPedagogiques } from '../../data/mockAdminStructure'

export default function Niveaux() {
  const [message, setMessage] = useState('')

  return (
    <>
      <PageHeader
        chemin="Accueil / Structure pédagogique / Niveaux"
        titre="Gestion des niveaux"
        sousTitre="8 niveaux répartis sur 4 cursus"
        actions={
          <Bouton
            onClick={() =>
              setMessage("« Nouveau niveau » : formulaire de démonstration, aucune donnée n'est enregistrée.")
            }
          >
            Nouveau niveau
          </Bouton>
        }
      />

      <div className="flex flex-col gap-5">
        {message && <p role="status" className="text-sm font-semibold text-marine">{message}</p>}

        <Carte>
          <Tableau
            colonnes={[
              { cle: 'niveau', titre: 'Niveau' },
              { cle: 'cursus', titre: 'Cursus' },
              { cle: 'cycle', titre: 'Cycle' },
              { cle: 'effectif', titre: 'Effectif' },
              { cle: 'responsable', titre: 'Responsable' },
            ]}
            lignes={niveauxPedagogiques}
            cleLigne="niveau"
          />
        </Carte>
      </div>
    </>
  )
}
