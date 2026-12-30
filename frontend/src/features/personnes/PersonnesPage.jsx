import { useCallback, useEffect, useState } from 'react'
import { api } from '../../services/api'
import { useToast } from '../../contexts/ToastContext'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import {
  Badge, Button, ConfirmDialog, DataTable, ErrorState, Input, LoadingSpinner,
  Modal, SearchBar, Select,
} from '../../components/ui'

const CONFIG = {
  enseignants: { titre: 'Enseignants', endpoint: '/api/enseignants', role: 'enseignant', label: 'enseignant' },
  personnel: { titre: 'Personnel administratif', endpoint: '/api/personnel', role: 'administratif', label: 'membre du personnel' },
}

export default function PersonnesPage({ type = 'enseignants' }) {
  const cfg = CONFIG[type]
  const toast = useToast()
  const [items, setItems] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [aDesactiver, setADesactiver] = useState(null)
  const [lien, setLien] = useState(null)
  const [compteId, setCompteId] = useState('')

  const charger = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [liste, comptes] = await Promise.all([
        api.get(cfg.endpoint),
        api.get('/api/users').catch(() => []),
      ])
      setItems(liste)
      setUsers(comptes.filter((u) => u.role === cfg.role))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [cfg.endpoint, cfg.role])

  useEffect(() => { charger() }, [charger])

  const creer = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post(cfg.endpoint, form)
      toast.success(`${cfg.label} créé(e).`)
      setOpen(false)
      setForm({})
      charger()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const lier = async () => {
    try {
      await api.put(`${cfg.endpoint}/${lien.id}/compte`, { utilisateur_id: Number(compteId) })
      toast.success('Compte lié.')
      setLien(null)
      charger()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const desactiver = async () => {
    try {
      await api.delete(`${cfg.endpoint}/${aDesactiver.id}`)
      toast.success('Désactivation logique effectuée.')
      setADesactiver(null)
      charger()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const filtres = items.filter((p) => !q || `${p.matricule} ${p.nom} ${p.prenom}`.toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <PageHeader titre={cfg.titre} sousTitre="Gestion des fiches et liaison de comptes"
        actions={<Button size="sm" onClick={() => setOpen(true)}>+ Nouveau</Button>} />
      <Card bodyClassName="p-0">
        <div className="p-4"><SearchBar value={q} onChange={setQ} placeholder="Matricule, nom, prénom…" className="max-w-sm" /></div>
        {loading && <div className="flex justify-center py-12"><LoadingSpinner /></div>}
        {error && <ErrorState message={error} onRetry={charger} />}
        {!loading && !error && (
          <DataTable
            rows={filtres}
            emptyTitle={`Aucun ${cfg.label}`}
            columns={[
              { label: 'Matricule', key: 'matricule', render: (r) => <span className="font-semibold text-royal-600">{r.matricule}</span> },
              { label: 'Nom & prénom', render: (r) => <span className="font-semibold text-navy">{r.nom} {r.prenom}</span> },
              { label: 'Email', key: 'email' },
              { label: 'Compte', key: 'utilisateur_id', render: (r) => r.utilisateur_id ? <Badge tone="success">Lié #{r.utilisateur_id}</Badge> : <Badge tone="gold">Non lié</Badge> },
              { label: 'Statut', key: 'actif', render: (r) => <Badge tone={r.actif ? 'success' : 'danger'}>{r.actif ? 'Actif' : 'Inactif'}</Badge> },
              {
                label: 'Actions',
                render: (r) => (
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => { setLien(r); setCompteId(r.utilisateur_id || '') }}>Lier un compte</Button>
                    {r.actif && <Button size="sm" variant="ghost" onClick={() => setADesactiver(r)}>Désactiver</Button>}
                  </div>
                ),
              },
            ]}
          />
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={`Créer — ${cfg.titre}`}
        footer={<>
          <Button variant="secondary" onClick={() => setOpen(false)}>Annuler</Button>
          <Button type="submit" form="personne-form" loading={saving}>Enregistrer</Button>
        </>}
      >
        <form id="personne-form" onSubmit={creer} className="space-y-4">
          <Input label="Matricule" required value={form.matricule || ''} onChange={(e) => setForm({ ...form, matricule: e.target.value })} />
          <Input label="Nom" required value={form.nom || ''} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
          <Input label="Prénom" required value={form.prenom || ''} onChange={(e) => setForm({ ...form, prenom: e.target.value })} />
          <Input label="Email" type="email" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </form>
      </Modal>

      <Modal open={Boolean(lien)} onClose={() => setLien(null)} title={`Lier un compte — ${lien?.prenom} ${lien?.nom}`} size="sm"
        footer={<>
          <Button variant="secondary" onClick={() => setLien(null)}>Annuler</Button>
          <Button onClick={lier} disabled={!compteId}>Lier</Button>
        </>}
      >
        <Select label="Compte utilisateur" placeholder="Sélectionner…" value={compteId}
          options={users.map((u) => ({ value: u.id, label: u.username }))}
          onChange={(e) => setCompteId(e.target.value)} />
      </Modal>

      <ConfirmDialog open={Boolean(aDesactiver)} onClose={() => setADesactiver(null)} onConfirm={desactiver}
        title="Désactiver la fiche"
        message={`Désactiver ${aDesactiver?.prenom} ${aDesactiver?.nom} ?`} confirmLabel="Désactiver" />
    </>
  )
}
