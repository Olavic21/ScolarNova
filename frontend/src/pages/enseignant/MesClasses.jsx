import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Bouton from '../../components/Bouton'
import { classesEnseignant } from '../../data/mockEnseignant'

export default function MesClasses() {
  const navigate = useNavigate()
  const [message, setMessage] = useState('')

  return (
    <>
      <PageHeader
        chemin="Accueil / Mes classes"
        titre="Mes classes"
        sousTitre="Classes dont vous assurez l'enseignement"
        actions={
          <Bouton secondaire onClick={() => setMessage("Toutes vos classes de l'année 2025 – 2026 sont affichées ci-dessous.")}>
            Voir toutes les classes
          </Bouton>
        }
      />

      {message && (
        <p role="status" className="mb-4 text-sm font-semibold text-marine">
          {message}
        </p>
      )}

      <div className="grid grid-cols-2 gap-5">
        {classesEnseignant.map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => navigate(`/enseignant/mes-classes/${c.slug}`)}
            className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-accent hover:shadow-md"
          >
            <div className="text-xl font-extrabold leading-snug text-marine">{c.nom}</div>
            <div className="mt-1 text-sm text-slate-500">{c.ues}</div>
            <div className="mt-4 flex gap-7">
              <div>
                <div className="text-2xl font-extrabold leading-tight text-accent">{c.etudiants}</div>
                <div className="mt-0.5 text-[13px] text-marine">étudiants</div>
              </div>
              <div>
                <div className="text-2xl font-extrabold leading-tight text-marine">{c.nbUe}</div>
                <div className="mt-0.5 text-[13px] text-marine">UE</div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </>
  )
}
