import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Tableau from '../../components/Tableau'
import { filieresITT3, specialitesMaster } from '../../data/mockAdminStructure'

export default function Filieres() {
  const [message, setMessage] = useState('')

  return (
    <>
      <PageHeader
        chemin="Accueil / Structure pédagogique / Filières"
        titre="Gestion des filières et spécialités"
        sousTitre="Filières IR, RC et RT uniquement associées à ITT3"
        actions={
          <Bouton
            onClick={() =>
              setMessage("« Nouvelle filière » : formulaire de démonstration, aucune donnée n'est enregistrée.")
            }
          >
            Nouvelle filière
          </Bouton>
        }
      />

      <div className="flex flex-col gap-5">
        {message && <p role="status" className="text-sm font-semibold text-marine">{message}</p>}

        <div className="grid gap-5 xl:grid-cols-2">
          <Carte titre="Filières ITT3">
            <Tableau
              colonnes={[
                { cle: 'filiere', titre: 'Filière' },
                { cle: 'rattachement', titre: 'Rattachement' },
                { cle: 'etudiants', titre: 'Étudiants' },
              ]}
              lignes={filieresITT3}
              cleLigne="filiere"
            />
          </Carte>

          <Carte titre="Spécialités du Master">
            <Tableau
              colonnes={[
                { cle: 'specialite', titre: 'Spécialité' },
                { cle: 'cursus', titre: 'Cursus' },
                { cle: 'niveau', titre: 'Niveau' },
              ]}
              lignes={specialitesMaster}
              cleLigne="specialite"
            />
          </Carte>
        </div>
      </div>
    </>
  )
}
