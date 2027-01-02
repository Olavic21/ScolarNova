import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import { evaluationSaisie } from '../../data/mockEnseignant'

// Règle RG-07 : une note est vide ou comprise entre 0 et 20 (virgule ou point acceptés)
const noteValide = (valeur) => {
  const texte = String(valeur ?? '').trim()
  if (texte === '') return true
  if (!/^\d{1,3}([.,]\d+)?$/.test(texte)) return false
  const nombre = Number(texte.replace(',', '.'))
  return nombre >= 0 && nombre <= 20
}

const ENTETES = ['Matricule', 'Nom & Prénom', 'Note /20', 'Observation']

export default function SaisieNotes() {
  const [lignes, setLignes] = useState(evaluationSaisie.lignes)
  const [message, setMessage] = useState('')

  const modifier = (matricule, champ, valeur) => {
    setLignes((actuelles) => actuelles.map((l) => (l.matricule === matricule ? { ...l, [champ]: valeur } : l)))
    setMessage('')
  }

  const erreurs = lignes.some((l) => !noteValide(l.note))

  const enregistrer = (texte) => {
    if (erreurs) {
      setMessage('Corrigez les notes en rouge : une note doit être vide ou comprise entre 0 et 20 (RG-07).')
      return
    }
    setMessage(texte)
  }

  return (
    <>
      <PageHeader
        chemin={`Accueil / Saisie des notes / ${evaluationSaisie.evaluation}`}
        titre="Saisie des notes"
        sousTitre={`${evaluationSaisie.ue} · ${evaluationSaisie.classe} · ${evaluationSaisie.evaluation}`}
        actions={
          <>
            <Bouton secondaire onClick={() => enregistrer('Brouillon enregistré.')}>
              Enregistrer le brouillon
            </Bouton>
            <Bouton onClick={() => enregistrer('Notes soumises à la scolarité.')}>Soumettre à la scolarité</Bouton>
          </>
        }
      />

      {message && (
        <p role="status" className={`mb-4 text-sm font-semibold ${erreurs ? 'text-red-600' : 'text-ok'}`}>
          {message}
        </p>
      )}

      <Carte>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[15px]">
            <thead>
              <tr className="bg-slate-100">
                {ENTETES.map((titre) => (
                  <th key={titre} className="whitespace-nowrap px-5 py-3 text-[13px] font-bold text-slate-700">
                    {titre}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lignes.map((l) => {
                const invalide = !noteValide(l.note)
                return (
                  <tr key={l.matricule} className="border-b border-slate-100 last:border-0">
                    <td className="px-5 py-4 align-top">
                      <button type="button" className="font-bold text-accent hover:underline">
                        {l.matricule}
                      </button>
                    </td>
                    <td className="px-5 py-4 align-top text-slate-700">{l.nom}</td>
                    <td className="px-5 py-4 align-top">
                      <input
                        value={l.note}
                        onChange={(e) => modifier(l.matricule, 'note', e.target.value)}
                        placeholder="—"
                        aria-label={`Note de ${l.nom}`}
                        aria-invalid={invalide}
                        className={`w-24 rounded-lg border bg-white px-3 py-1.5 text-[15px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:ring-2 ${
                          invalide
                            ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                            : 'border-slate-300 focus:border-accent focus:ring-accent/20'
                        }`}
                      />
                      {invalide && (
                        <p className="mt-1 text-xs font-semibold text-red-600">Note vide ou entre 0 et 20 (RG-07).</p>
                      )}
                    </td>
                    <td className="px-5 py-4 align-top">
                      <input
                        value={l.observation}
                        onChange={(e) => modifier(l.matricule, 'observation', e.target.value)}
                        aria-label={`Observation pour ${l.nom}`}
                        className="w-full min-w-[260px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[15px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/20"
                      />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Carte>

      <p className="mt-3 text-right text-[13px]">
        <Link to="/enseignant/saisie-notes/recapitulatif" className="font-semibold text-accent hover:underline">
          Voir le récapitulatif des notes
        </Link>
      </p>
    </>
  )
}
