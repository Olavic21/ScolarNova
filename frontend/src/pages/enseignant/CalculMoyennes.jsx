import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import { notesMoyennes } from '../../data/mockEnseignant'

const enNombre = (valeur) => {
  const texte = String(valeur ?? '').trim().replace(',', '.')
  if (texte === '') return null
  const nombre = Number(texte)
  return Number.isFinite(nombre) ? nombre : null
}

// Formule de l'UE : (CC1 + TP + 3 × Examen) / 5, arrondie à une décimale
// Une note manquante rend la moyenne incomplète.
const calculerMoyenne = (ligne) => {
  const cc1 = enNombre(ligne.cc1)
  const tp = enNombre(ligne.tp)
  const examen = enNombre(ligne.examen)
  if (cc1 === null || tp === null || examen === null) return ''
  return ((cc1 + tp + 3 * examen) / 5).toFixed(1).replace('.', ',')
}

export default function CalculMoyennes() {
  const [lignes, setLignes] = useState(notesMoyennes)
  const [message, setMessage] = useState('')

  const recalculer = () => {
    setLignes((actuelles) => actuelles.map((l) => ({ ...l, moyenne: calculerMoyenne(l) })))
    setMessage('Moyennes recalculées à partir des notes saisies.')
  }

  const colonnes = [
    {
      cle: 'matricule',
      titre: 'Matricule',
      rendu: (l) => (
        <button type="button" className="font-bold text-accent hover:underline">
          {l.matricule}
        </button>
      ),
    },
    { cle: 'nom', titre: 'Nom & Prénom' },
    { cle: 'cc1', titre: 'Contrôle 1 (×1)' },
    { cle: 'tp', titre: 'TP (×1)' },
    { cle: 'examen', titre: 'Examen (×3)', rendu: (l) => l.examen || '—' },
    {
      cle: 'moyenne',
      titre: 'Moyenne UE',
      rendu: (l) => {
        if (!l.moyenne) return <Badge couleur="orange">Incomplet</Badge>
        const note = enNombre(l.moyenne)
        const misEnAvant = note !== null && note >= 15
        return <span className={`font-bold ${misEnAvant ? 'text-amber-600' : 'text-marine'}`}>{l.moyenne}</span>
      },
    },
  ]

  return (
    <>
      <PageHeader
        chemin="Accueil / Calcul des moyennes"
        titre="Calcul des moyennes"
        sousTitre="Pondération automatique selon les coefficients"
        actions={
          <>
            <Bouton secondaire onClick={recalculer}>Recalculer</Bouton>
            <Bouton onClick={() => setMessage('Moyennes publiées aux étudiants.')}>Publier les moyennes</Bouton>
          </>
        }
      />

      {message && (
        <p role="status" className="mb-4 text-sm font-semibold text-ok">
          {message}
        </p>
      )}

      <Carte>
        <Tableau colonnes={colonnes} lignes={lignes} cleLigne="matricule" />
        <p className="mt-3 px-2 text-[13px] text-slate-500">Formule : (CC1 + TP + 3 × Examen) / 5</p>
      </Carte>
    </>
  )
}
