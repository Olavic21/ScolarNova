import { useCallback, useEffect, useState } from 'react'
import { api } from '../../services/api'
import { useToast } from '../../contexts/ToastContext'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import { Badge, Button, DataTable, ErrorState, Input, LoadingSpinner, Modal, Select, Tabs } from '../../components/ui'

const CONFIG = {
  cycles: {
    titre: 'Cycles', endpoint: '/api/referentiel/cycles',
    champs: [['code', 'Code'], ['libelle', 'Libellé']],
    colonnes: [{ label: 'Code', key: 'code' }, { label: 'Libellé', key: 'libelle' }],
  },
  cursus: {
    titre: 'Cursus', endpoint: '/api/referentiel/cursus',
    champs: [['code', 'Code'], ['libelle', 'Libellé']],
    reference: { key: 'cycle_id', label: 'Cycle', endpoint: '/api/referentiel/cycles' },
    colonnes: [{ label: 'Code', key: 'code' }, { label: 'Libellé', key: 'libelle' }, { label: 'Cycle #', key: 'cycle_id' }],
  },
  niveaux: {
    titre: 'Niveaux', endpoint: '/api/referentiel/niveaux',
    champs: [['code', 'Code'], ['libelle', 'Libellé']],
    reference: { key: 'cursus_id', label: 'Cursus', endpoint: '/api/referentiel/cursus' },
    colonnes: [{ label: 'Code', key: 'code' }, { label: 'Libellé', key: 'libelle' }, { label: 'Cursus #', key: 'cursus_id' }],
  },
  filieres: {
    titre: 'Filières', endpoint: '/api/referentiel/filieres',
    champs: [['code', 'Code'], ['libelle', 'Libellé']],
    reference: { key: 'niveau_id', label: 'Niveau', endpoint: '/api/referentiel/niveaux' },
    colonnes: [{ label: 'Code', key: 'code' }, { label: 'Libellé', key: 'libelle' }, { label: 'Niveau #', key: 'niveau_id' }],
  },
  specialites: {
    titre: 'Spécialités', endpoint: '/api/referentiel/specialites',
    champs: [['code', 'Code'], ['libelle', 'Libellé']],
    reference: { key: 'cursus_id', label: 'Cursus', endpoint: '/api/referentiel/cursus' },
    colonnes: [{ label: 'Code', key: 'code' }, { label: 'Libellé', key: 'libelle' }, { label: 'Cursus #', key: 'cursus_id' }],
  },
}

export default function ReferentielPage({ tabInitial = 'cycles' }) {
  const [tab, setTab] = useState(tabInitial)
  const [items, setItems] = useState([])
  const [refs, setRefs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const toast = useToast()
  const cfg = CONFIG[tab]

  const charger = useCallback(async (cle) => {
    setLoading(true)
    setError(null)
    try {
      const [liste, reference] = await Promise.all([
        api.get(CONFIG[cle].endpoint),
        CONFIG[cle].reference ? api.get(CONFIG[cle].reference.endpoint) : Promise.resolve([]),
      ])
      setItems(liste)
      setRefs(reference)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    charger(tab)
  }, [tab, charger])

  const creer = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post(cfg.endpoint, form)
      toast.success(`${cfg.titre} créé(e).`)
      setOpen(false)
      setForm({})
      charger(tab)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader
        titre="Référentiel pédagogique"
        sousTitre="Cycles, cursus, niveaux, filières et spécialités"
        actions={<Button size="sm" onClick={() => { setForm({}); setOpen(true) }}>+ Nouveau {cfg.titre.slice(0, -1).toLowerCase()}</Button>}
      />
      <Card bodyClassName="p-0">
        <div className="px-4 pt-3">
          <Tabs active={tab} onChange={setTab} tabs={Object.entries(CONFIG).map(([id, c]) => ({ id, label: c.titre }))} />
        </div>
        {loading && <div className="flex justify-center py-12"><LoadingSpinner /></div>}
        {error && <ErrorState message={error} onRetry={() => charger(tab)} />}
        {!loading && !error && (
          <DataTable
            rows={items}
            columns={[
              ...cfg.colonnes,
              { label: 'Statut', key: 'actif', render: (r) => <Badge tone={r.actif ? 'success' : 'danger'}>{r.actif ? 'Actif' : 'Inactif'}</Badge> },
            ]}
          />
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={`Créer un élément — ${cfg.titre}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Annuler</Button>
            <Button type="submit" form="ref-form" loading={saving}>Enregistrer</Button>
          </>
        }
      >
        <form id="ref-form" onSubmit={creer} className="space-y-4">
          {cfg.reference && (
            <Select
              label={cfg.reference.label}
              required
              value={form[cfg.reference.key] || ''}
              onChange={(e) => setForm({ ...form, [cfg.reference.key]: e.target.value ? Number(e.target.value) : '' })}
              placeholder="Sélectionner…"
              options={refs.map((r) => ({ value: r.id, label: `${r.code} — ${r.libelle}` }))}
            />
          )}
          {cfg.champs.map(([key, label]) => (
            <Input key={key} label={label} required value={form[key] || ''}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          ))}
        </form>
      </Modal>
    </>
  )
}
