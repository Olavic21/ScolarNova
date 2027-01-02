import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import { resultatsNiveau } from '../../data/mockScolarite'

export default function ResultatsNiveau() {
  const [message, setMessage] = useState('')

  return (
    <>
      <PageHeader
        chemin="Accueil / Résultats par niveau"
        titre="Résultats par niveau"
        sousTitre={resultatsNiveau.sousTitre}
        actions={
          <>
            <Bouton secondaire onClick={() => window.print()}>
              Exporter PDF
            </Bouton>
            <Bouton onClick={() => setMessage(`Résultats du niveau ${resultatsNiveau.niveau} publiés.`)}>
              Publier
            </Bouton>
          </>
        }
      />

      {message && <p className="mb-3 text-sm font-semibold text-marine">{message}</p>}

      <Carte>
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
            { cle: 'nom', titre: 'Nom & Prénom' },
            { cle: 'moyenneUE1', titre: 'Moy. UE1' },
            { cle: 'moyenneUE2', titre: 'Moy. UE2' },
            { cle: 'moyenneS1', titre: 'Moy. S1' },
            {
              cle: 'decision',
              titre: 'Décision',
              rendu: (l) => <Badge couleur={l.couleur}>{l.decision}</Badge>,
            },
          ]}
          lignes={resultatsNiveau.lignes}
          cleLigne="matricule"
        />
      </Carte>
    </>
  )
}
