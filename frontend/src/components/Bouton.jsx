// Bouton de l'application : primaire (bleu) par défaut, `secondaire` = blanc bordé.
// `type="button"` par défaut pour éviter les soumissions involontaires de formulaire.
export default function Bouton({ children, secondaire = false, className = '', type = 'button', ...props }) {
  const style = secondaire
    ? 'border border-slate-300 bg-white text-marine hover:bg-slate-50'
    : 'bg-accent text-white hover:bg-blue-700'
  return (
    <button
      type={type}
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${style} ${className}`}
    >
      {children}
    </button>
  )
}
