// Conteneur blanc arrondi. `titre` ajoute un titre de section (h2) en haut de la carte.
export default function Carte({ titre, children, className = '' }) {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${className}`}>
      {titre && <h2 className="mb-3.5 text-[19px] font-extrabold leading-snug text-marine">{titre}</h2>}
      {children}
    </div>
  )
}
