import { useEffect } from 'react'

export default function NotificationToast({ toasts = [], onDismiss }) {
  useEffect(() => {
    if (!toasts.length) return undefined
    const timers = toasts.map((t) => setTimeout(() => onDismiss(t.id), 5000))
    return () => timers.forEach(clearTimeout)
  }, [toasts, onDismiss])

  if (!toasts.length) return null
  const tones = {
    success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    error: 'border-red-200 bg-red-50 text-red-800',
    info: 'border-royal/20 bg-blue-50 text-navy',
  }

  return (
    <div aria-live="polite" className="fixed bottom-4 right-4 z-[60] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={`sigis-fade flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm shadow-md ${tones[t.type] || tones.info}`}
        >
          <span>{t.message}</span>
          <button type="button" onClick={() => onDismiss(t.id)} aria-label="Fermer la notification" className="opacity-70 hover:opacity-100">
            ✕
          </button>
        </div>
      ))}
    </div>
  )
}
