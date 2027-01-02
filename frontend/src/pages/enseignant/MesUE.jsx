import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Tableau from '../../components/Tableau'
import exporterCsv from '../../utils/exporterCsv'
import { uesEnseignant } from '../../data/mockEnseignant'

export default function MesUE() {
  const exporter = () =>
    exporterCsv('mes-ue.csv', [
      ['Code UE', 'Intitulé', 'Cursus', 'Niveau', 'Crédits', 'Heures prévues', 'Classes'],
      ...uesEnseignant.map((u) => [u.code, u.intitule, u.cursus, u.niveau, u.credits, u.heures, u.classes]),
    ])

  return (
    <>
      <PageHeader
        chemin="Accueil / Mes unités d'enseignement"
        titre="Mes unités d'enseignement"
        sousTitre={`${uesEnseignant.length} UE affectées pour 2025 – 2026`}
        actions={<Bouton secondaire onClick={exporter}>Exporter la liste</Bouton>}
      />
      <Carte>
        <Tableau
          colonnes={[
            {
              cle: 'code',
              titre: 'Code UE',
              rendu: (u) => (
                <Link to={`/enseignant/mes-ue/${u.code}`} className="font-bold text-accent hover:underline">
                  {u.code}
                </Link>
              ),
            },
            { cle: 'intitule', titre: 'Intitulé' },
            { cle: 'cursus', titre: 'Cursus' },
            { cle: 'niveau', titre: 'Niveau' },
            { cle: 'credits', titre: 'Crédits' },
            { cle: 'heures', titre: 'Heures prévues' },
            { cle: 'classes', titre: 'Classes' },
          ]}
          lignes={uesEnseignant}
          cleLigne="code"
        />
      </Carte>
    </>
  )
}
