import { useState } from 'react'
import useApi from '../../hooks/useApi'
import useDebounce from '../../hooks/useDebounce'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import { Badge, DataTable, ErrorState, LoadingSpinner, Pagination, SearchBar } from '../../components/ui'
import { formatDateTime } from '../../utils/format'

export default function JournalPage() {
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const debounced = useDebounce(q)
  const { data, loading, error, reload } = useApi(
    `/api/audit?page=${page}&size=20${debounced.length >= 2 ? `&q=${encodeURIComponent(debounced)}` : ''}`,
    { deps: [debounced, page] }
  )

  return (
    <>
      <PageHeader titre="Journal des opérations" sousTitre="Traçabilité des actions sensibles (auteur et date)" />
      <Card bodyClassName="p-0">
        <div className="p-4"><SearchBar value={q} onChange={(v) => { setQ(v); setPage(1) }} placeholder="Filtrer par action ou auteur…" className="max-w-sm" /></div>
        {loading && <div className="flex justify-center py-12"><LoadingSpinner /></div>}
        {error && <ErrorState message={error} onRetry={reload} />}
        {!loading && !error && (
          <>
            <DataTable
              rows={data?.items || []}
              emptyTitle="Aucune opération enregistrée"
              columns={[
                { label: 'Date', key: 'cree_le', render: (r) => formatDateTime(r.cree_le) },
                { label: 'Auteur', key: 'auteur', render: (r) => <span className="font-semibold text-navy">{r.auteur}</span> },
                { label: 'Action', key: 'action', render: (r) => <Badge tone="royal">{r.action}</Badge> },
                { label: 'Ressource', key: 'ressource', render: (r) => `${r.ressource}${r.ressource_id ? ` #${r.ressource_id}` : ''}` },
                { label: 'Détails', key: 'details', render: (r) => r.details ? <code className="text-xs text-muted">{JSON.stringify(r.details)}</code> : '—' },
              ]}
            />
            <Pagination
              page={data?.page || 1}
              pages={data?.pages || 0}
              total={data?.total || 0}
              size={data?.size || 20}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>
    </>
  )
}
