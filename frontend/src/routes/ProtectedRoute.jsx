import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { ESPACES } from '../data/menus'
import LoadingSpinner from '../components/ui/LoadingSpinner'

/** Vérifie la session auprès du Backend et le rôle attendu (jamais localStorage). */
export default function ProtectedRoute({ role }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingSpinner label="Vérification de la session…" />
      </div>
    )
  }
  if (!user) return <Navigate to="/connexion" state={{ from: location }} replace />
  if (role && user.role !== role) return <Navigate to={ESPACES[user.role] || '/connexion'} replace />
  return <Outlet />
}
