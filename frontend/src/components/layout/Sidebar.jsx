import { NavLink } from 'react-router-dom'
import { menus, roles } from '../../data/menus'
import Logo from '../common/Logo'

export default function Sidebar({ role, user, onNavigate, unread = 0 }) {
  const sections = menus[role].reduce((acc, item) => {
    if (!acc[item.section]) acc[item.section] = []
    acc[item.section].push(item)
    return acc
  }, {})
  return (
    <div className="flex h-full flex-col bg-navy text-white">
      <div className="border-b border-white/10 px-5 py-5">
        <Logo compact />
        <p className="mt-1 text-[10px] uppercase tracking-widest text-gold">SUP'PTIC</p>
      </div>

      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold text-xs font-bold text-navy">
          {roles[role]?.sigle || 'SG'}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{user?.username}</p>
          <p className="text-xs text-slate-300">{roles[role]?.label}</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Navigation principale">
        {Object.entries(sections).map(([section, items]) => (
          <div key={section} className="mt-4 first:mt-0">
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              {section}
            </p>
            {items.map((item) => (
              <NavLink
                key={item.path}
                to={`/${role}/${item.path}`}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white/15 text-white shadow-inner'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <span>{item.label}</span>
                {item.path === 'notifications' && unread > 0 && (
                  <span className="rounded-full bg-gold px-1.5 py-0.5 text-[10px] font-bold text-navy">{unread}</span>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 px-5 py-3 text-[11px] text-slate-400">
        SIGIS v1.0 · Gestion académique
      </div>
    </div>
  )
}
