export function formatDate(value) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(d)
}

export function formatDateTime(value) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(d)
}

export function formatNumber(value) {
  return value === null || value === undefined ? '—' : new Intl.NumberFormat('fr-FR').format(value)
}

export function csvExport(filename, headers, rows) {
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const content = [headers.map(escape).join(';'), ...rows.map((r) => r.map(escape).join(';'))].join('\r\n')
  const blob = new Blob(['\uFEFF', content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export const STATUT_LABELS = {
  brouillon: { label: 'Brouillon', tone: 'gold' },
  publiee: { label: 'Publiée', tone: 'success' },
  verrouillee: { label: 'Verrouillée', tone: 'navy' },
  active: { label: 'Active', tone: 'success' },
  en_attente: { label: 'En attente', tone: 'warning' },
  annulee: { label: 'Annulée', tone: 'danger' },
}
