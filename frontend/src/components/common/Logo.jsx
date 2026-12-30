const logoUrl = '/assets/branding/sigis-logo-officiel.jpeg'

export default function Logo({ light = false, compact = false, className = '', size = 'md' }) {
  const sizes = { sm: 'h-8', md: 'h-12', lg: 'h-20' }
  if (compact) {
    return (
      <span className={`inline-flex items-center rounded-lg bg-white px-2 py-1.5 ${className}`}>
        <img src={logoUrl} alt="SIGIS" className={`w-auto object-contain ${sizes[size] || sizes.md}`} />
      </span>
    )
  }
  return (
    <span className={`inline-flex flex-col ${className}`}>
      <img src={logoUrl} alt="SIGIS — Système Intégré de Gestion des Informations Scolaires" className={`w-auto object-contain ${sizes[size] || sizes.md}`} />
      {light && <span className="mt-1 text-[10px] tracking-wide text-slate-300">L'intelligence au service de la gestion académique</span>}
    </span>
  )
}
