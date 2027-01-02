// En-tête commun à tous les écrans d'un espace :
// fil d'Ariane, titre, sous-titre et boutons d'action alignés à droite.
export default function PageHeader({ chemin, titre, sousTitre, actions }) {
  return (
    <div className="mb-5">
      {chemin && <div className="text-[13px] text-slate-500">{chemin}</div>}
      <div className="mt-2.5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-extrabold leading-tight text-marine">{titre}</h1>
          {sousTitre && <p className="mt-1 text-[15px] text-slate-500">{sousTitre}</p>}
        </div>
        {actions && <div className="sans-impression flex shrink-0 flex-wrap items-center gap-3 pt-1">{actions}</div>}
      </div>
    </div>
  )
}
