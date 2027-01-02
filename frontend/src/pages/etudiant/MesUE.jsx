import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import exporterCsv from '../../utils/exporterCsv'
import { ueEtudiant } from '../../data/mock'

export default function MesUE() {
  const exporter = () =>
    exporterCsv('mes-ue.csv', [
      ['Code UE', 'Intitulé', 'Crédits', 'Enseignant', 'Statut'],
      ...ueEtudiant.map((u) => [u.code, u.intitule, u.credits, u.enseignant, u.statut]),
    ])

  return (
    <>
      <PageHeader
        chemin="Accueil / Mes unités d'enseignement"
        titre="Mes unités d'enseignement"
        sousTitre="6 UE pour le semestre 1 et 2 — ITT1"
        actions={<Bouton secondaire onClick={exporter}>Exporter la liste</Bouton>}
      />
      <Carte>
        <Tableau
          colonnes={[
            {
              cle: 'code',
              titre: 'Code UE',
              rendu: (u) => (
                <Link to="/etudiant/mes-ue/matieres" className="font-bold text-accent hover:underline">
                  {u.code}
                </Link>
              ),
            },
            { cle: 'intitule', titre: 'Intitulé' },
            { cle: 'credits', titre: 'Crédits' },
            { cle: 'enseignant', titre: 'Enseignant' },
            { cle: 'statut', titre: 'Statut', rendu: (u) => <Badge>{u.statut}</Badge> },
          ]}
          lignes={ueEtudiant}
          cleLigne="code"
        />
        <div className="mt-4">
          <Link to="/etudiant/mes-ue/matieres" className="text-sm font-bold text-accent hover:underline">
            Voir le détail des matières →
          </Link>
        </div>
      </Carte>
    </>
  )
}
