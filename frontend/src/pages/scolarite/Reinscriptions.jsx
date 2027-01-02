import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import StatCard from '../../components/StatCard'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import { reinscriptions } from '../../data/mockScolarite'

export default function Reinscriptions() {
  const [message, setMessage] = useState('')

  return (
    <>
      <PageHeader
        chemin="Accueil / Réinscriptions"
        titre="Gestion des réinscriptions"
        sousTitre={reinscriptions.sousTitre}
        actions={
          <Bouton
            onClick={() =>
              setMessage(
                'Campagne de réinscription 2026 – 2027 lancée : les 1 214 étudiants éligibles ont été notifiés.',
              )
            }
          >
            Lancer la campagne
          </Bouton>
        }
      />

      {message && <p className="mb-3 text-sm font-semibold text-marine">{message}</p>}

      <div className="mb-5 grid grid-cols-4 gap-4">
        {reinscriptions.indicateurs.map((s) => (
          <StatCard key={s.titre} titre={s.titre} valeur={s.valeur} detail={s.detail} couleurDetail={s.couleurDetail} />
        ))}
      </div>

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
            { cle: 'niveauActuel', titre: 'Niveau actuel' },
            { cle: 'niveauSuivant', titre: 'Niveau suivant' },
            {
              cle: 'statut',
              titre: 'Statut',
              rendu: (l) => <Badge couleur={l.couleur}>{l.statut}</Badge>,
            },
          ]}
          lignes={reinscriptions.lignes}
          cleLigne="matricule"
        />
      </Carte>
    </>
  )
}
