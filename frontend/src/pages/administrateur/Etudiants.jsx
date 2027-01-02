import { Link, useNavigate } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import StatCard from '../../components/StatCard'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import exporterCsv from '../../utils/exporterCsv'
import { statsEtudiants, etudiants, teinteStatut } from '../../data/mockAdmin'

export default function Etudiants() {
  const navigate = useNavigate()

  const exporter = () =>
    exporterCsv('etudiants.csv', [
      ['Matricule', 'Nom & Prénom', 'Cursus', 'Niveau', 'Filière', 'Statut'],
      ...etudiants.map((e) => [e.matricule, e.nom, e.cursus, e.niveau, e.filiere, e.statut]),
    ])

  return (
    <>
      <PageHeader
        chemin="Accueil / Gestion des étudiants"
        titre="Gestion des étudiants"
        sousTitre="2 847 étudiants · 2025 – 2026"
        actions={
          <>
            <Bouton secondaire onClick={() => navigate('/administrateur/etudiants/inscription')}>
              Inscrire un étudiant
            </Bouton>
            <Bouton secondaire onClick={exporter}>
              Exporter (CSV)
            </Bouton>
            <Bouton onClick={() => navigate('/administrateur/etudiants/nouveau')}>Nouvel étudiant</Bouton>
          </>
        }
      />

      <div className="mb-5 grid grid-cols-4 gap-4">
        {statsEtudiants.map((s) => (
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
                  to={`/administrateur/etudiants/${e.matricule}`}
                  className="font-bold text-accent hover:underline"
                >
                  {e.matricule}
                </Link>
              ),
            },
            { cle: 'nom', titre: 'Nom & Prénom' },
            { cle: 'cursus', titre: 'Cursus' },
            { cle: 'niveau', titre: 'Niveau' },
            { cle: 'filiere', titre: 'Filière' },
            {
              cle: 'statut',
              titre: 'Statut',
              rendu: (e) => <Badge couleur={teinteStatut(e.statut)}>{e.statut}</Badge>,
            },
          ]}
          lignes={etudiants}
          cleLigne="matricule"
        />
      </Carte>
    </>
  )
}
