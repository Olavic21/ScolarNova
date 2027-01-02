import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import { documentsEtudiant } from '../../data/mock'

export default function MesDocuments() {
  const [message, setMessage] = useState('')

  return (
    <>
      <PageHeader
        chemin="Accueil / Mes documents académiques"
        titre="Mes documents académiques"
        sousTitre="Attestations, relevés et pièces de votre dossier"
        actions={
          <Bouton onClick={() => setMessage('Votre demande de document a été transmise au service de la scolarité.')}>
            Demander un document
          </Bouton>
        }
      />
      {message && <p className="mb-4 text-sm font-semibold text-ok">{message}</p>}

      <Carte>
        <Tableau
          colonnes={[
            { cle: 'nom', titre: 'Document' },
            { cle: 'date', titre: 'Date' },
            { cle: 'format', titre: 'Format' },
            { cle: 'statut', titre: 'Statut', rendu: (d) => <Badge>{d.statut}</Badge> },
            {
              cle: 'action',
              titre: 'Action',
              rendu: (d) =>
                d.lien ? (
                  <Link to={d.lien} className="font-semibold text-accent hover:underline">
                    Ouvrir
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="font-semibold text-accent hover:underline"
                    onClick={() => setMessage(`Dépôt de « ${d.nom} » : sélectionnez le fichier à envoyer.`)}
                  >
                    Déposer
                  </button>
                ),
            },
          ]}
          lignes={documentsEtudiant}
          cleLigne="nom"
        />
      </Carte>
    </>
  )
}
