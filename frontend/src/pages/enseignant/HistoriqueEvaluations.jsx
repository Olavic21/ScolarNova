import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import exporterCsv from '../../utils/exporterCsv'
import { historiqueEvaluations } from '../../data/mockEnseignant'

const couleursStatut = {
  'Archivée': 'vert',
  'En cours': 'orange',
}

export default function HistoriqueEvaluations() {
  const exporter = () =>
    exporterCsv('historique-evaluations.csv', [
      ['Date', 'UE', 'Classe', 'Type', 'Notes', 'Statut'],
      ...historiqueEvaluations.map((e) => [e.date, e.ue, e.classe, e.type, e.notes, e.statut]),
    ])

  return (
    <>
      <PageHeader
        chemin="Accueil / Historique des évaluations"
        titre="Historique des évaluations"
        sousTitre="Toutes les évaluations saisies depuis 2024"
        actions={<Bouton secondaire onClick={exporter}>Exporter</Bouton>}
      />
      <Carte>
        <Tableau
          colonnes={[
            { cle: 'date', titre: 'Date' },
            { cle: 'ue', titre: 'UE' },
            { cle: 'classe', titre: 'Classe' },
            { cle: 'type', titre: 'Type' },
            { cle: 'notes', titre: 'Notes' },
            {
              cle: 'statut',
              titre: 'Statut',
              rendu: (l) => <Badge couleur={couleursStatut[l.statut] || 'gris'}>{l.statut}</Badge>,
            },
          ]}
          lignes={historiqueEvaluations}
          cleLigne={(l) => `${l.date}-${l.type}`}
        />
      </Carte>
    </>
  )
}
