import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { api } from '../../services/api'
import { roles } from '../../data/menus'
import useDebounce from '../../hooks/useDebounce'

export default function Header({ role, onOpenMenu }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [open, setOpen] = useState(false)
  const debounced = useDebounce(query, 250)
  const boxRef = useRef(null)

  useEffect(() => {
    if (debounced.trim().length < 2) {
      setResults([])
      return undefined
    }
    let actif = true
    api.get(`/api/recherche?q=${encodeURIComponent(debounced.trim())}`)
      .then((data) => actif && setResults(data.items || []))
      .catch(() => actif && setResults([]))
    return () => { actif = false }
  }, [debounced])

  useEffect(() => {
    const handle = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  const quitter = async () => {
    await logout()
    navigate('/connexion', { replace: true })
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Ouvrir le menu"
          className="rounded-lg border border-line p-2 text-navy lg:hidden"
        >
          ☰
        </button>
        <div ref={boxRef} className="relative w-48 sm:w-72 md:w-96">
          <input
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setOpen(true) }}
            onFocus={() => setOpen(true)}
            placeholder="Rechercher un étudiant, une UE, un document…"
            aria-label="Recherche globale"
            className="sigis-input pl-3 text-xs"
          />
          {open && debounced.trim().length >= 2 && (
            <div className="absolute left-0 right-0 top-full z-40 mt-1 rounded-lg border border-line bg-white py-1 shadow-lg">
              {results.length === 0 ? (
                <p className="px-3 py-3 text-xs text-muted">Aucun résultat pour « {debounced} »</p>
              ) : (
                results.map((r) => (
                  <button
                    key={`${r.type}-${r.id}`}
                    type="button"
                    onClick={() => {
                      setOpen(false)
                      setQuery('')
                      navigate(r.href)
                    }}
                    className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-slate-50"
                  >
                    <span className="truncate font-semibold text-navy">{r.label}</span>
                    <span className="shrink-0 text-[10px] uppercase text-muted">{r.type}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          to={`/${role}/notifications`}
          aria-label="Notifications"
          className="rounded-lg border border-line px-2.5 py-2 text-sm text-navy hover:bg-slate-50"
        >
          ◔
        </Link>
        <div className="hidden text-right sm:block">
          <p className="text-xs font-semibold text-navy">{user?.username}</p>
          <p className="text-[11px] text-muted">{roles[role]?.label}</p>
        </div>
        <button
          type="button"
          onClick={quitter}
          className="rounded-lg bg-navy px-3 py-2 text-xs font-semibold text-white hover:bg-navy-700"
        >
          Déconnexion
        </button>
      </div>
    </header>
  )
}
