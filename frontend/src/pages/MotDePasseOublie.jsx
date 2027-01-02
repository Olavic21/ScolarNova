import { useState } from 'react'
import { Link } from 'react-router-dom'
import PublicLayout from '../components/PublicLayout'

export default function MotDePasseOublie() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [erreur, setErreur] = useState('')

  const envoyer = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErreur('Veuillez saisir une adresse e-mail institutionnelle valide.')
      setMessage('')
      return
    }
    setErreur('')
    setMessage("Si un compte existe pour cette adresse, un lien de réinitialisation valable 30 minutes a été envoyé.")
  }

  return (
    <PublicLayout>
      <div className="mx-auto max-w-[640px] rounded-2xl border border-slate-200 bg-white px-8 py-10 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:px-10">
        <h1 className="text-[26px] font-extrabold leading-tight text-marine">Récupération du mot de passe</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-slate-500">
          Saisissez votre adresse e-mail institutionnelle. Un lien de réinitialisation valable 30 minutes vous sera
          envoyé.
        </p>

        <label className="mt-6 block">
          <span className="text-[13px] font-bold text-marine">Adresse e-mail institutionnelle</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="prenom.nom@scolarnova.com"
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-4 py-3.5 text-[15px] outline-none placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </label>

        {erreur && <p className="mt-3 text-sm font-semibold text-red-600">{erreur}</p>}
        {message && <p className="mt-3 text-sm font-semibold text-ok">{message}</p>}

        <button
          type="button"
          onClick={envoyer}
          className="mt-6 w-full rounded-lg bg-accent py-3.5 text-[15px] font-bold text-white transition hover:bg-blue-700"
        >
          Envoyer le lien
        </button>

        <div className="mt-5 text-center">
          <Link to="/connexion" className="text-sm font-bold text-accent hover:underline">
            Retour à la connexion
          </Link>
        </div>
      </div>
    </PublicLayout>
  )
}
