import { useCallback, useEffect, useState } from 'react'
import { api } from '../../services/api'
import { useToast } from '../../contexts/ToastContext'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import { Badge, Button, DataTable, ErrorState, LoadingSpinner, SearchBar, StatCard, Tabs } from '../../components/ui'
import { csvExport, STATUT_LABELS } from '../../utils/format'

export default function GestionNotesPage({ mode = 'publication-resultats' }) {
  const toast = useToast()
  const [tab, setTab] = useState('notes')
  const [notes, setNotes] = useState([])
  const [historique, setHistorique] = useState([])
  const [etudiants, setEtudiants] = useState([])
  const [inscriptions, setInscriptions] = useState([])
  const [ues, setUes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [q, setQ] = useState('')

  const charger = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [n, h, e, i, u] = await Promise.all([
        api.get('/api/notes'),
        api.get('/api/notes/historique'),
        api.get('/api/etudiants'),
        api.get('/api/inscriptions'),
        api.get('/api/ues'),
      ])
      setNotes(n); setHistorique(h); setEtudiants(e); setInscriptions(i); setUes(u)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { charger() }, [charger])

  const action = async (id, verbe, message) => {
    try {
      await api.post(`/api/notes/${id}/${verbe}`)
      toast.success(message)
      charger()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const infoInscription = (note) => {
    const ins = inscriptions.find((i) => i.id === note.inscription_id)
    const etud = etudiants.find((e) => e.id === ins?.etudiant_id)
    const ue = ues.find((u) => u.id === note.ue_id)
    return {
      etudiant: etud ? `${etud.prenom} ${etud.nom} (${etud.matricule})` : `#${ins?.etudiant_id ?? '?'}`,
      ue: ue ? `${ue.code} — ${ue.libelle}` : `#${note.ue_id}`,
      annee_id: ins?.annee_id,
    }
  }

  const enrichies = notes.map((n) => ({ ...n, ...infoInscription(n) }))
  const filtres = enrichies.filter((n) =>
    !q || `${n.etudiant} ${n.ue} ${n.statut}`.toLowerCase().includes(q.toLowerCase())
  )
  const brouillons = notes.filter((n) => n.statut === 'brouillon')
  const publiees = notes.filter((n) => n.statut === 'publiee')
  const verrouillees = notes.filter((n) => n.statut === 'verrouillee')

  const publierTout = async () => {
    let ok = 0
    for (const n of brouillons) {
      try { await api.post(`/api/notes/${n.id}/publier`); ok++ } catch { /* chaque conflit est tracé */ }
    }
    toast.success(`${ok} note(s) publiée(s).`)
    charger()
  }

  const exporter = () => {
    csvExport('sigis-notes.csv', ['Note #', 'Étudiant', 'UE', 'Valeur', 'Statut'],
      filtres.map((n) => [n.id, n.etudiant, n.ue, n.valeur, n.statut]))
  }

  return (
    <>
      <PageHeader
        titre={mode === 'deliberations' ? 'Délibérations' : 'Publication des résultats'}
        sousTitre="Vérification, publication et verrouillage des notes"
        actions={<Button variant="secondary" size="sm" onClick={exporter}>Exporter CSV</Button>}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Brouillons" value={brouillons.length} accent />
        <StatCard label="Publiées" value={publiees.length} />
        <StatCard label="Verrouillées" value={verrouillees.length} />
        <StatCard label="Modifications tracées" value={historique.length} />
      </div>

      <Card bodyClassName="p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-3">
          <Tabs active={tab} onChange={setTab} tabs={[
            { id: 'notes', label: 'Notes', count: notes.length },
            { id: 'brouillons', label: 'À publier', count: brouillons.length },
            { id: 'historique', label: 'Historique (RG-08)', count: historique.length },
          ]} />
          <div className="pb-2">
            <SearchBar value={q} onChange={setQ} placeholder="Filtrer…" className="w-56" />
          </div>
        </div>

        {loading && <div className="flex justify-center py-12"><LoadingSpinner /></div>}
        {error && <ErrorState message={error} onRetry={charger} />}
        {!loading && !error && tab !== 'historique' && (
          <>
            {tab === 'brouillons' && brouillons.length > 0 && (
              <div className="flex items-center justify-between border-b border-line bg-gold-soft/60 px-5 py-3">
                <span className="text-xs font-semibold text-navy">{brouillons.length} note(s) en attente de publication</span>
                <Button size="sm" onClick={publierTout}>Tout publier</Button>
              </div>
            )}
            <DataTable
              rows={tab === 'brouillons' ? filtres.filter((n) => n.statut === 'brouillon') : filtres}
              emptyTitle="Aucune note"
              columns={[
                { label: 'Étudiant', key: 'etudiant', render: (r) => <span className="font-semibold text-navy">{r.etudiant}</span> },
                { label: 'UE', key: 'ue' },
                { label: 'Note /20', key: 'valeur', render: (r) => <span className="font-bold">{r.valeur}</span> },
                { label: 'Statut', key: 'statut', render: (r) => <Badge tone={STATUT_LABELS[r.statut]?.tone || 'neutral'}>{STATUT_LABELS[r.statut]?.label || r.statut}</Badge> },
                {
                  label: 'Actions',
                  render: (r) => (
                    <div className="flex flex-wrap gap-1.5">
                      {r.statut === 'brouillon' && <Button size="sm" onClick={() => action(r.id, 'publier', 'Note publiée.')}>Publier</Button>}
                      {r.statut === 'publiee' && <Button size="sm" variant="secondary" onClick={() => action(r.id, 'verrouiller', 'Note verrouillée.')}>Verrouiller</Button>}
                      {r.statut === 'verrouillee' && <Button size="sm" variant="secondary" onClick={() => action(r.id, 'deverrouiller', 'Note déverrouillée.')}>Déverrouiller</Button>}
                    </div>
                  ),
                },
              ]}
            />
          </>
        )}
        {!loading && !error && tab === 'historique' && (
          <DataTable
            rows={historique}
            emptyTitle="Aucune modification tracée"
            columns={[
              { label: '#', key: 'id' },
              { label: 'Note #', key: 'note_id' },
              { label: 'Ancienne', key: 'ancienne_valeur' },
              { label: 'Nouvelle', key: 'nouvelle_valeur' },
              { label: 'Auteur #', key: 'auteur_id' },
              { label: 'Date', key: 'modifie_le' },
            ]}
          />
        )}
      </Card>
    </>
  )
}
