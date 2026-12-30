export default function StatCard({ label, value, hint, icon, accent = false }) {
  return (
    <div className={`sigis-card p-5 ${accent ? 'border-l-4 border-l-gold' : ''}`}>
      <div className="flex items-start justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</span>
        {icon && <span className="text-lg text-navy/60" aria-hidden="true">{icon}</span>}
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight text-navy">
        {value === null || value === undefined ? '—' : value}
      </p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  )
}
