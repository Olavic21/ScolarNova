import { useCallback, useEffect, useState } from 'react'
import { api } from '../../services/api'
import { useToast } from '../../contexts/ToastContext'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import {
  Badge, Button, ConfirmDialog, DataTable, ErrorState, Input, LoadingSpinner,
  Modal, SearchBar, Select,
} from '../../components/ui'

export default function EtudiantsPage({ mode = 'dossiers' }) {
  const toast = useToast()
  const [items, setItems] = useState([])
  const [users, setUsers] = useState([])
  const [specialites, setSpecialites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [q, setQ] = useState('')
  const [actifsSeulement, setActifsSeulement] = useState(false)
  const [selected, setSelected] = useState(null)
  const [editing, setEditing] = useState(null)
  const [creating, setCreating] = useState(mode === 'creation')
  const [form, setForm] = useState({})
  const [createAccount, setCreateAccount] = useState(false)
  const [accountForm, setAccountForm] = useState({ username: '', password: '' })
  const [creatingAccount, setCreatingAccount] = useState(false)
  const [saving, setSaving] = useState(false)
  const [aDesactiver, setADesactiver] = useState(null)
  const [importing, setImporting] = useState(false)

  const charger = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [etudiants, comptes, specs] = await Promise.all([
        api.get('/api/etudiants'),
        api.get('/api/users').catch(() => []),
        api.get('/api/referentiel/specialites').catch(() => []),
      ])
      setItems(etudiants)
      setUsers(comptes.filter((u) => u.role === 'etudiant'))
      setSpecialites(specs)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { charger() }, [charger])

  const filtres = items.filter((e) => {
    const okQ = !q || `${e.matricule} ${e.nom} ${e.prenom}`.toLowerCase().includes(q.toLowerCase())
    const okActif = !actifsSeulement || e.actif
    return okQ && okActif
  })

  const soumettre = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form }
      Object.keys(payload).forEach((k) => {
        if (payload[k] === '' || payload[k] === undefined) delete payload[k]
      })
      if (editing) {
        await api.put(`/api/etudiants/${editing.id}`, payload)
        toast.success('Dossier étudiant mis à jour.')
      } else if (createAccount) {
        await api.post('/api/etudiants/avec-compte', {
          ...payload,
          username: accountForm.username.trim() || payload.matricule,
          password: accountForm.password,
        })
        toast.success('Dossier et compte étudiant créés.')
      } else {
        await api.post('/api/etudiants', payload)
        toast.success('Étudiant créé.')
      }
      setCreating(false)
      setEditing(null)
      setForm({})
      setCreateAccount(false)
      setAccountForm({ username: '', password: '' })
      charger()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const ouvrirDetails = (etudiant) => {
    setSelected(etudiant)
    setAccountForm({ username: etudiant.matricule, password: '' })
  }

  const creerCompteEtudiant = async (event) => {
    event.preventDefault()
    if (!selected) return
    setCreatingAccount(true)
    try {
      const fiche = await api.post(`/api/etudiants/${selected.id}/compte`, {
        username: accountForm.username.trim(),
        password: accountForm.password,
      })
      setSelected(fiche)
      setAccountForm({ username: fiche.matricule, password: '' })
      toast.success('Compte étudiant créé et lié au dossier.')
      charger()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setCreatingAccount(false)
    }
  }

  const lierCompte = async (etudiantId, utilisateurId) => {
    try {
      await api.put(`/api/etudiants/${etudiantId}/compte`, { utilisateur_id: Number(utilisateurId) })
      toast.success('Compte lié au dossier.')
      charger()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const desactiver = async () => {
    try {
      await api.delete(`/api/etudiants/${aDesactiver.id}`)
      toast.success('Dossier désactivé (désactivation logique).')
      setADesactiver(null)
      charger()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const importer = async (event) => {
    const fichier = event.target.files?.[0]
    if (!fichier) return
    setImporting(true)
    const formData = new FormData()
    formData.append('fichier', fichier)
    try {
      const result = await api.post('/api/etudiants/import', formData)
      toast.success(`${result.created} étudiant(s) créé(s), ${result.ignored} doublon(s) ignoré(s).`)
      charger()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setImporting(false)
      event.target.value = ''
    }
  }

  const ouvrirModification = (etudiant) => {
    setEditing(etudiant)
    setForm({
      matricule: etudiant.matricule || '', nom: etudiant.nom || '', prenom: etudiant.prenom || '',
      email: etudiant.email || '', date_naissance: etudiant.date_naissance || '',
      lieu_naissance: etudiant.lieu_naissance || '', nom_pere: etudiant.nom_pere || '',
      nom_mere: etudiant.nom_mere || '', promotion: etudiant.promotion || '',
      specialite_id: etudiant.specialite_id || '',
    })
  }

  return (
    <>
      <PageHeader
        titre={mode === 'creation' ? 'Création d’un étudiant' : 'Dossiers étudiants'}
        sousTitre="Gestion administrative des fiches étudiantes"
        actions={
          <>
            <label className="inline-flex">
              <input className="sr-only" type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                onChange={importer} disabled={importing} />
              <Button type="button" variant="secondary" size="sm" loading={importing}>Importer Excel</Button>
            </label>
            <Button variant="secondary" size="sm" onClick={() => setActifsSeulement((v) => !v)}>
              {actifsSeulement ? 'Tous les dossiers' : 'Actifs uniquement'}
            </Button>
            <Button size="sm" onClick={() => {
              setEditing(null)
              setForm({})
              setCreateAccount(false)
              setAccountForm({ username: '', password: '' })
              setCreating(true)
            }}>+ Nouvel étudiant</Button>
          </>
        }
      />
      <Card bodyClassName="p-0">
        <div className="p-4"><SearchBar value={q} onChange={setQ} placeholder="Matricule, nom, prénom…" className="max-w-sm" /></div>
        {loading && <div className="flex justify-center py-12"><LoadingSpinner /></div>}
        {error && <ErrorState message={error} onRetry={charger} />}
        {!loading && !error && (
          <DataTable
            rows={filtres}
            emptyTitle="Aucun dossier étudiant"
            columns={[
              { label: 'Matricule', key: 'matricule', render: (r) => <span className="font-semibold text-royal-600">{r.matricule}</span> },
              { label: 'Nom & prénom', render: (r) => <span className="font-semibold text-navy">{r.nom} {r.prenom}</span> },
              { label: 'Email', key: 'email' },
              { label: 'Promotion', key: 'promotion' },
              { label: 'Compte', key: 'utilisateur_id', render: (r) => r.utilisateur_id ? <Badge tone="success">Lié #{r.utilisateur_id}</Badge> : <Badge tone="gold">Non lié</Badge> },
              { label: 'Statut', key: 'actif', render: (r) => <Badge tone={r.actif ? 'success' : 'danger'}>{r.actif ? 'Actif' : 'Inactif'}</Badge> },
              {
                label: 'Actions',
                render: (r) => (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="secondary" onClick={() => ouvrirDetails(r)}>Détail</Button>
                    <Button size="sm" variant="ghost" onClick={() => ouvrirModification(r)}>Modifier</Button>
                    {r.actif && <Button size="sm" variant="ghost" onClick={() => setADesactiver(r)}>Désactiver</Button>}
                  </div>
                ),
              },
            ]}
          />
        )}
      </Card>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={`Dossier de ${selected?.prenom} ${selected?.nom}`}
        footer={<Button variant="secondary" onClick={() => setSelected(null)}>Fermer</Button>}
      >
        {selected && (
          <div className="space-y-4">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              {Object.entries(selected).map(([k, v]) => (
                <div key={k}><dt className="text-xs uppercase text-muted">{k.replace(/_/g, ' ')}</dt><dd className="font-medium text-navy">{v ?? '—'}</dd></div>
              ))}
            </dl>
            <div className="border-t border-line pt-4">
              <Select
                label="Lier un compte étudiant"
                value={selected.utilisateur_id || ''}
                placeholder="Sélectionner un compte…"
                options={users.map((u) => ({ value: u.id, label: u.username }))}
                onChange={(e) => lierCompte(selected.id, e.target.value)}
              />
              {!selected.utilisateur_id && selected.actif && (
                <form onSubmit={creerCompteEtudiant} className="mt-4 space-y-3 rounded-lg bg-slate-50 p-4">
                  <p className="text-sm font-semibold text-navy">Créer un nouvel accès étudiant</p>
                  <Input
                    label="Identifiant de connexion"
                    id="dossier-account-username"
                    required
                    maxLength={64}
                    value={accountForm.username}
                    onChange={(e) => setAccountForm({ ...accountForm, username: e.target.value })}
                  />
                  <Input
                    label="Mot de passe initial"
                    id="dossier-account-password"
                    type="password"
                    required
                    minLength={8}
                    maxLength={128}
                    hint="Au moins 8 caractères. À transmettre à l’étudiant par un canal sécurisé."
                    value={accountForm.password}
                    onChange={(e) => setAccountForm({ ...accountForm, password: e.target.value })}
                  />
                  <Button type="submit" loading={creatingAccount}>Créer et lier le compte</Button>
                </form>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={creating || Boolean(editing)}
        onClose={() => { setCreating(false); setEditing(null) }}
        title={editing ? 'Modifier le dossier étudiant' : 'Créer un étudiant'}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => { setCreating(false); setEditing(null) }}>Annuler</Button>
            <Button type="submit" form="etudiant-form" loading={saving}>Enregistrer</Button>
          </>
        }
      >
        <form id="etudiant-form" onSubmit={soumettre} className="grid gap-4 sm:grid-cols-2">
          <Input label="Matricule" id="etudiant-matricule" required value={form.matricule || ''} onChange={(e) => {
            const matricule = e.target.value
            setForm({ ...form, matricule })
            if (createAccount && (!accountForm.username || accountForm.username === form.matricule)) {
              setAccountForm({ ...accountForm, username: matricule })
            }
          }} />
          <Input label="Nom" id="etudiant-nom" required value={form.nom || ''} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
          <Input label="Prénom" id="etudiant-prenom" required value={form.prenom || ''} onChange={(e) => setForm({ ...form, prenom: e.target.value })} />
          <Input label="Email" id="etudiant-email" type="email" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Date de naissance" id="etudiant-date-naissance" type="date" value={form.date_naissance || ''} onChange={(e) => setForm({ ...form, date_naissance: e.target.value })} />
          <Input label="Lieu de naissance" id="etudiant-lieu-naissance" value={form.lieu_naissance || ''} onChange={(e) => setForm({ ...form, lieu_naissance: e.target.value })} />
          <Input label="Nom du père" id="etudiant-nom-pere" value={form.nom_pere || ''} onChange={(e) => setForm({ ...form, nom_pere: e.target.value })} />
          <Input label="Nom de la mère" id="etudiant-nom-mere" value={form.nom_mere || ''} onChange={(e) => setForm({ ...form, nom_mere: e.target.value })} />
          <Input label="Promotion" id="etudiant-promotion" placeholder="2024-2027" value={form.promotion || ''} onChange={(e) => setForm({ ...form, promotion: e.target.value })} />
          <Select label="Spécialité" id="etudiant-specialite" placeholder="Aucune" value={form.specialite_id || ''}
            options={specialites.map((s) => ({ value: s.id, label: `${s.code} — ${s.libelle}` }))}
            onChange={(e) => setForm({ ...form, specialite_id: e.target.value ? Number(e.target.value) : '' })} />
          {!editing && (
            <div className="sm:col-span-2">
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-navy">
                <input
                  type="checkbox"
                  checked={createAccount}
                  onChange={(e) => {
                    setCreateAccount(e.target.checked)
                    if (e.target.checked) {
                      setAccountForm({ username: form.matricule || '', password: '' })
                    }
                  }}
                  className="h-4 w-4 rounded border-line text-royal focus:ring-royal"
                />
                Créer aussi le compte de connexion étudiant
              </label>
              {createAccount && (
                <div className="mt-3 grid gap-4 rounded-lg bg-slate-50 p-4 sm:grid-cols-2">
                  <Input
                    label="Identifiant de connexion"
                    id="new-student-account-username"
                    required
                    maxLength={64}
                    value={accountForm.username || form.matricule || ''}
                    onChange={(e) => setAccountForm({ ...accountForm, username: e.target.value })}
                  />
                  <Input
                    label="Mot de passe initial"
                    id="new-student-account-password"
                    type="password"
                    required
                    minLength={8}
                    maxLength={128}
                    hint="Au moins 8 caractères. À transmettre par un canal sécurisé."
                    value={accountForm.password}
                    onChange={(e) => setAccountForm({ ...accountForm, password: e.target.value })}
                  />
                </div>
              )}
            </div>
          )}
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(aDesactiver)}
        onClose={() => setADesactiver(null)}
        onConfirm={desactiver}
        title="Désactiver le dossier"
        message={`Désactiver le dossier de ${aDesactiver?.prenom} ${aDesactiver?.nom} ? La fiche est conservée mais l'étudiant ne peut plus être inscrit.`}
        confirmLabel="Désactiver"
      />
    </>
  )
}
