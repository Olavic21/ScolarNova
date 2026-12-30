import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { ESPACES, roles } from '../../data/menus'
import Logo from '../../components/common/Logo'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

const portails = {
  gestion: {
    titre: 'Espace de gestion',
    description: 'Administration, scolarité, enseignants et personnel administratif.',
    identifiant: 'Identifiant',
    placeholder: 'Votre identifiant professionnel',
  },
  etudiant: {
    titre: 'Espace étudiant',
    description: 'Accédez à votre dossier, vos résultats et votre emploi du temps.',
    identifiant: 'Matricule ou identifiant',
    placeholder: 'Votre matricule ou identifiant',
  },
}

function PageCadre({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas lg:flex-row">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-navy px-12 py-14 text-white lg:flex lg:w-1/2">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full border border-gold/20" />
        <div className="relative">
          <Logo light />
          <div className="mt-16 max-w-md">
            <span className="inline-block border-l-2 border-gold pl-3 text-xs font-semibold uppercase tracking-widest text-gold">
              Système Intégré de Gestion des Informations Scolaires
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight">
              L'intelligence au service de la gestion académique.
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-slate-300">
              Une plateforme unique pour piloter les dossiers étudiants, les inscriptions,
              les évaluations, les emplois du temps et les documents officiels de SUP'PTIC.
            </p>
          </div>
        </div>
        <div className="relative grid grid-cols-2 gap-4 border-t border-white/10 pt-8 text-xs text-slate-300">
          <div><strong className="block text-white">5 espaces métier</strong>Gestion, scolarité, enseignant, étudiant et administratif</div>
          <div><strong className="block text-white">Sécurité & traçabilité</strong>Contrôle des accès par rôle et journal des opérations</div>
        </div>
      </aside>
      <main className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Logo /></div>
          {children}
          <p className="mt-6 text-center text-xs text-muted">
            SIGIS · SUP'PTIC · École Nationale Supérieure des Postes, des Télécommunications et des TIC
          </p>
        </div>
      </main>
    </div>
  )
}

function PortalSelection() {
  const location = useLocation()

  return (
    <PageCadre>
      <section className="sigis-card p-8">
        <h2 className="text-2xl font-bold text-navy">Bienvenue sur SIGIS</h2>
        <p className="mt-1 text-sm text-muted">Choisissez votre espace pour continuer.</p>
        <div className="mt-6 space-y-3">
          {Object.entries(portails).map(([portal, details]) => (
            <Link
              key={portal}
              to={`/connexion/${portal}`}
              state={location.state}
              className="block rounded-xl border border-line p-4 transition hover:border-royal hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-royal"
            >
              <span className="block font-semibold text-navy">{details.titre}</span>
              <span className="mt-1 block text-sm text-muted">{details.description}</span>
            </Link>
          ))}
        </div>
      </section>
    </PageCadre>
  )
}

function LoginForm({ portal }) {
  const { user, loading, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const details = portails[portal]

  if (!loading && user) {
    return <Navigate to={ESPACES[user.role] || '/connexion'} replace />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (!username.trim() || !password) {
      setError('Veuillez saisir votre identifiant et votre mot de passe.')
      return
    }

    setSubmitting(true)
    try {
      const profil = await login(username.trim(), password, portal, remember)
      const cible = location.state?.from?.pathname || ESPACES[profil.role] || '/connexion'
      navigate(cible, { replace: true })
    } catch (err) {
      setError(err.status === 429
        ? 'Trop de tentatives. Veuillez patienter quelques minutes avant de réessayer.'
        : err.status === 401
          ? 'Identifiants invalides ou compte désactivé.'
          : err.status === 403
            ? err.message
            : err.message || 'La connexion a échoué. Veuillez réessayer.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageCadre>
      <section className="sigis-card p-8">
        <Link to="/connexion" className="text-sm font-medium text-royal hover:underline">
          &larr; Choisir un autre espace
        </Link>
        <div className="mb-6 mt-5">
          <h2 className="text-2xl font-bold text-navy">{details.titre}</h2>
          <p className="mt-1 text-sm text-muted">
            {details.description} Utilisez les identifiants fournis par l'administration.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label={details.identifiant}
            name="username"
            autoComplete="username"
            placeholder={details.placeholder}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
            disabled={submitting}
          />
          <div>
            <div className="flex items-end gap-2">
              <Input
                label="Mot de passe"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Votre mot de passe"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                disabled={submitting}
                className="min-w-0 flex-1"
              />
              <button
                type="button"
                className="mb-0.5 rounded px-2 py-2 text-sm font-medium text-royal hover:bg-blue-50"
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? 'Masquer' : 'Afficher'}
              </button>
            </div>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="h-4 w-4 rounded border-line text-royal focus:ring-royal"
            />
            Se souvenir de moi sur cet appareil
          </label>
          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          <Button type="submit" loading={submitting} className="w-full py-2.5">
            Se connecter
          </Button>
        </form>
        <div className="mt-6 border-t border-line pt-4 text-xs text-muted">
          Les droits d'accès sont vérifiés par SIGIS selon le rôle associé à votre compte.
          {portal === 'gestion' && ` Rôles de gestion : ${Object.entries(roles).filter(([role]) => role !== 'etudiant').map(([, role]) => role.label).join(', ')}.`}
        </div>
      </section>
    </PageCadre>
  )
}

export default function LoginPage() {
  const location = useLocation()
  const portal = location.pathname.split('/')[2]
  if (!portal) return <PortalSelection />
  if (!portails[portal]) return <Navigate to="/connexion" replace />
  return <LoginForm key={portal} portal={portal} />
}
