import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import { cursusPedagogiques } from '../../data/mockAdminStructure'

export default function Cursus() {
  const [message, setMessage] = useState('')

  return (
    <>
      <PageHeader
        chemin="Accueil / Structure pédagogique / Cursus"
        titre="Gestion des cursus"
        sousTitre="4 cursus actifs"
        actions={
          <Bouton
            onClick={() =>
              setMessage("« Nouveau cursus » : formulaire de démonstration, aucune donnée n'est enregistrée.")
            }
          >
            Nouveau cursus
          </Bouton>
        }
      />

      <div className="flex flex-col gap-5">
        {message && <p role="status" className="text-sm font-semibold text-marine">{message}</p>}

        <Carte>
          <Tableau
            colonnes={[
              {
                cle: 'code',
                titre: 'Code',
                rendu: (c) => <span className="font-bold text-accent">{c.code}</span>,
              },
              { cle: 'intitule', titre: 'Intitulé' },
              { cle: 'cycle', titre: 'Cycle' },
              { cle: 'niveaux', titre: 'Niveaux' },
              { cle: 'etudiants', titre: 'Étudiants' },
              {
                cle: 'statut',
                titre: 'Statut',
                rendu: (c) => <Badge couleur="vert">{c.statut}</Badge>,
              },
            ]}
            lignes={cursusPedagogiques}
            cleLigne="code"
          />
        </Carte>
      </div>
    </>
  )
}
