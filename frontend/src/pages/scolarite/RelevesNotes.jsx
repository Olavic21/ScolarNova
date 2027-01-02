import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Tableau from '../../components/Tableau'
import { relevesNotes } from '../../data/mockScolarite'

const dateDuJour = '04/12/2026'

export default function RelevesNotes() {
  const [lignes, setLignes] = useState(relevesNotes)
  const [message, setMessage] = useState('')

  const genererSerie = () => {
    const manquants = lignes.filter((l) => l.format === '—').length
    if (manquants === 0) {
      return setMessage('Tous les relevés de notes du semestre 1 sont déjà générés.')
    }
    setLignes(
      lignes.map((l) => (l.format === '—' ? { ...l, format: 'PDF', genereLe: dateDuJour } : l)),
    )
    setMessage(
      manquants > 1
        ? `Série de relevés générée : ${manquants} relevés produits.`
        : `Série de relevés générée : ${manquants} relevé produit.`,
    )
  }

  const agir = (l) => {
    if (l.format === '—') {
      setLignes(
        lignes.map((x) => (x.matricule === l.matricule ? { ...x, format: 'PDF', genereLe: dateDuJour } : x)),
      )
      setMessage(`Relevé de notes généré pour ${l.nom} (${l.matricule}).`)
    } else {
      setMessage(`Téléchargement du relevé de notes de ${l.nom} (${l.matricule}).`)
    }
  }

  return (
    <>
      <PageHeader
        chemin="Accueil / Relevés de notes"
        titre="Gestion des relevés de notes"
        sousTitre={
          <>
            Relevés disponibles pour le semestre 1 ·{' '}
            <Link
              to="/scolarite/releves-attestations/attestations"
              className="font-semibold text-accent hover:underline"
            >
              Attestations de réussite
            </Link>
          </>
        }
        actions={<Bouton onClick={genererSerie}>Générer la série</Bouton>}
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
            { cle: 'niveau', titre: 'Niveau' },
            { cle: 'format', titre: 'Format' },
            { cle: 'genereLe', titre: 'Généré le' },
            {
              cle: 'action',
              titre: 'Action',
              rendu: (l) => (
                <button
                  type="button"
                  onClick={() => agir(l)}
                  className="font-semibold text-slate-700 hover:text-accent hover:underline"
                >
                  {l.format === '—' ? 'Générer' : 'Télécharger'}
                </button>
              ),
            },
          ]}
          lignes={lignes}
          cleLigne="matricule"
        />
      </Carte>
    </>
  )
}
