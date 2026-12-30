import { useState } from 'react'
import useApi from '../../hooks/useApi'
import { api } from '../../services/api'
import { useToast } from '../../contexts/ToastContext'
import { useAuth } from '../../contexts/AuthContext'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import { Badge, Button, EmptyState, ErrorState, LoadingSpinner, Tabs } from '../../components/ui'
import { formatDateTime } from '../../utils/format'

const TONES = { notes: 'royal', documents: 'gold', inscriptions: 'success', systeme: 'neutral' }

export default function NotificationsPage() {
  const { user } = useAuth()
  const toast = useToast()
  const { data, loading, error, reload } = useApi('/api/notifications/mes-notifications')
  const [tab, setTab] = useState('toutes')

  const items = Array.isArray(data) ? data : []
  const nonLues = items.filter((n) => !n.lue)
  const display = tab === 'non-lues' ? nonLues : tab === 'historique' ? items.filter((n) => n.lue) : items

  const marquer = async (id) => {
    try {
      await api.post(`/api/notifications/${id}/lue`)
      window.dispatchEvent(new Event('sigis:notifications-changed'))
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const toutLire = async () => {
    try {
      const res = await api.post('/api/notifications/tout-lire')
      toast.success(`${res.mises_a_jour} notification(s) marquée(s) comme lue(s).`)
      window.dispatchEvent(new Event('sigis:notifications-changed'))
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <>
      <PageHeader
        titre="Notifications"
        sousTitre={`Messages adressés à ${user?.username}`}
        actions={nonLues.length > 0 && <Button variant="secondary" size="sm" onClick={toutLire}>Tout marquer comme lu</Button>}
      />
      <Card bodyClassName="p-0">
        <div className="px-4 pt-3">
          <Tabs
            active={tab}
            onChange={setTab}
            tabs={[
              { id: 'toutes', label: 'Toutes', count: items.length },
              { id: 'non-lues', label: 'Non lues', count: nonLues.length },
              { id: 'historique', label: 'Historique' },
            ]}
          />
        </div>
        {loading && <div className="flex justify-center py-12"><LoadingSpinner /></div>}
        {error && <ErrorState message={error} onRetry={reload} />}
        {!loading && !error && (display.length === 0
          ? <EmptyState title="Aucune notification" description="Vous êtes à jour." />
          : <div className="divide-y divide-line">
              {display.map((n) => (
                <div key={n.id} className={`flex flex-wrap items-start justify-between gap-3 px-5 py-4 ${n.lue ? '' : 'bg-blue-50/40'}`}>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-navy">{n.titre}</span>
                      <Badge tone={TONES[n.categorie] || 'neutral'}>{n.categorie}</Badge>
                      {!n.lue && <Badge tone="royal">Nouveau</Badge>}
                    </div>
                    <p className="mt-1 text-sm text-ink">{n.message}</p>
                    <p className="mt-1 text-xs text-muted">{formatDateTime(n.cree_le)}</p>
                  </div>
                  {!n.lue && <Button size="sm" variant="secondary" onClick={() => marquer(n.id)}>Marquer comme lu</Button>}
                </div>
              ))}
            </div>)}
      </Card>
    </>
  )
}
