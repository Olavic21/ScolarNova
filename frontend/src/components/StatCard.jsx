// Carte d'indicateur : libellé, grande valeur, précision colorée.
export default function StatCard({ titre, valeur, detail, couleurDetail = 'text-ok', className = '' }) {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${className}`}>
      <div className="text-[13px] text-slate-500">{titre}</div>
      <div className="mt-1.5 text-[30px] font-extrabold leading-tight text-marine">{valeur}</div>
      {detail && <div className={`mt-1.5 text-[13px] font-bold ${couleurDetail}`}>{detail}</div>}
    </div>
  )
}
