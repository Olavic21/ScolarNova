import useApi from '../../hooks/useApi'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import { Badge, DataTable, ErrorState, LoadingSpinner } from '../../components/ui'

export default function MonDossierPage({ vue = 'profil' }) {
  const { data: profil, loading, error, reload } = useApi('/api/profil')
  const { data: inscriptions } = useApi('/api/inscriptions/mes-inscriptions')
  const { data: niveaux } = useApi('/api/referentiel/niveaux')
  const { data: annees } = useApi('/api/annees')
  const { data: docs } = useApi('/api/documents')

  const fiche = profil?.fiche
  const titre = vue === 'parcours' ? 'Parcours académique' : vue === 'inscriptions' ? 'Mes inscriptions' : 'Profil personnel'

  return (
    <>
      <PageHeader titre={titre} sousTitre="Informations issues de votre dossier étudiant" />
      {loading && <div className="flex justify-center py-16"><LoadingSpinner /></div>}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && !error && (
        <div className="space-y-6">
          <Card title="Identité et informations personnelles">
            {fiche ? (
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Object.entries(fiche).map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs uppercase tracking-wide text-muted">{k.replace(/_/g, ' ')}</dt>
                    <dd className="mt-1 text-sm font-semibold text-navy">{v ?? '—'}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm text-muted">Aucune fiche étudiante n'est liée à votre compte.</p>
            )}
          </Card>

          {vue !== 'profil' && (
            <Card title="Historique des inscriptions" bodyClassName="p-0">
              <DataTable
                rows={inscriptions || []}
                emptyTitle="Aucune inscription"
                columns={[
                  { label: '#', key: 'id' },
                  { label: 'Année', render: (r) => annees?.find((a) => a.id === r.annee_id)?.code || `#${r.annee_id}` },
                  { label: 'Niveau', render: (r) => {
                    const n = niveaux?.find((x) => x.id === r.niveau_id)
                    return n ? `${n.code} — ${n.libelle}` : `#${r.niveau_id}`
                  } },
                  { label: 'Statut', key: 'statut', render: (r) => <Badge tone={r.statut === 'active' ? 'success' : 'neutral'}>{r.statut}</Badge> },
                ]}
              />
            </Card>
          )}

          {vue === 'profil' && (
            <Card title="Documents émis" bodyClassName="p-0">
              <DataTable
                rows={docs || []}
                emptyTitle="Aucun document"
                columns={[
                  { label: 'Numéro', key: 'numero' },
                  { label: 'Type', key: 'type' },
                  { label: 'Date', key: 'date_emission' },
                ]}
              />
            </Card>
          )}
        </div>
      )}
    </>
  )
}
