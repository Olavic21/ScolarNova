import { Link, NavLink, Outlet } from 'react-router-dom'

const liens = [
  { label: 'Accueil', to: '/' },
  { label: 'ScolarNova', to: '/presentation' },
  { label: 'Cursus ITT', to: '/cursus/itt' },
  { label: 'Cursus IPT', to: '/cursus/ipt' },
  { label: 'Premier cycle', to: '/premier-cycle' },
  { label: 'Deuxième cycle', to: '/deuxieme-cycle' },
]

// Coque du site public : en-tête de navigation, contenu, pied de page.
// `actif` permet de forcer l'onglet en bleu (seule la page d'accueil l'est sur les maquettes).
// Sans `children`, le contenu est fourni par la route enfant (<Outlet />).
export default function PublicLayout({ actif, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sans-impression flex h-20 shrink-0 items-center justify-between gap-4 bg-white px-6 shadow-[0_1px_0_rgba(226,232,240,1)] lg:px-10 xl:px-12">
        <div className="flex min-w-0 items-center gap-6 xl:gap-10">
          <Link to="/" className="flex shrink-0 items-center gap-3">
            <span className="h-8 w-12 rounded-md bg-orange" />
            <span className="whitespace-nowrap text-[20px] font-extrabold tracking-tight text-marine xl:text-[22px]">ScolarNova</span>
          </Link>
          <nav className="flex min-w-0 items-center gap-2.5 xl:gap-7">
            {liens.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `whitespace-nowrap text-[15px] font-semibold transition hover:text-accent ${
                    (l.to === '/' && actif === '/') || (isActive && actif !== '/') ? 'text-accent' : 'text-marine'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <Link
          to="/connexion"
          className="shrink-0 whitespace-nowrap rounded-lg bg-accent px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 xl:px-6"
        >
          Se connecter
        </Link>
      </header>

      <main className="flex-1 px-12 py-9">{children ?? <Outlet />}</main>

      <footer className="flex flex-wrap items-center justify-between gap-3 bg-marine px-16 py-8 text-[13px] text-slate-200">
        <span>SUP'PTIC · École Nationale Supérieure des Postes, des Télécommunications et des TIC</span>
        <span>Le campus connecté, la gestion simplifiée.</span>
      </footer>
    </div>
  )
}
