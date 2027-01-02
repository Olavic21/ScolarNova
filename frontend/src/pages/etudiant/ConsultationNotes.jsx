import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import exporterCsv from '../../utils/exporterCsv'
import { notesEtudiant } from '../../data/mock'

const virgule = (n) => n.toFixed(1).replace('.', ',')

export default function ConsultationNotes() {
  const exporter = () =>
    exporterCsv('mes-notes.csv', [
      ['Date', 'UE', 'Évaluation', 'Coefficient', 'Note /20'],
      ...notesEtudiant.map((n) => [n.date, n.ue, n.evaluation, n.coefficient, n.note === null ? 'En attente' : virgule(n.note)]),
    ])

  return (
    <>
      <PageHeader
        chemin="Accueil / Consultation des notes"
        titre="Consultation des notes"
        sousTitre="Notes publiées pour le semestre 1"
        actions={<Bouton secondaire onClick={exporter}>Exporter</Bouton>}
      />
      <Carte>
        <Tableau
          colonnes={[
            { cle: 'date', titre: 'Date' },
            { cle: 'ue', titre: 'UE' },
            { cle: 'evaluation', titre: 'Évaluation' },
            { cle: 'coefficient', titre: 'Coefficient' },
            {
              cle: 'note',
              titre: 'Note /20',
              rendu: (n) =>
                n.note === null ? (
                  <Badge couleur="orange">En attente</Badge>
                ) : (
                  <span className="font-bold text-slate-800">{virgule(n.note)}</span>
                ),
            },
          ]}
          lignes={notesEtudiant}
          cleLigne={(n) => `${n.date}-${n.evaluation}`}
        />
      </Carte>
    </>
  )
}
