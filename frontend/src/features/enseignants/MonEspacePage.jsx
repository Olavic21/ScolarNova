import useApi from '../../hooks/useApi'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import { Badge, DataTable, ErrorState, LoadingSpinner } from '../../components/ui'

export default function MonEspacePage({ vue = 'profil' }) {
  const { data: profil, loading, error, reload } = useApi('/api/profil')
  const { data: ues } = useApi('/api/enseignant/ues')
  const { data: classes } = useApi('/api/enseignant/classes')
  const { data: notes } = useApi('/api/notes/mes-ues')

  const titre = vue === 'ues' ? 'Mes unités d’enseignement'
    : vue === 'classes' ? 'Mes classes'
    : vue === 'historique' ? 'Historique des évaluations'
    : 'Mon profil'

  const uesLabel = (id) => {
    const u = (ues || []).find((x) => x.ue_id === id)
    return u ? `${u.code} — ${u.libelle}` : `#${id}`
  }

  return (
    <>
      <PageHeader titre={titre} sousTitre="Données liées à vos affectations" />
      {loading && <div className="flex justify-center py-16"><LoadingSpinner /></div>}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && !error && (
        <div className="space-y-6">
          {vue === 'profil' && (
            <Card title="Fiche enseignant">
              {profil?.fiche ? (
                <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {Object.entries(profil.fiche).map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-xs uppercase tracking-wide text-muted">{k.replace(/_/g, ' ')}</dt>
                      <dd className="mt-1 text-sm font-semibold text-navy">{v ?? '—'}</dd>
                    </div>
                  ))}
                </dl>
              ) : <p className="text-sm text-muted">Aucune fiche enseignant n'est liée à votre compte.</p>}
            </Card>
          )}

          {(vue === 'ues' || vue === 'profil') && (
            <Card title="Unités d'enseignement affectées" bodyClassName="p-0">
              <DataTable
                rows={ues || []}
                emptyTitle="Aucune affectation"
                columns={[
                  { label: 'Code', key: 'code', render: (r) => <span className="font-semibold text-royal-600">{r.code}</span> },
                  { label: 'Libellé', key: 'libelle' },
                  { label: 'Niveau', key: 'niveau_code' },
                  { label: 'Année', key: 'annee_code' },
                  { label: 'Crédits', key: 'credits' },
                  { label: 'Effectif', key: 'effectif' },
                  { label: 'Notes saisies', key: 'notes_saisies' },
                ]}
              />
            </Card>
          )}

          {vue === 'classes' && (
            <Card title="Classes et groupes" bodyClassName="p-0">
              <DataTable
                rows={classes || []}
                emptyTitle="Aucune classe"
                columns={[
                  { label: 'Groupe', key: 'groupe', render: (r) => <span className="font-semibold text-navy">{r.groupe}</span> },
                  { label: 'UE', key: 'ue_code' },
                  { label: 'Niveau', key: 'niveau_code' },
                  { label: 'Année', key: 'annee_code' },
                  { label: 'Effectif', key: 'effectif' },
                ]}
              />
            </Card>
          )}

          {(vue === 'historique' || vue === 'moyennes') && (
            <Card title="Évaluations saisies" bodyClassName="p-0">
              <DataTable
                rows={notes || []}
                emptyTitle="Aucune note saisie"
                columns={[
                  { label: '#', key: 'id' },
                  { label: 'Inscription #', key: 'inscription_id' },
                  { label: 'UE', render: (r) => uesLabel(r.ue_id) },
                  { label: 'Valeur', key: 'valeur', render: (r) => <span className="font-bold">{r.valeur}</span> },
                  { label: 'Statut', key: 'statut', render: (r) => <Badge tone={r.statut === 'brouillon' ? 'gold' : 'success'}>{r.statut}</Badge> },
                ]}
              />
            </Card>
          )}
        </div>
      )}
    </>
  )
}
