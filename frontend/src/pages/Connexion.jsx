import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { roles } from '../data/menus'
import Bouton from '../components/Bouton'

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
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-11 py-4">
        <div className="h-5 w-8 rounded bg-orange" />
        <span className="text-xl font-extrabold text-marine">ScolarNova</span>
      </header>

      <main className="flex-1 px-4 py-10">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-center text-3xl font-extrabold text-marine">Connexion à ScolarNova</h1>
          <p className="mt-2 text-center text-sm text-slate-500">
            Choisissez votre profil pour accéder à votre espace
          </p>

          <div className="mt-6 grid grid-cols-3 gap-4">
            {profils.map((p) => (
              <button
                key={p.id}
                onClick={() => setProfil(p.id)}
                className={`rounded-xl border p-5 text-center ${
                  profil === p.id ? 'border-accent' : 'border-slate-200'
                }`}
              >
                <div className={`mx-auto h-10 w-10 rounded-full ${p.couleur}`} />
                <div className="mt-3 font-extrabold text-marine">{roles[p.id].label}</div>
                <div className="mt-1 text-xs text-slate-500">{p.texte}</div>
              </button>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <label className="text-sm font-semibold">
              Identifiant
              <input
                value={identifiant}
                onChange={(e) => setIdentifiant(e.target.value)}
                placeholder="Matricule ou e-mail"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"
              />
            </label>
            <label className="text-sm font-semibold">
              Mot de passe
              <input
                type="password"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal"
              />
            </label>
          </div>

          {erreur && <p className="mt-3 text-sm text-red-600">{erreur}</p>}
          <div className="mt-5">
            <Bouton onClick={seConnecter} className="w-full">Se connecter</Bouton>
          </div>
          <p className="mt-4 text-center text-sm font-bold text-accent">Mot de passe oublié ?</p>
        </div>
      </main>

      <footer className="flex justify-between bg-marine px-14 py-8 text-sm text-slate-200">
        <span>SUP'PTIC · École Nationale Supérieure des Postes, des Télécommunications et des TIC</span>
        <span>Le campus connecté, la gestion simplifiée.</span>
      </footer>
    </div>
  )
}
