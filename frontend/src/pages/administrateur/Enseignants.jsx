import { Link, useNavigate } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import StatCard from '../../components/StatCard'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import exporterCsv from '../../utils/exporterCsv'
import { statsEnseignants, enseignants, teinteStatut } from '../../data/mockAdmin'

export default function Enseignants() {
  const navigate = useNavigate()

  const exporter = () =>
    exporterCsv('enseignants.csv', [
      ['Matricule', 'Nom & Prénom', 'Grade', 'Spécialité', 'UE affectées', 'Statut'],
      ...enseignants.map((e) => [e.matricule, e.nom, e.grade, e.specialite, e.ueAffectees, e.statut]),
    ])

  return (
    <>
      <PageHeader
        chemin="Accueil / Gestion des enseignants"
        titre="Gestion des enseignants"
        sousTitre="124 enseignants · 2025 – 2026"
        actions={
          <>
            <Bouton secondaire onClick={exporter}>
              Exporter (CSV)
            </Bouton>
            <Bouton onClick={() => navigate('/administrateur/enseignants/nouveau')}>
              Nouvel enseignant
            </Bouton>
          </>
        }
      />

      <div className="mb-5 grid grid-cols-4 gap-4">
        {statsEnseignants.map((s) => (
          <StatCard
            key={s.titre}
            titre={s.titre}
            valeur={s.valeur}
            detail={s.detail}
            couleurDetail={s.couleurDetail}
          />
        ))}
      </div>

      <Carte>
        <Tableau
          colonnes={[
            {
              cle: 'matricule',
              titre: 'Matricule',
              rendu: (e) => (
                <Link
                  to={`/administrateur/enseignants/${e.matricule}`}
                  className="font-bold text-accent hover:underline"
                >
                  {e.matricule}
                </Link>
              ),
            },
            {
              cle: 'nom',
              titre: 'Nom & Prénom',
              rendu: (e) => (
                <Link
                  to={`/administrateur/enseignants/${e.matricule}`}
                  className="font-bold text-accent hover:underline"
                >
                  {e.nom}
                </Link>
              ),
            },
            { cle: 'grade', titre: 'Grade' },
            { cle: 'specialite', titre: 'Spécialité' },
            { cle: 'ueAffectees', titre: 'UE affectées' },
            {
              cle: 'statut',
              titre: 'Statut',
              rendu: (e) => <Badge couleur={teinteStatut(e.statut)}>{e.statut}</Badge>,
            },
          ]}
          lignes={enseignants}
          cleLigne="matricule"
        />
      </Carte>
    </>
  )
}
