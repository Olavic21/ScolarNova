import { Link, useNavigate } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import StatCard from '../../components/StatCard'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import { indicateursScolarite, dossiersATraiter, calendrierPublication } from '../../data/mockScolarite'

export default function TableauDeBord() {
  const navigate = useNavigate()

  return (
    <>
      <PageHeader
        chemin="Accueil / Tableau de bord"
        titre="Bienvenue, Scolarité"
        sousTitre="Voici l'état des dossiers et des publications — 2025 – 2026"
        actions={<Bouton onClick={() => navigate('/scolarite/inscriptions')}>Nouvelle inscription</Bouton>}
      />

      <div className="mb-5 grid grid-cols-4 gap-4">
        {indicateursScolarite.map((s) => (
          <StatCard key={s.titre} titre={s.titre} valeur={s.valeur} detail={s.detail} couleurDetail={s.couleurDetail} />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Carte titre="Dossiers à traiter">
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
              { cle: 'soumisLe', titre: 'Soumis le' },
              {
                cle: 'statut',
                titre: 'Statut',
                rendu: (l) => <Badge couleur={l.couleur}>{l.statut}</Badge>,
              },
            ]}
            lignes={dossiersATraiter}
            cleLigne="matricule"
          />
        </Carte>

        <Carte titre="Calendrier de publication">
          <Tableau
            colonnes={[
              { cle: 'niveau', titre: 'Niveau' },
              { cle: 'deliberation', titre: 'Délibération' },
              {
                cle: 'publication',
                titre: 'Publication',
                rendu: (l) => <Badge couleur={l.couleur}>{l.publication}</Badge>,
              },
            ]}
            lignes={calendrierPublication}
            cleLigne="niveau"
          />
        </Carte>
      </div>
    </>
  )
}
