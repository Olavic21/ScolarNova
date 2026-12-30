export default function Pagination({ page, pages, total, size, onPageChange }) {
  if (!total || pages <= 1) return null
  const debut = (page - 1) * size + 1
  const fin = Math.min(page * size, total)
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-xs text-muted">
      <span>
        Affichage de <strong className="text-ink">{debut}–{fin}</strong> sur <strong className="text-ink">{total}</strong>
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded border border-line px-2.5 py-1 disabled:opacity-40 hover:bg-slate-50"
        >
          Précédent
        </button>
        <span className="px-3 font-semibold text-navy">Page {page} / {pages}</span>
        <button
          type="button"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
          className="rounded border border-line px-2.5 py-1 disabled:opacity-40 hover:bg-slate-50"
        >
          Suivant
        </button>
      </div>
    </div>
  )
}
