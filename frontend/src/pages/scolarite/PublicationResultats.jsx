import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import { publicationResultats } from '../../data/mockScolarite'

export default function PublicationResultats() {
  const navigate = useNavigate()
  const [lignes, setLignes] = useState(publicationResultats)
  const [message, setMessage] = useState('')

  const publier = () => {
    const aPublier = lignes.filter((l) => l.publication === 'À publier')
    if (aPublier.length === 0) {
      return setMessage('Aucun résultat en attente de publication.')
    }
    setLignes(
      lignes.map((l) =>
        l.publication === 'À publier' ? { ...l, publication: 'Publié', couleur: 'vert' } : l,
      ),
    )
    setMessage(`Résultats publiés pour le niveau ${aPublier.map((l) => l.niveau).join(', ')}.`)
  }

  return (
    <>
      <PageHeader
        chemin="Accueil / Publication des résultats"
        titre="Publication des résultats"
        sousTitre="Semestre 1 · 2025 – 2026"
        actions={
          <>
            <Bouton secondaire onClick={() => navigate('/scolarite/publication-resultats/niveau')}>
              Prévisualiser
            </Bouton>
            <Bouton onClick={publier}>Publier</Bouton>
          </>
        }
      />

      {message && <p className="mb-3 text-sm font-semibold text-marine">{message}</p>}

      <Carte>
        <Tableau
          colonnes={[
            {
              cle: 'niveau',
              titre: 'Niveau',
              rendu: (l) => (
                <Link
                  to="/scolarite/publication-resultats/niveau"
                  className="font-bold text-accent hover:underline"
                >
                  {l.niveau}
                </Link>
              ),
            },
            { cle: 'cursus', titre: 'Cursus' },
            { cle: 'deliberation', titre: 'Délibération' },
            {
              cle: 'admis',
              titre: 'Admis',
              rendu: (l) => (
                <span className={l.publication === 'Publié' ? 'font-semibold text-amber-700' : ''}>
                  {l.admis}
                </span>
              ),
            },
            { cle: 'ajournes', titre: 'Ajournés' },
            {
              cle: 'publication',
              titre: 'Publication',
              rendu: (l) => <Badge couleur={l.couleur}>{l.publication}</Badge>,
            },
          ]}
          lignes={lignes}
          cleLigne="niveau"
        />
      </Carte>
    </>
  )
}
