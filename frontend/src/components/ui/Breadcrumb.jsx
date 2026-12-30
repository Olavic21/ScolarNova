export default function Breadcrumb({ items = [] }) {
  return (
    <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-1 text-xs text-muted">
      {items.map((item, i) => (
        <span key={item.label} className="flex items-center gap-1">
          {i > 0 && <span aria-hidden="true" className="text-slate-300">/</span>}
          {item.onClick ? (
            <button type="button" onClick={item.onClick} className="hover:text-royal hover:underline">
              {item.label}
            </button>
          ) : (
            <span className={i === items.length - 1 ? 'font-semibold text-navy' : ''}>{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}
