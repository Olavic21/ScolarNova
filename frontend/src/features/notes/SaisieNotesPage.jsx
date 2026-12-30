import { useCallback, useEffect, useState } from 'react'
import { api } from '../../services/api'
import { useToast } from '../../contexts/ToastContext'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import { Badge, Button, DataTable, ErrorState, LoadingSpinner, Select, StatCard } from '../../components/ui'
import { STATUT_LABELS } from '../../utils/format'

export default function SaisieNotesPage() {
  const toast = useToast()
  const [ues, setUes] = useState([])
  const [selection, setSelection] = useState('')
  const [lignes, setLignes] = useState([])
  const [brouillons, setBrouillons] = useState({})
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState(null)
  const [sauvegarde, setSauvegarde] = useState(false)

  const chargerUE = useCallback(async () => {
    setChargement(true)
    setErreur(null)
    try {
      const data = await api.get('/api/enseignant/ues')
      setUes(data)
      if (data.length && !selection) {
        const cle = `${data[0].ue_id}:${data[0].annee_id}`
        setSelection(cle)
      }
    } catch (err) {
      setErreur(err.message)
    } finally {
      setChargement(false)
    }
  }, [selection])

  useEffect(() => { chargerUE() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!selection) { setLignes([]); return undefined }
    const [ue_id, annee_id] = selection.split(':').map(Number)
    let actif = true
    api.get(`/api/enseignant/etudiants?ue_id=${ue_id}&annee_id=${annee_id}`)
      .then((data) => {
        if (!actif) return
        setLignes(data)
        setBrouillons(Object.fromEntries(data.map((l) => [l.inscription_id, l.note_valeur === null ? '' : String(l.note_valeur)])))
      })
      .catch((err) => actif && setErreur(err.message))
    return () => { actif = false }
  }, [selection])

  const invalide = (v) => v !== '' && (Number.isNaN(Number(v)) || Number(v) < 0 || Number(v) > 20)
  const aDesErreurs = Object.values(brouillons).some(invalide)
  const modifiees = lignes.filter((l) => {
    const v = brouillons[l.inscription_id]
    return v !== '' && Number(v) !== l.note_valeur
  })

  const enregistrer = async () => {
    if (aDesErreurs) {
      toast.error('Corrigez les notes : elles doivent être comprises entre 0 et 20.')
      return
    }
    if (!modifiees.length) {
      toast.success('Aucune modification à enregistrer.')
      return
    }
    setSauvegarde(true)
    let ok = 0
    for (const l of modifiees) {
      try {
        const valeur = Number(brouillons[l.inscription_id])
        if (l.note_id) {
          await api.put(`/api/notes/${l.note_id}`, { valeur })
        } else {
          await api.post('/api/notes', { inscription_id: l.inscription_id, ue_id: l.ue_id, valeur })
        }
        ok++
      } catch (err) {
        toast.error(`${l.matricule} : ${err.message}`)
      }
    }
    setSauvegarde(false)
    if (ok) toast.success(`${ok} note(s) enregistrée(s) en brouillon.`)
    const [ue_id, annee_id] = selection.split(':').map(Number)
    const data = await api.get(`/api/enseignant/etudiants?ue_id=${ue_id}&annee_id=${annee_id}`)
    setLignes(data)
    setBrouillons(Object.fromEntries(data.map((l) => [l.inscription_id, l.note_valeur === null ? '' : String(l.note_valeur)])))
  }

  const ueActive = ues.find((u) => `${u.ue_id}:${u.annee_id}` === selection)

  return (
    <>
      <PageHeader
        titre="Saisie des notes"
        sousTitre="Les notes sont enregistrées en brouillon puis publiées par la scolarité (RG-07 / RG-08)"
        actions={
          <Button onClick={enregistrer} loading={sauvegarde} disabled={aDesErreurs || !selection}>
            Enregistrer les notes ({modifiees.length})
          </Button>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="UE affectées" value={ues.length} accent />
        <StatCard label="Étudiants" value={lignes.length} />
        <StatCard label="Notes déjà saisies" value={lignes.filter((l) => l.note_id).length} />
        <StatCard label="Modifications en cours" value={modifiees.length} />
      </div>

      <Card title="Sélection de l'unité d'enseignement">
        <Select
          label="Unité d'enseignement et année"
          value={selection}
          onChange={(e) => setSelection(e.target.value)}
          placeholder="Sélectionner une UE…"
          options={ues.map((u) => ({
            value: `${u.ue_id}:${u.annee_id}`,
            label: `${u.code} — ${u.libelle} · ${u.niveau_code} · ${u.annee_code} (${u.effectif} étudiants)`,
          }))}
        />
        {ueActive && (
          <p className="mt-3 text-xs text-muted">
            {ueActive.credits ? `${ueActive.credits} crédits · ` : ''}
            {ueActive.notes_saisies} note(s) saisie(s) pour cette UE et cette année.
            Seul l'enseignant affecté peut saisir (RG-06) ; les notes publiées ou verrouillées ne sont plus modifiables (RG-08).
          </p>
        )}
      </Card>

      <Card className="mt-6" title="Feuille de notes" bodyClassName="p-0">
        {chargement && <div className="flex justify-center py-12"><LoadingSpinner /></div>}
        {erreur && <ErrorState message={erreur} onRetry={chargerUE} />}
        {!chargement && !erreur && !selection && (
          <p className="p-8 text-center text-sm text-muted">Aucune affectation d'enseignant n'est enregistrée pour votre compte.</p>
        )}
        {!chargement && !erreur && selection && (
          <DataTable
            rows={lignes}
            emptyTitle="Aucun étudiant inscrit"
            emptyDescription="Aucune inscription active n'existe pour le niveau de cette UE."
            columns={[
              { label: 'Matricule', key: 'matricule', render: (r) => <span className="font-semibold text-royal-600">{r.matricule}</span> },
              { label: 'Nom & prénom', render: (r) => <span className="font-semibold text-navy">{r.nom} {r.prenom}</span> },
              {
                label: 'Note /20',
                render: (r) => {
                  const verrouillee = r.note_statut === 'publiee' || r.note_statut === 'verrouillee'
                  const v = brouillons[r.inscription_id] ?? ''
                  return (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step="0.25"
                        min="0"
                        max="20"
                        aria-label={`Note de ${r.nom} ${r.prenom}`}
                        disabled={verrouillee}
                        value={v}
                        onChange={(e) => setBrouillons({ ...brouillons, [r.inscription_id]: e.target.value })}
                        className={`sigis-input w-20 py-1 ${invalide(v) ? 'border-red-500' : ''} disabled:bg-slate-100`}
                      />
                      {r.note_statut && (
                        <Badge tone={STATUT_LABELS[r.note_statut]?.tone || 'neutral'}>
                          {STATUT_LABELS[r.note_statut]?.label || r.note_statut}
                        </Badge>
                      )}
                    </div>
                  )
                },
              },
            ]}
          />
        )}
      </Card>
    </>
  )
}
