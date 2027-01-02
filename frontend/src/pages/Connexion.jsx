import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PublicLayout from '../components/PublicLayout'
import { roles } from '../data/menus'

const profils = [
  { id: 'administrateur', texte: "Gestion complète de l'établissement", couleur: 'bg-marine' },
  { id: 'scolarite', texte: 'Dossiers et publication des résultats', couleur: 'bg-orange' },
  { id: 'enseignant', texte: 'Notes et classes', couleur: 'bg-accent' },
  { id: 'etudiant', texte: 'Notes et documents', couleur: 'bg-ok' },
]

export default function Connexion() {
  const [profil, setProfil] = useState('etudiant')
  const [identifiant, setIdentifiant] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [erreur, setErreur] = useState('')
  const navigate = useNavigate()

  const seConnecter = () => {
    if (!identifiant.trim() || !motDePasse.trim()) {
      setErreur('Veuillez renseigner votre identifiant et votre mot de passe.')
      return
    }
    // Connexion simulée : l'appel à POST /api/auth/login viendra avec le back-end
    localStorage.setItem('role', profil)
    navigate(`/${profil}`)
  }

  return (
    <PublicLayout>
      <div className="mx-auto max-w-[880px] rounded-2xl border border-slate-200 bg-white px-8 py-10 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:px-10">
        <h1 className="text-center text-[30px] font-extrabold leading-tight text-marine">Connexion à ScolarNova</h1>
        <p className="mt-2 text-center text-[15px] text-slate-500">
          Choisissez votre profil pour accéder à votre espace
        </p>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {profils.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setProfil(p.id)
                setErreur('')
              }}
              aria-pressed={profil === p.id}
              className={`rounded-xl border bg-white px-4 py-6 text-center transition ${
                profil === p.id ? 'border-accent ring-1 ring-accent' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className={`mx-auto h-12 w-12 rounded-full ${p.couleur}`} />
              <div className="mt-3 text-[17px] font-extrabold text-marine">{roles[p.id].label}</div>
              <div className="mx-auto mt-1 max-w-[190px] text-[13px] leading-snug text-slate-500">{p.texte}</div>
            </button>
          ))}
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="text-[13px] font-bold text-marine">Identifiant</span>
            <input
              value={identifiant}
              onChange={(e) => setIdentifiant(e.target.value)}
              placeholder="Matricule ou e-mail"
              autoComplete="username"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-4 py-3.5 text-[15px] outline-none placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
          </label>
          <label className="block">
            <span className="text-[13px] font-bold text-marine">Mot de passe</span>
            <input
              type="password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              onKeyDown={(e) => e.key === 'Enter' && seConnecter()}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-4 py-3.5 text-[15px] outline-none placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
          </label>
        </div>

        {erreur && <p className="mt-4 text-sm font-semibold text-red-600">{erreur}</p>}

        <button
          type="button"
          onClick={seConnecter}
          className="mt-6 w-full rounded-lg bg-accent py-3.5 text-[15px] font-bold text-white transition hover:bg-blue-700"
        >
          Se connecter
        </button>

        <div className="mt-5 text-center">
          <Link to="/mot-de-passe-oublie" className="text-sm font-bold text-accent hover:underline">
            Mot de passe oublié ?
          </Link>
        </div>
      </div>
    </PublicLayout>
  )
}
