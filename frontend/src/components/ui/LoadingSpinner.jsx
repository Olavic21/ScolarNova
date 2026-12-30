export default function LoadingSpinner({ size = 'md', label = 'Chargement…' }) {
  const dim = size === 'sm' ? 'h-4 w-4 border-2' : 'h-7 w-7 border-[3px]'
  return (
    <span role="status" aria-label={label} className="inline-flex items-center gap-2">
      <span className={`${dim} animate-spin rounded-full border-slate-200 border-t-royal`} />
      {size !== 'sm' && <span className="text-sm text-muted">{label}</span>}
    </span>
  )
}
