import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Tableau from '../../components/Tableau'
import { matieresUE } from '../../data/mockAdminStructure'

export default function Matieres() {
  const [message, setMessage] = useState('')

  return (
    <>
      <PageHeader
        chemin="Accueil / Gestion des UE / Matières"
        titre="Gestion des matières"
        sousTitre="Matières rattachées aux unités d'enseignement"
        actions={
          <Bouton
            onClick={() =>
              setMessage("« Nouvelle matière » : formulaire de démonstration, aucune donnée n'est enregistrée.")
            }
          >
            Nouvelle matière
          </Bouton>
        }
      />

      <div className="flex flex-col gap-5">
        {message && <p role="status" className="text-sm font-semibold text-marine">{message}</p>}

        <Carte>
          <Tableau
            colonnes={[
              { cle: 'matiere', titre: 'Matière' },
              { cle: 'ue', titre: 'UE' },
              { cle: 'coefficient', titre: 'Coefficient' },
              { cle: 'heures', titre: 'Heures' },
              { cle: 'evaluation', titre: "Mode d'évaluation" },
            ]}
            lignes={matieresUE}
            cleLigne="matiere"
          />
        </Carte>
      </div>
    </>
  )
}
