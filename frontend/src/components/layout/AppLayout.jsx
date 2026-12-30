import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { api } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'
import Header from './Header'
import Sidebar from './Sidebar'

export default function AppLayout({ role }) {
  const { user } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    let actif = true
    api.get('/api/notifications/stats')
      .then((data) => actif && setUnread(data.non_lues || 0))
      .catch(() => {})
    const refresh = () => {
      api.get('/api/notifications/stats').then((d) => actif && setUnread(d.non_lues || 0)).catch(() => {})
    }
    window.addEventListener('sigis:notifications-changed', refresh)
    return () => { actif = false; window.removeEventListener('sigis:notifications-changed', refresh) }
  }, [])

  return (
    <div className="flex min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 shrink-0 lg:block">
        <Sidebar role={role} user={user} unread={unread} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy/50" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <aside className="relative h-full w-72 max-w-[85vw]">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Fermer le menu"
              className="absolute right-2 top-2 z-10 rounded p-1 text-white/80 hover:text-white"
            >
              ✕
            </button>
            <Sidebar role={role} user={user} unread={unread} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <Header role={role} onOpenMenu={() => setMobileOpen(true)} />
        <main className="sigis-fade flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
