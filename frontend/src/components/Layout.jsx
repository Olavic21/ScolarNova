import { NavLink, Outlet, Navigate, useNavigate } from 'react-router-dom'
import { menus, roles } from '../data/menus'

export default function Layout({ role }) {
  const navigate = useNavigate()
  // Un utilisateur ne peut ouvrir que l'espace de son propre rôle
  if (localStorage.getItem('role') !== role) return <Navigate to="/connexion" replace />

  const quitter = () => {
    localStorage.removeItem('role')
    navigate('/connexion')
  }

  return (
    <div className="flex min-h-screen">
      <aside className="w-60 shrink-0 bg-marine text-white">
        <div className="px-6 pt-6 text-center">
          <div className="mx-auto h-8 w-12 rounded-md bg-orange" />
          <div className="mt-3 text-2xl font-extrabold">ScolarNova</div>
          <div className="text-xs">SUP'PTIC</div>
        </div>
        <div className="mt-6 flex items-center gap-3 border-b border-white/10 px-5 pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-xs font-bold">
            {roles[role].sigle}
          </div>
          <div className="text-sm font-semibold">{roles[role].label}</div>
        </div>
        <nav className="space-y-1 p-2">
          {menus[role].map((m) => (
            <NavLink
              key={m.path}
              to={`/${role}/${m.path}`}
              className={({ isActive }) =>
                `block rounded-lg px-4 py-2.5 text-sm font-semibold ${
                  isActive ? 'bg-accent text-white' : 'text-slate-200 hover:bg-white/10'
                }`
              }
            >
              {m.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex-1">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-7 py-3">
          <input
            placeholder="Rechercher une UE, une classe, un étudiant..."
            className="w-1/2 rounded-lg bg-slate-100 px-4 py-2 text-sm outline-none"
          />
          <button onClick={quitter} className="text-sm font-bold text-marine">
            {roles[role].label} · Se déconnecter
          </button>
        </header>
        <main className="p-7">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
