import Breadcrumb from '../ui/Breadcrumb'

export default function PageHeader({ titre, sousTitre, actions, chemin = [] }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <Breadcrumb items={[{ label: 'Accueil' }, ...chemin.map((label) => ({ label })), { label: titre }]} />
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy">{titre}</h1>
        {sousTitre && <p className="mt-1 text-sm text-muted">{sousTitre}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
