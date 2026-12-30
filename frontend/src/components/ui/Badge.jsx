const tones = {
  neutral: 'bg-slate-100 text-slate-700',
  navy: 'bg-navy/10 text-navy',
  royal: 'bg-royal/10 text-royal-600',
  gold: 'bg-gold-soft text-[#8a6b24]',
  success: 'bg-emerald-50 text-emerald-700',
  warning: 'bg-amber-50 text-amber-700',
  danger: 'bg-red-50 text-red-700',
}

export default function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone] || tones.neutral} ${className}`}
    >
      {children}
    </span>
  )
}
