import { useCallback, useEffect, useState } from 'react'
import { api } from '../../services/api'
import { useToast } from '../../contexts/ToastContext'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import { Button, DataTable, ErrorState, Input, LoadingSpinner, Modal, Select, Tabs } from '../../components/ui'

export default function UeMatierePage({ tabInitial = 'ues' }) {
  const toast = useToast()
  const [tab, setTab] = useState(tabInitial)
  const [ues, setUes] = useState([])
  const [matieres, setMatieres] = useState([])
  const [niveaux, setNiveaux] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)

  const charger = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [u, m, n] = await Promise.all([
        api.get('/api/ues'), api.get('/api/matieres'),
        api.get('/api/referentiel/niveaux'),
      ])
      setUes(u); setMatieres(m); setNiveaux(n)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { charger() }, [charger])

  const soumettre = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (tab === 'ues') {
        await api.post('/api/ues', {
          niveau_id: Number(form.niveau_id), code: form.code, libelle: form.libelle,
          credits: form.credits ? Number(form.credits) : null,
          coefficient: form.coefficient ? Number(form.coefficient) : 1,
        })
      } else {
        await api.post('/api/matieres', {
          ue_id: Number(form.ue_id), code: form.code, libelle: form.libelle,
        })
      }
      toast.success('Enregistré.')
      setOpen(false)
      setForm({})
      charger()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const niveauLabel = (id) => {
    const n = niveaux.find((x) => x.id === id)
    return n ? `${n.code} — ${n.libelle}` : `#${id}`
  }
  const ueLabel = (id) => {
    const u = ues.find((x) => x.id === id)
    return u ? `${u.code} — ${u.libelle}` : `#${id}`
  }

  return (
    <>
      <PageHeader titre="Unités d'enseignement & matières" sousTitre="Référentiel des enseignements"
        actions={<Button size="sm" onClick={() => setOpen(true)}>+ Nouvelle {tab === 'ues' ? 'UE' : 'matière'}</Button>} />
      <Card bodyClassName="p-0">
        <div className="px-4 pt-3">
          <Tabs active={tab} onChange={setTab} tabs={[
            { id: 'ues', label: 'Unités d’enseignement', count: ues.length },
            { id: 'matieres', label: 'Matières', count: matieres.length },
          ]} />
        </div>
        {loading && <div className="flex justify-center py-12"><LoadingSpinner /></div>}
        {error && <ErrorState message={error} onRetry={charger} />}
        {!loading && !error && tab === 'ues' && (
          <DataTable rows={ues} emptyTitle="Aucune UE"
            columns={[
              { label: 'Code', key: 'code', render: (r) => <span className="font-semibold text-royal-600">{r.code}</span> },
              { label: 'Libellé', key: 'libelle' },
              { label: 'Niveau', render: (r) => niveauLabel(r.niveau_id) },
              { label: 'Crédits', key: 'credits' },
              { label: 'Coefficient', key: 'coefficient', render: (r) => r.coefficient ?? 1 },
              { label: 'Statut', key: 'actif', render: (r) => r.actif ? 'Actif' : 'Inactif' },
            ]} />
        )}
        {!loading && !error && tab === 'matieres' && (
          <DataTable rows={matieres} emptyTitle="Aucune matière"
            columns={[
              { label: 'Code', key: 'code', render: (r) => <span className="font-semibold text-royal-600">{r.code}</span> },
              { label: 'Libellé', key: 'libelle' },
              { label: 'UE', render: (r) => ueLabel(r.ue_id) },
            ]} />
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={tab === 'ues' ? 'Créer une unité d’enseignement' : 'Créer une matière'}
        footer={<>
          <Button variant="secondary" onClick={() => setOpen(false)}>Annuler</Button>
          <Button type="submit" form="ue-form" loading={saving}>Enregistrer</Button>
        </>}
      >
        <form id="ue-form" onSubmit={soumettre} className="space-y-4">
          {tab === 'ues' ? (
            <Select label="Niveau" required placeholder="Sélectionner…" value={form.niveau_id || ''}
              options={niveaux.map((n) => ({ value: n.id, label: `${n.code} — ${n.libelle}` }))}
              onChange={(e) => setForm({ ...form, niveau_id: e.target.value })} />
          ) : (
            <Select label="Unité d'enseignement" required placeholder="Sélectionner…" value={form.ue_id || ''}
              options={ues.map((u) => ({ value: u.id, label: `${u.code} — ${u.libelle}` }))}
              onChange={(e) => setForm({ ...form, ue_id: e.target.value })} />
          )}
          <Input label="Code" required value={form.code || ''} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          <Input label="Libellé" required value={form.libelle || ''} onChange={(e) => setForm({ ...form, libelle: e.target.value })} />
          {tab === 'ues' && <Input label="Crédits" type="number" min="0" value={form.credits || ''} onChange={(e) => setForm({ ...form, credits: e.target.value })} />}
          {tab === 'ues' && <Input label="Coefficient" type="number" min="0.01" step="0.01" value={form.coefficient || '1'} onChange={(e) => setForm({ ...form, coefficient: e.target.value })} />}
        </form>
      </Modal>
    </>
  )
}
