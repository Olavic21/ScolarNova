import useApi from '../../hooks/useApi'
import { useAuth } from '../../contexts/AuthContext'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import { Badge, ErrorState, LoadingSpinner, StatCard } from '../../components/ui'
import { formatDateTime } from '../../utils/format'

function BarList({ items, empty = 'Aucune donnée enregistrée' }) {
  if (!items || items.length === 0) return <p className="py-6 text-center text-sm text-muted">{empty}</p>
  const max = Math.max(...items.map((i) => i.total || 0), 1)
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.code || item.label}>
          <div className="mb-1 flex justify-between text-xs">
            <span className="font-medium text-ink">{item.libelle || item.label || item.code}</span>
            <span className="font-semibold text-navy">{item.total}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-royal" style={{ width: `${(item.total / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi('/api/dashboard/stats')
  const c = data?.compteurs || {}

  return (
    <>
      <PageHeader
        titre="Tableau de bord"
        sousTitre={`Vue synthétique de votre espace · ${user?.username}`}
        chemin={[user?.role]}
      />

      {loading && <div className="flex justify-center py-16"><LoadingSpinner /></div>}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!loading && data && (
        <div className="space-y-6">
          {user.role === 'administrateur' || user.role === 'scolarite' ? (
            <>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <StatCard label="Étudiants actifs" value={c.etudiants} accent />
                <StatCard label="Enseignants actifs" value={c.enseignants} />
                <StatCard label="Personnel actif" value={c.personnel} />
                <StatCard label="Inscriptions actives" value={c.inscriptions} />
                <StatCard label="Unités d'enseignement" value={c.ues} />
                <StatCard label="Notes enregistrées" value={c.notes} hint={`Taux publié : ${data.academique?.taux_publication ?? 0} %`} />
                <StatCard label="Documents émis" value={c.documents} />
                <StatCard label="Notifications non lues" value={c.notifications_non_lues} />
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                <Card title="Répartition par niveau" subtitle="Inscriptions actives">
                  <BarList items={data.repartition?.par_niveau} />
                </Card>
                <Card title="Répartition par cursus" subtitle="Inscriptions actives">
                  <BarList items={data.repartition?.par_cursus} />
                </Card>
                <Card title="Répartition par filière" subtitle={data.repartition?.filiere_source}>
                  <BarList items={data.repartition?.par_filiere} />
                </Card>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <Card title="Statistiques académiques" subtitle={data.academique?.annee_active ? `Année ${data.academique.annee_active}` : undefined}>
                  <dl className="grid grid-cols-2 gap-4 text-sm">
                    <div><dt className="text-xs text-muted">Moyenne générale (notes publiées)</dt><dd className="mt-1 text-xl font-bold text-navy">{data.academique?.moyenne_generale ?? '—'} / 20</dd></div>
                    <div><dt className="text-xs text-muted">Affectations enseignants</dt><dd className="mt-1 text-xl font-bold text-navy">{data.academique?.affectations ?? 0}</dd></div>
                    <div className="col-span-2 flex flex-wrap gap-2 pt-2">
                      {Object.entries(data.academique?.notes_par_statut || {}).map(([statut, total]) => (
                        <Badge key={statut} tone={statut === 'publiee' ? 'success' : statut === 'brouillon' ? 'gold' : 'navy'}>
                          {statut} : {total}
                        </Badge>
                      ))}
                    </div>
                  </dl>
                </Card>
                <Card title="Activités récentes" subtitle="Opérations sensibles tracées" bodyClassName="p-0">
                  <div className="divide-y divide-line">
                    {(data.activites_recentes || []).length === 0 ? (
                      <p className="p-5 text-center text-sm text-muted">Aucune opération tracée pour le moment.</p>
                    ) : data.activites_recentes.map((a) => (
                      <div key={a.id} className="flex items-center justify-between gap-3 px-5 py-3 text-xs">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-navy">{a.action}</p>
                          <p className="text-muted">{a.auteur} · {a.ressource}{a.ressource_id ? ` #${a.ressource_id}` : ''}</p>
                        </div>
                        <span className="shrink-0 text-muted">{formatDateTime(a.cree_le)}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </>
          ) : user.role === 'enseignant' ? (
            <>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <StatCard label="Unités d'enseignement" value={c.ues} accent />
                <StatCard label="Étudiants concernés" value={c.etudiants} />
                <StatCard label="Notes saisies" value={c.notes_saisies} hint={`${c.notes_brouillons ?? 0} brouillons`} />
                <StatCard label="Créneaux publiés" value={c.creneaux_publies} />
              </div>
              <Card title="Notifications récentes" bodyClassName="p-0">
                {(data.notifications_recentes || []).length === 0 ? (
                  <p className="p-5 text-center text-sm text-muted">Aucune notification.</p>
                ) : data.notifications_recentes.map((n) => (
                  <div key={n.id} className="flex items-center justify-between border-b border-line px-5 py-3 text-sm last:border-0">
                    <div><span className="font-semibold text-navy">{n.titre}</span><span className="ml-2 text-muted">{n.message}</span></div>
                    {!n.lue && <Badge tone="royal">Non lue</Badge>}
                  </div>
                ))}
              </Card>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <StatCard label="Inscriptions" value={c.inscriptions} accent />
                <StatCard label="Notes publiées" value={c.notes_publiees} />
                <StatCard label="Moyenne" value={c.moyenne === null || c.moyenne === undefined ? '—' : `${c.moyenne} / 20`} />
                <StatCard label="Documents disponibles" value={c.documents} />
              </div>
              <Card title="Notifications récentes" bodyClassName="p-0">
                {(data.notifications_recentes || []).length === 0 ? (
                  <p className="p-5 text-center text-sm text-muted">Aucune notification.</p>
                ) : data.notifications_recentes.map((n) => (
                  <div key={n.id} className="flex items-center justify-between border-b border-line px-5 py-3 text-sm last:border-0">
                    <div><span className="font-semibold text-navy">{n.titre}</span><span className="ml-2 text-muted">{n.message}</span></div>
                    {!n.lue && <Badge tone="royal">Non lue</Badge>}
                  </div>
                ))}
              </Card>
            </>
          )}
        </div>
      )}
    </>
  )
}
