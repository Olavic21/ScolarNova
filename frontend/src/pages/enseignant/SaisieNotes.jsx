import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import { classeCC2 } from '../../data/mock'

export default function SaisieNotes() {
  const [lignes, setLignes] = useState(classeCC2.etudiants)
  const [message, setMessage] = useState('')

  const modifier = (matricule, champ, valeur) =>
    setLignes(lignes.map((l) => (l.matricule === matricule ? { ...l, [champ]: valeur } : l)))

  // Règle RG-07 : une note est comprise entre 0 et 20
  const noteInvalide = (n) => n !== '' && (isNaN(Number(n)) || Number(n) < 0 || Number(n) > 20)
  const erreurs = lignes.some((l) => noteInvalide(l.note))

  const enregistrer = (texte) => {
    if (erreurs) return setMessage('Corrigez les notes : elles doivent être comprises entre 0 et 20.')
    setMessage(texte)
  }

  return (
    <>
      <PageHeader
        chemin={`Accueil / Saisie des notes / ${classeCC2.evaluation}`}
        titre="Saisie des notes"
        sousTitre={`${classeCC2.ue} · ${classeCC2.groupe} · ${classeCC2.evaluation}`}
        actions={
          <>
            <Bouton secondaire onClick={() => enregistrer('Brouillon enregistré.')}>
              Enregistrer le brouillon
            </Bouton>
            <Bouton onClick={() => enregistrer('Notes soumises à la scolarité.')}>
              Soumettre à la scolarité
            </Bouton>
          </>
        }
      />
      {message && <p className="mb-3 text-sm font-semibold text-marine">{message}</p>}
      <Carte>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-bold text-slate-600">
            <tr>
              <th className="p-3">Matricule</th>
              <th className="p-3">Nom & Prénom</th>
              <th className="p-3">Note /20</th>
              <th className="p-3">Observation</th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((l) => (
              <tr key={l.matricule} className="border-t border-slate-100">
                <td className="p-3 font-bold text-accent">{l.matricule}</td>
                <td className="p-3">{l.nom}</td>
                <td className="p-3">
                  <input
                    value={l.note}
                    onChange={(e) => modifier(l.matricule, 'note', e.target.value)}
                    placeholder="—"
                    className={`w-20 rounded border px-2 py-1 ${
                      noteInvalide(l.note) ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                </td>
                <td className="p-3">
                  <input
                    value={l.observation}
                    onChange={(e) => modifier(l.matricule, 'observation', e.target.value)}
                    className="w-full rounded border border-slate-300 px-2 py-1"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Carte>
    </>
  )
}
