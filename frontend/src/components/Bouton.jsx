export default function Bouton({ children, secondaire, className = '', ...props }) {
  const style = secondaire
    ? 'border border-slate-300 bg-white text-marine'
    : 'bg-accent text-white'
  return (
    <button {...props} className={`rounded-lg px-4 py-2.5 text-sm font-bold ${style} ${className}`}>
      {children}
    </button>
  )
}
