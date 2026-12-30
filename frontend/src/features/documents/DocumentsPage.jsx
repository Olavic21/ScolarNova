import { useCallback, useEffect, useState } from 'react'
import { api } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import { Badge, Button, DataTable, ErrorState, LoadingSpinner, Modal, Select } from '../../components/ui'

export default function DocumentsPage({ defaultType = 'all' }) {
  const { user } = useAuth()
  const toast = useToast()
  const staff = user.role === 'administrateur' || user.role === 'scolarite'
  const [documents, setDocuments] = useState([])
  const [etudiants, setEtudiants] = useState([])
  const [annees, setAnnees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [open, setOpen] = useState(false)
  const [typeEmission, setTypeEmission] = useState('certificat-scolarite')
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)

  const charger = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [docs, etuds, ans] = await Promise.all([
        api.get(`/api/documents${defaultType !== 'all' ? `?type=${defaultType}` : ''}`),
        staff ? api.get('/api/etudiants') : Promise.resolve([]),
        staff ? api.get('/api/annees') : Promise.resolve([]),
      ])
      setDocuments(docs); setEtudiants(etuds); setAnnees(ans)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [defaultType, staff])

  useEffect(() => { charger() }, [charger])

  const telecharger = async (doc) => {
    try {
      const blob = await api.download(`/api/documents/${doc.id}/pdf`)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `SIGIS-${doc.numero.replaceAll('/', '_')}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      toast.error(err.message)
    }
  }

  const emettre = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post(`/api/documents/${typeEmission}`, {
        etudiant_id: Number(form.etudiant_id),
        annee_id: Number(form.annee_id),
      })
      toast.success('Document émis et notifié à l’étudiant.')
      setOpen(false)
      setForm({})
      charger()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader
        titre={staff ? 'Documents officiels' : 'Documents académiques'}
        sousTitre={staff ? 'Émission de certificats et relevés de notes' : 'Vos documents officiels disponibles au téléchargement'}
        actions={staff && <Button size="sm" onClick={() => setOpen(true)}>+ Émettre un document</Button>}
      />
      <Card bodyClassName="p-0">
        {loading && <div className="flex justify-center py-12"><LoadingSpinner /></div>}
        {error && <ErrorState message={error} onRetry={charger} />}
        {!loading && !error && (
          <DataTable
            rows={documents}
            emptyTitle="Aucun document émis"
            columns={[
              { label: 'Numéro', key: 'numero', render: (r) => <span className="font-semibold text-navy">{r.numero}</span> },
              { label: 'Type', key: 'type', render: (r) => <Badge tone={r.type === 'releve_notes' ? 'royal' : 'gold'}>{r.type === 'releve_notes' ? 'Relevé de notes' : 'Certificat de scolarité'}</Badge> },
              ...(staff ? [
                { label: 'Étudiant', key: 'etudiant_nom', render: (r) => <span className="font-medium">{r.etudiant_nom || `#${r.etudiant_id}`}</span> },
                { label: 'Matricule', key: 'etudiant_matricule' },
              ] : []),
              { label: 'Année', key: 'annee_code' },
              { label: 'Émis le', key: 'date_emission' },
              { label: 'PDF', render: (r) => <Button size="sm" variant="secondary" onClick={() => telecharger(r)}>Télécharger</Button> },
            ]}
          />
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Émettre un document officiel"
        footer={<>
          <Button variant="secondary" onClick={() => setOpen(false)}>Annuler</Button>
          <Button type="submit" form="doc-form" loading={saving}>Émettre</Button>
        </>}
      >
        <form id="doc-form" onSubmit={emettre} className="space-y-4">
          <Select label="Type de document" value={typeEmission} onChange={(e) => setTypeEmission(e.target.value)}
            options={[
              { value: 'certificat-scolarite', label: 'Certificat de scolarité' },
              { value: 'releve-notes', label: 'Relevé de notes' },
              { value: 'attestation-reussite', label: 'Attestation de réussite' },
            ]} />
          <Select label="Étudiant" required placeholder="Sélectionner…" value={form.etudiant_id || ''}
            options={etudiants.map((e) => ({ value: e.id, label: `${e.matricule} — ${e.prenom} ${e.nom}` }))}
            onChange={(e) => setForm({ ...form, etudiant_id: e.target.value })} />
          <Select label="Année académique" required placeholder="Sélectionner…" value={form.annee_id || ''}
            options={annees.map((a) => ({ value: a.id, label: a.code }))}
            onChange={(e) => setForm({ ...form, annee_id: e.target.value })} />
          <p className="text-xs text-muted">
            Le relevé de notes exige que toutes les notes actives de l'UE du niveau soient publiées.
            Le contenu du document est figé à l'émission (RG-12).
          </p>
        </form>
      </Modal>
    </>
  )
}
