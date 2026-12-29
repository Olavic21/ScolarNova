export default function PageHeader({ chemin, titre, sousTitre, actions }) {
  return (
    <div className="mb-5">
      <div className="text-xs text-slate-500">{chemin}</div>
      <div className="mt-3 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-marine">{titre}</h1>
          {sousTitre && <p className="mt-1 text-slate-500">{sousTitre}</p>}
        </div>
        <div className="flex gap-3">{actions}</div>
      </div>
    </div>
  )
}
