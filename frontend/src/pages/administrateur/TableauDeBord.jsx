import { Link, useNavigate } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import StatCard from '../../components/StatCard'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import {
  indicateursAdmin,
  dossiersATraiter,
  calendrierPublication,
  accesRapides,
  teinteStatut,
} from '../../data/mockAdmin'

export default function TableauDeBord() {
  const navigate = useNavigate()
  const indicateurs = indicateursAdmin

  return (
    <>
      <PageHeader
        chemin="Accueil / Tableau de bord"
        titre="Bienvenue, Administrateur"
        sousTitre="Vue d'ensemble de l'établissement — 2025 – 2026"
        actions={
          <>
            <Bouton secondaire onClick={() => navigate('/administrateur/statistiques')}>
              Voir les statistiques
            </Bouton>
            <Bouton onClick={() => navigate('/administrateur/etudiants')}>Gérer les étudiants</Bouton>
          </>
        }
      />

      <div className="mb-5 grid grid-cols-4 gap-4">
        <StatCard
          titre="Étudiants inscrits"
          valeur={indicateurs.etudiantsInscrits.valeur}
          detail={indicateurs.etudiantsInscrits.detail}
        />
        <StatCard
          titre="Enseignants"
          valeur={indicateurs.enseignants.valeur}
          detail={indicateurs.enseignants.detail}
        />
        <StatCard
          titre="Dossiers en attente"
          valeur={indicateurs.dossiersEnAttente.valeur}
          detail={indicateurs.dossiersEnAttente.detail}
          couleurDetail="text-amber-700"
        />
        <StatCard
          titre="Taux de réussite"
          valeur={indicateurs.tauxReussite.valeur}
          detail={indicateurs.tauxReussite.detail}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Carte titre="Dossiers à traiter">
          <Tableau
            colonnes={[
              {
                cle: 'matricule',
                titre: 'Matricule',
                rendu: (d) => (
                  <Link
                    to={`/administrateur/etudiants/${d.matricule}`}
                    className="font-bold text-accent hover:underline"
                  >
                    {d.matricule}
                  </Link>
                ),
              },
              { cle: 'nom', titre: 'Nom' },
              { cle: 'niveau', titre: 'Niveau' },
              { cle: 'soumisLe', titre: 'Soumis le' },
              {
                cle: 'statut',
                titre: 'Statut',
                rendu: (d) => <Badge couleur={teinteStatut(d.statut)}>{d.statut}</Badge>,
              },
            ]}
            lignes={dossiersATraiter}
            cleLigne="matricule"
          />
          <Link
            to="/administrateur/etudiants"
            className="mt-4 inline-block text-sm font-bold text-accent hover:underline"
          >
            Voir tous les étudiants →
          </Link>
        </Carte>

        <Carte titre="Calendrier de publication">
          <Tableau
            colonnes={[
              { cle: 'niveau', titre: 'Niveau' },
              { cle: 'deliberation', titre: 'Délibération' },
              { cle: 'publication', titre: 'Publication' },
            ]}
            lignes={calendrierPublication}
            cleLigne="niveau"
          />
          <Link
            to="/administrateur/statistiques"
            className="mt-4 inline-block text-sm font-bold text-accent hover:underline"
          >
            Consulter les statistiques →
          </Link>
        </Carte>
      </div>

      <Carte titre="Accès rapides" className="mt-5">
        <div className="flex flex-wrap gap-3">
          {accesRapides.map((a) => (
            <Link
              key={a.chemin}
              to={a.chemin}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-marine hover:bg-slate-50"
            >
              {a.label}
            </Link>
          ))}
        </div>
      </Carte>
    </>
  )
}
