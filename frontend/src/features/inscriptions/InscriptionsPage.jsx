import { useCallback, useEffect, useState } from 'react'
import { api } from '../../services/api'
import { useToast } from '../../contexts/ToastContext'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import { Badge, Button, DataTable, ErrorState, LoadingSpinner, Modal, Select, Tabs } from '../../components/ui'
import { csvExport } from '../../utils/format'

export default function InscriptionsPage({ mode = 'inscriptions' }) {
  const toast = useToast()
  const [tab, setTab] = useState(mode === 'reinscriptions' ? 'reinscription' : 'liste')
  const [inscriptions, setInscriptions] = useState([])
  const [etudiants, setEtudiants] = useState([])
  const [niveaux, setNiveaux] = useState([])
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
      const [ins, etuds, niveauxList, anneesList] = await Promise.all([
        api.get('/api/inscriptions'),
        api.get('/api/etudiants'),
        api.get('/api/referentiel/niveaux'),
        api.get('/api/annees'),
      ])
      setInscriptions(ins)
      setEtudiants(etuds)
      setNiveaux(niveauxList)
      setAnnees(anneesList)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { charger() }, [charger])

  const etudiantNom = (id) => {
    const e = etudiants.find((x) => x.id === id)
    return e ? `${e.prenom} ${e.nom} (${e.matricule})` : `#${id}`
  }
  const niveauNom = (id) => {
    const n = niveaux.find((x) => x.id === id)
    return n ? `${n.code} — ${n.libelle}` : `#${id}`
  }
  const anneeNom = (id) => annees.find((x) => x.id === id)?.code || `#${id}`

  const soumettre = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const endpoint = tab === 'reinscription' ? '/api/reinscriptions' : '/api/inscriptions'
      await api.post(endpoint, {
        etudiant_id: Number(form.etudiant_id),
        niveau_id: Number(form.niveau_id),
        annee_id: Number(form.annee_id),
      })
      toast.success(tab === 'reinscription' ? 'Réinscription enregistrée.' : 'Inscription enregistrée.')
      setOpen(false)
      setForm({})
      charger()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const exporter = () => {
    csvExport(
      'sigis-inscriptions.csv',
      ['ID', 'Étudiant', 'Niveau', 'Année', 'Statut'],
      inscriptions.map((i) => [i.id, etudiantNom(i.etudiant_id), niveauNom(i.niveau_id), anneeNom(i.annee_id), i.statut])
    )
  }

  return (
    <>
      <PageHeader
        titre="Inscriptions & réinscriptions"
        sousTitre="Opérations administratives d'inscription annuelle"
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={exporter}>Exporter CSV</Button>
            <Button size="sm" onClick={() => setOpen(true)}>+ {tab === 'reinscription' ? 'Réinscrire' : 'Inscrire'} un étudiant</Button>
          </>
        }
      />
      <Card bodyClassName="p-0">
        <div className="px-4 pt-3">
          <Tabs active={tab} onChange={setTab} tabs={[
            { id: 'liste', label: 'Inscriptions', count: inscriptions.length },
            { id: 'reinscription', label: 'Réinscription' },
          ]} />
        </div>
        {loading && <div className="flex justify-center py-12"><LoadingSpinner /></div>}
        {error && <ErrorState message={error} onRetry={charger} />}
        {!loading && !error && tab === 'liste' && (
          <DataTable
            rows={inscriptions}
            emptyTitle="Aucune inscription enregistrée"
            columns={[
              { label: '#', key: 'id' },
              { label: 'Étudiant', render: (r) => <span className="font-semibold text-navy">{etudiantNom(r.etudiant_id)}</span> },
              { label: 'Niveau', render: (r) => niveauNom(r.niveau_id) },
              { label: 'Année', render: (r) => anneeNom(r.annee_id) },
              { label: 'Statut', key: 'statut', render: (r) => <Badge tone={r.statut === 'active' ? 'success' : 'gold'}>{r.statut}</Badge> },
            ]}
          />
        )}
        {!loading && !error && tab === 'reinscription' && (
          <div className="p-5">
            <p className="mb-4 text-sm text-muted">
              La réinscription exige une inscription active l'année précédente et un niveau différent
              appartenant au même cursus (règle métier vérifiée par le Backend).
            </p>
            <Button onClick={() => setOpen(true)}>Initier une réinscription</Button>
          </div>
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={tab === 'reinscription' ? 'Réinscription' : 'Nouvelle inscription'}
        footer={<>
          <Button variant="secondary" onClick={() => setOpen(false)}>Annuler</Button>
          <Button type="submit" form="inscription-form" loading={saving}>Valider</Button>
        </>}
      >
        <form id="inscription-form" onSubmit={soumettre} className="space-y-4">
          <Select label="Étudiant" required placeholder="Sélectionner…" value={form.etudiant_id || ''}
            options={etudiants.map((e) => ({ value: e.id, label: `${e.matricule} — ${e.prenom} ${e.nom}` }))}
            onChange={(e) => setForm({ ...form, etudiant_id: e.target.value })} />
          <Select label="Niveau" required placeholder="Sélectionner…" value={form.niveau_id || ''}
            options={niveaux.map((n) => ({ value: n.id, label: `${n.code} — ${n.libelle}` }))}
            onChange={(e) => setForm({ ...form, niveau_id: e.target.value })} />
          <Select label="Année académique" required placeholder="Sélectionner…" value={form.annee_id || ''}
            options={annees.map((a) => ({ value: a.id, label: a.code }))}
            onChange={(e) => setForm({ ...form, annee_id: e.target.value })} />
        </form>
      </Modal>
    </>
  )
}
