import { useCallback, useEffect, useState } from 'react'
import { api } from '../../services/api'
import { useToast } from '../../contexts/ToastContext'
import { useAuth } from '../../contexts/AuthContext'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import { Badge, Button, DataTable, ErrorState, Input, LoadingSpinner, Modal, SearchBar, Select, Tabs } from '../../components/ui'

const ROLES = ['administrateur', 'scolarite', 'enseignant', 'etudiant', 'administratif']
const ROLES_GESTION = ROLES.filter((role) => role !== 'etudiant')

export default function UtilisateursPage() {
  const toast = useToast()
  const { user: current } = useAuth()
  const [tab, setTab] = useState('comptes')
  const [users, setUsers] = useState([])
  const [permissions, setPermissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [q, setQ] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ username: '', password: '', role: 'scolarite' })
  const [saving, setSaving] = useState(false)

  const charger = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [liste, roles] = await Promise.all([api.get('/api/users'), api.get('/api/users/roles')])
      setUsers(liste)
      setPermissions(roles)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { charger() }, [charger])

  const creer = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post('/api/users', form)
      toast.success(`Compte ${form.username} créé.`)
      setOpen(false)
      setForm({ username: '', password: '', role: 'scolarite' })
      charger()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const modifier = async (id, payload) => {
    try {
      await api.patch(`/api/users/${id}`, payload)
      toast.success('Compte mis à jour.')
      charger()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const filtres = users.filter((u) =>
    (!q || u.username.toLowerCase().includes(q.toLowerCase())) &&
    (!roleFilter || u.role === roleFilter)
  )

  return (
    <>
      <PageHeader
        titre="Comptes et rôles"
        sousTitre="Gestion des accès et matrice des permissions"
        actions={<Button size="sm" onClick={() => setOpen(true)}>+ Nouveau compte</Button>}
      />
      <Card bodyClassName="p-0">
        <div className="px-4 pt-3">
          <Tabs active={tab} onChange={setTab} tabs={[{ id: 'comptes', label: 'Comptes', count: users.length }, { id: 'roles', label: 'Rôles et permissions' }]} />
        </div>
        {loading && <div className="flex justify-center py-12"><LoadingSpinner /></div>}
        {error && <ErrorState message={error} onRetry={charger} />}
        {!loading && !error && tab === 'comptes' && (
          <>
            <div className="flex flex-wrap gap-3 p-4">
              <SearchBar value={q} onChange={setQ} placeholder="Rechercher un identifiant…" className="max-w-xs" />
              <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} placeholder="Tous les rôles"
                options={ROLES} className="max-w-48" />
            </div>
            <DataTable
              rows={filtres}
              columns={[
                { label: 'Identifiant', key: 'username', render: (r) => <span className="font-semibold text-navy">{r.username}</span> },
                { label: 'Rôle', key: 'role', render: (r) => <Badge tone="royal">{r.role}</Badge> },
                { label: 'Statut', key: 'actif', render: (r) => <Badge tone={r.actif ? 'success' : 'danger'}>{r.actif ? 'Actif' : 'Désactivé'}</Badge> },
                {
                  label: 'Actions',
                  render: (r) => (
                    <div className="flex flex-wrap gap-2">
                      <Select
                        aria-label={`Rôle de ${r.username}`}
                        value={r.role}
                        options={r.role === 'etudiant' ? ['etudiant'] : ROLES_GESTION}
                        disabled={r.id === current?.id || r.role === 'etudiant'}
                        onChange={(e) => modifier(r.id, { role: e.target.value })}
                        className="w-40"
                      />
                      <Button
                        size="sm"
                        variant={r.actif ? 'secondary' : 'primary'}
                        disabled={r.id === current?.id}
                        onClick={() => modifier(r.id, { actif: !r.actif })}
                      >
                        {r.actif ? 'Désactiver' : 'Activer'}
                      </Button>
                    </div>
                  ),
                },
              ]}
            />
          </>
        )}
        {!loading && !error && tab === 'roles' && (
          <div className="grid gap-4 p-5 md:grid-cols-2">
            {permissions.map((r) => (
              <div key={r.code} className="rounded-lg border border-line p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-navy">{r.code}</h3>
                  <Badge tone="gold">{r.permissions.length} permission(s)</Badge>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {r.permissions.map((p) => <Badge key={p} tone="neutral">{p}</Badge>)}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Créer un compte utilisateur"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Annuler</Button>
            <Button type="submit" form="user-form" loading={saving}>Créer le compte</Button>
          </>
        }
      >
        <form id="user-form" onSubmit={creer} className="space-y-4">
          <Input label="Identifiant" required minLength={1} maxLength={64} value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })} />
          <Input label="Mot de passe" type="password" required minLength={8} value={form.password}
            hint="Au moins 8 caractères" onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <Select label="Rôle" required options={ROLES_GESTION} value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })} />
          <p className="text-xs text-muted">
            Les comptes étudiants se créent depuis le dossier étudiant pour garantir leur rattachement à une fiche.
          </p>
        </form>
      </Modal>
    </>
  )
}
