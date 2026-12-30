import { useMemo } from 'react'
import useApi from '../../hooks/useApi'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import { Badge, DataTable, ErrorState, LoadingSpinner, StatCard } from '../../components/ui'

export default function ConsultationNotesPage({ vue = 'notes' }) {
  const { data: notes, loading, error, reload } = useApi('/api/notes/mes-notes')
  const { data: inscriptions } = useApi('/api/inscriptions/mes-inscriptions')
  const { data: ues } = useApi('/api/ues')
  const { data: resultats } = useApi('/api/dataset/resultats')

  /* RG-11 : l'étudiant voit uniquement ses notes publiées, renvoyées par le Backend */
  const lignes = useMemo(() => (notes || []).map((n) => {
    const ue = (ues || []).find((u) => u.id === n.ue_id)
    const ins = (inscriptions || []).find((i) => i.id === n.inscription_id)
    return {
      ...n,
      ue_code: ue?.code || `#${n.ue_id}`,
      ue_libelle: ue?.libelle || '—',
      credits: ue?.credits ?? 0,
      annee_id: ins?.annee_id,
      valide: n.valeur >= 10,
    }
  }), [notes, ues, inscriptions])

  const totalCredits = lignes.reduce((s, l) => s + l.credits, 0)
  const creditsValides = lignes.filter((l) => l.valide).reduce((s, l) => s + l.credits, 0)
  const moyenne = totalCredits
    ? (lignes.reduce((s, l) => s + l.valeur * l.credits, 0) / totalCredits).toFixed(2)
    : lignes.length
      ? (lignes.reduce((s, l) => s + l.valeur, 0) / lignes.length).toFixed(2)
      : '—'

  const titre = vue === 'moyennes' ? 'Moyennes et décisions'
    : vue === 'resultats' ? 'Résultats semestriels'
    : vue === 'mes-ue' ? 'Mes unités d’enseignement'
    : 'Consultation des notes'

  return (
    <>
      <PageHeader titre={titre} sousTitre="Notes publiées et situation académique" />
      {loading && <div className="flex justify-center py-16"><LoadingSpinner /></div>}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && !error && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Notes publiées" value={lignes.length} accent />
            <StatCard label="Moyenne pondérée" value={moyenne === '—' ? '—' : `${moyenne} / 20`} />
            <StatCard label="Crédits validés" value={totalCredits ? `${creditsValides} / ${totalCredits}` : '—'} hint="Seuil de validation : 10/20" />
            <StatCard label="Inscriptions" value={(inscriptions || []).length} />
          </div>

          <Card title="Détail des notes publiées" subtitle="Seules les notes validées par la scolarité sont visibles">
            <DataTable
              rows={lignes}
              emptyTitle="Aucune note publiée"
              emptyDescription="Vos notes apparaîtront ici dès leur publication par la scolarité."
              columns={[
                { label: 'UE', key: 'ue_code', render: (r) => <span className="font-semibold text-navy">{r.ue_code}</span> },
                { label: 'Intitulé', key: 'ue_libelle' },
                { label: 'Crédits', key: 'credits' },
                { label: 'Note /20', key: 'valeur', render: (r) => <span className="text-base font-bold text-navy">{r.valeur}</span> },
                { label: 'Validation', render: (r) => <Badge tone={r.valide ? 'success' : 'danger'}>{r.valide ? 'Validée' : 'Non validée'}</Badge> },
                { label: 'Statut', key: 'statut', render: (r) => <Badge tone="navy">{r.statut}</Badge> },
              ]}
            />
          </Card>
          <Card title="Résultats semestriels" bodyClassName="p-0">
            <DataTable
              rows={resultats || []}
              emptyTitle="Aucun résultat semestriel"
              columns={[
                { label: 'Semestre', key: 'semestre' },
                { label: 'Moyenne', key: 'moyenne', render: (r) => `${r.moyenne} / 20` },
                { label: 'Décision', key: 'decision' },
                { label: 'Crédits', render: (r) => `${r.credits_obtenus || 0} / ${r.credits_total || 0}` },
              ]}
            />
          </Card>
        </div>
      )}
    </>
  )
}
