import { useState } from 'react'
import { NavLink, Outlet, Navigate, useNavigate } from 'react-router-dom'
import { menus, roles } from '../data/menus'

// Coque applicative des espaces connectés : barre latérale, barre supérieure, contenu.
export default function Layout({ role }) {
  const navigate = useNavigate()
  const [menuOuvert, setMenuOuvert] = useState(false)
  // Un utilisateur ne peut ouvrir que l'espace de son propre rôle
  if (localStorage.getItem('role') !== role) return <Navigate to="/connexion" replace />

  const infos = roles[role]
  const quitter = () => {
    localStorage.removeItem('role')
    navigate('/connexion')
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="sans-impression sticky top-0 flex h-screen w-[264px] shrink-0 flex-col bg-marine text-white">
        <div className="px-6 pb-5 pt-7 text-center">
          <div className="mx-auto h-8 w-12 rounded-md bg-orange" />
          <div className="mt-3 text-2xl font-extrabold leading-none tracking-tight">ScolarNova</div>
          <div className="mt-1.5 text-[11px] font-semibold tracking-[0.18em] text-slate-200">SUP'PTIC</div>
        </div>

        <div className="flex items-center gap-3 border-b border-white/10 px-5 pb-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-[13px] font-bold">
            {infos.sigle}
          </div>
          <div className="min-w-0">
            <div className="text-[15px] font-bold leading-tight">{infos.label}</div>
            {infos.sousTitre && <div className="truncate text-xs text-slate-300">{infos.sousTitre}</div>}
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
          {menus[role].map((m) => (
            <NavLink
              key={m.path}
              to={`/${role}/${m.path}`}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3.5 py-3 text-[15px] font-semibold transition ${
                  isActive ? 'bg-accent text-white' : 'text-slate-100 hover:bg-white/10'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`h-3.5 w-3.5 shrink-0 rounded-[4px] ${isActive ? 'bg-white/80' : 'bg-slate-400/70'}`} />
                  <span>{m.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sans-impression sticky top-0 z-10 flex h-[72px] items-center justify-between gap-6 border-b border-slate-200 bg-white px-8">
          <input
            placeholder={infos.recherche}
            aria-label="Recherche"
            className="w-full max-w-[765px] rounded-lg bg-slate-100 px-4 py-2.5 text-[15px] text-slate-700 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-accent/30"
          />
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenuOuvert(!menuOuvert)}
              className="flex items-center gap-1.5 text-[15px] font-bold text-marine"
            >
              {infos.label}
              <span className="text-[9px]">▼</span>
            </button>
            {menuOuvert && (
              <div className="absolute right-0 z-20 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                <div className="px-3 py-2 text-xs text-slate-500">{infos.sousTitre || infos.label}</div>
                <button
                  type="button"
                  onClick={quitter}
                  className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-marine hover:bg-slate-100"
                >
                  Se déconnecter
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
