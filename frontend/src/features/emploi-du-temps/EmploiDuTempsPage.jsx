import { useCallback, useEffect, useState } from 'react'
import { api } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import {
  Badge, Button, DataTable, ErrorState, Input, LoadingSpinner, Modal, Select,
} from '../../components/ui'

export default function EmploiDuTempsPage() {
  const { user } = useAuth()
  const toast = useToast()
  const staff = user.role === 'administrateur' || user.role === 'scolarite'
  const [creneaux, setCreneaux] = useState([])
  const [ues, setUes] = useState([])
  const [enseignants, setEnseignants] = useState([])
  const [annees, setAnnees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)

  const charger = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [liste, refUes, refEns, refAnnees] = await Promise.all([
        api.get(staff ? '/api/edt/creneaux' : '/api/edt/mes-creneaux'),
        staff ? api.get('/api/ues') : Promise.resolve([]),
        staff ? api.get('/api/enseignants') : Promise.resolve([]),
        staff ? api.get('/api/annees') : Promise.resolve([]),
      ])
      setCreneaux(liste); setUes(refUes); setEnseignants(refEns); setAnnees(refAnnees)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [staff])

  useEffect(() => { charger() }, [charger])

  const nomUE = (id) => {
    const u = ues.find((x) => x.id === id)
    return u ? `${u.code} — ${u.libelle}` : `#${id}`
  }
  const nomEns = (id) => {
    const e = enseignants.find((x) => x.id === id)
    return e ? `${e.prenom} ${e.nom}` : `#${id}`
  }
  const nomAnnee = (id) => annees.find((a) => a.id === id)?.code || `#${id}`

  const creer = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post('/api/edt/creneaux', {
        ue_id: Number(form.ue_id),
        enseignant_id: Number(form.enseignant_id),
        annee_id: Number(form.annee_id),
        groupe: form.groupe,
        salle: form.salle,
        jour: form.jour,
        debut: form.debut,
        fin: form.fin,
      })
      toast.success('Créneau créé (non publié).')
      setOpen(false)
      setForm({})
      charger()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const publier = async (id) => {
    try {
      await api.post(`/api/edt/creneaux/${id}/publier`)
      toast.success('Créneau publié.')
      charger()
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <>
      <PageHeader
        titre="Emploi du temps"
        sousTitre={staff ? 'Planification, contrôle des conflits et publication des créneaux' : 'Vos créneaux publiés'}
        actions={staff && <Button size="sm" onClick={() => setOpen(true)}>+ Nouveau créneau</Button>}
      />
      <Card bodyClassName="p-0">
        {loading && <div className="flex justify-center py-12"><LoadingSpinner /></div>}
        {error && <ErrorState message={error} onRetry={charger} />}
        {!loading && !error && (
          <DataTable
            rows={creneaux}
            emptyTitle="Aucun créneau"
            emptyDescription={staff ? 'Créez un créneau pour démarrer la planification.' : 'Aucun créneau publié n’est disponible pour votre compte.'}
            columns={[
              { label: 'Date', key: 'jour' },
              { label: 'Horaire', render: (r) => `${r.debut?.slice(0, 5)} – ${r.fin?.slice(0, 5)}` },
              { label: 'UE', render: (r) => nomUE(r.ue_id) },
              { label: 'Enseignant', render: (r) => nomEns(r.enseignant_id) },
              { label: 'Groupe', key: 'groupe' },
              { label: 'Salle', key: 'salle' },
              { label: 'Année', render: (r) => nomAnnee(r.annee_id) },
              { label: 'Publication', key: 'publie', render: (r) => <Badge tone={r.publie ? 'success' : 'gold'}>{r.publie ? 'Publié' : 'Brouillon'}</Badge> },
              ...(staff ? [{
                label: 'Action',
                render: (r) => !r.publie && <Button size="sm" variant="secondary" onClick={() => publier(r.id)}>Publier</Button>,
              }] : []),
            ]}
          />
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Planifier un créneau"
        footer={<>
          <Button variant="secondary" onClick={() => setOpen(false)}>Annuler</Button>
          <Button type="submit" form="creneau-form" loading={saving}>Créer</Button>
        </>}
      >
        <form id="creneau-form" onSubmit={creer} className="grid gap-4 sm:grid-cols-2">
          <Select label="Année académique" required placeholder="Sélectionner…" value={form.annee_id || ''}
            options={annees.map((a) => ({ value: a.id, label: a.code }))}
            onChange={(e) => setForm({ ...form, annee_id: e.target.value })} />
          <Select label="Unité d'enseignement" required placeholder="Sélectionner…" value={form.ue_id || ''}
            options={ues.map((u) => ({ value: u.id, label: `${u.code} — ${u.libelle}` }))}
            onChange={(e) => setForm({ ...form, ue_id: e.target.value })} />
          <Select label="Enseignant" required placeholder="Sélectionner…" value={form.enseignant_id || ''}
            options={enseignants.map((e) => ({ value: e.id, label: `${e.prenom} ${e.nom}` }))}
            onChange={(e) => setForm({ ...form, enseignant_id: e.target.value })} />
          <Input label="Groupe" required value={form.groupe || ''} onChange={(e) => setForm({ ...form, groupe: e.target.value })} />
          <Input label="Salle" required value={form.salle || ''} onChange={(e) => setForm({ ...form, salle: e.target.value })} />
          <Input label="Date" type="date" required value={form.jour || ''} onChange={(e) => setForm({ ...form, jour: e.target.value })} />
          <Input label="Début" type="time" required value={form.debut || ''} onChange={(e) => setForm({ ...form, debut: e.target.value })} />
          <Input label="Fin" type="time" required value={form.fin || ''} onChange={(e) => setForm({ ...form, fin: e.target.value })} />
        </form>
        <p className="mt-3 text-xs text-muted">
          Le Backend refuse tout chevauchement pour un même enseignant, une même salle ou un même groupe (RG-09 / RG-10).
          L'enseignant doit être affecté à l'UE pour l'année choisie.
        </p>
      </Modal>
    </>
  )
}
