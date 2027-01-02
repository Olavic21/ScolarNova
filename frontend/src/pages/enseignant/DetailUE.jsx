import { useNavigate, useParams } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import StatCard from '../../components/StatCard'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import exporterCsv from '../../utils/exporterCsv'
import { trouverUE } from '../../data/mockEnseignant'

const couleursStatut = {
  'Clôturée': 'vert',
  'En cours': 'orange',
  'Planifié': 'vert',
}

export default function DetailUE() {
  const { code } = useParams()
  const navigate = useNavigate()
  // Code inconnu : on retombe sur UE-ITT2-04 (Réseaux informatiques)
  const { ue, detail } = trouverUE(code)

  const exporter = () =>
    exporterCsv(`evaluations-${ue.code}.csv`, [
      ['Évaluation', 'Date', 'Coefficient', 'Saisie', 'Statut'],
      ...detail.evaluations.map((e) => [e.evaluation, e.date, e.coefficient, e.saisie, e.statut]),
    ])

  return (
    <>
      <PageHeader
        chemin={`Accueil / Mes UE / ${ue.code}`}
        titre={ue.intitule}
        sousTitre={`${ue.code} · ${ue.niveau} · ${ue.credits} crédits · ${detail.semestre}`}
        actions={
          <>
            <Bouton secondaire onClick={exporter}>Exporter</Bouton>
            <Bouton onClick={() => navigate('/enseignant/saisie-notes')}>Saisir les notes</Bouton>
          </>
        }
      />

      <div className="mb-5 grid grid-cols-4 gap-4">
        <StatCard titre="Étudiants" valeur={detail.etudiants} detail={`${detail.classes} classes`} />
        <StatCard titre="Évaluations" valeur={detail.evaluations.length} detail={detail.semestre} />
        <StatCard titre="Moyenne de l'UE" valeur={detail.moyenne} detail="Sur 20" />
        <StatCard titre="Taux de réussite" valeur={detail.reussite} detail={detail.evolution} />
      </div>

      <Carte>
        <Tableau
          colonnes={[
            { cle: 'evaluation', titre: 'Évaluation' },
            { cle: 'date', titre: 'Date' },
            { cle: 'coefficient', titre: 'Coefficient' },
            { cle: 'saisie', titre: 'Saisie' },
            {
              cle: 'statut',
              titre: 'Statut',
              rendu: (l) => <Badge couleur={couleursStatut[l.statut] || 'gris'}>{l.statut}</Badge>,
            },
          ]}
          lignes={detail.evaluations}
          cleLigne={(l) => `${l.evaluation}-${l.date}`}
        />
      </Carte>
    </>
  )
}
