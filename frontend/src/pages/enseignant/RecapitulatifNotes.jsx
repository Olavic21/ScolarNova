import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import StatCard from '../../components/StatCard'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import exporterCsv from '../../utils/exporterCsv'
import { recapitulatifNotes } from '../../data/mockEnseignant'

const couleursStatut = {
  'Clôturée': 'vert',
  'En cours': 'orange',
}

export default function RecapitulatifNotes() {
  const r = recapitulatifNotes
  const [message, setMessage] = useState('')

  const exporter = () =>
    exporterCsv('recapitulatif-notes.csv', [
      ['Évaluation', 'Saisies', 'Moyenne', 'Écart-type', 'Statut'],
      ...r.evaluations.map((e) => [e.evaluation, e.saisies, e.moyenne, e.ecartType, e.statut]),
    ])

  return (
    <>
      <PageHeader
        chemin="Accueil / Récapitulatif des notes"
        titre="Récapitulatif des notes"
        sousTitre={`${r.ue} · ${r.classe} · ${r.semestre}`}
        actions={
          <>
            <Bouton secondaire onClick={exporter}>Exporter</Bouton>
            <Bouton onClick={() => setMessage('Récapitulatif validé et transmis à la scolarité.')}>
              Valider le récapitulatif
            </Bouton>
          </>
        }
      />

      {message && (
        <p role="status" className="mb-4 text-sm font-semibold text-ok">
          {message}
        </p>
      )}

      <div className="mb-5 grid grid-cols-4 gap-4">
        <StatCard titre="Notes saisies" valeur={r.notesSaisies} detail={r.tauxSaisie} />
        <StatCard titre="Moyenne de la classe" valeur={r.moyenne} detail="Sur 20" />
        <StatCard titre="Plus haute note" valeur={r.plusHaute} detail={r.plusHauteNom} />
        <StatCard titre="Notes < 10" valeur={r.sousDix} detail={r.partSousDix} couleurDetail="text-amber-700" />
      </div>

      <Carte>
        <Tableau
          colonnes={[
            { cle: 'evaluation', titre: 'Évaluation' },
            { cle: 'saisies', titre: 'Saisies' },
            { cle: 'moyenne', titre: 'Moyenne' },
            { cle: 'ecartType', titre: 'Écart-type' },
            {
              cle: 'statut',
              titre: 'Statut',
              rendu: (l) => <Badge couleur={couleursStatut[l.statut] || 'gris'}>{l.statut}</Badge>,
            },
          ]}
          lignes={r.evaluations}
          cleLigne="evaluation"
        />
      </Carte>
    </>
  )
}
