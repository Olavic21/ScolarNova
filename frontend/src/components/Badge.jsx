// Pastille de statut. Couleurs disponibles : vert, orange, rouge, bleu, gris, marine.
const couleurs = {
  vert: 'bg-green-100 text-green-700',
  orange: 'bg-amber-100 text-amber-700',
  rouge: 'bg-red-100 text-red-600',
  bleu: 'bg-blue-100 text-blue-700',
  gris: 'bg-slate-100 text-slate-600',
  marine: 'bg-marine/10 text-marine',
}

// Raccourci pratique : déduit la couleur d'un libellé de statut fréquent.
function couleurStatut(statut) {
  const s = String(statut || '').toLowerCase()
  if (/(valid|admis|actif|active|publi|disponible|OK|clôtur|clotur|réinscrit|reinscrit|fourni|payé|paye|programmée|programmee|présent|present)/.test(s)) return 'vert'
  if (/(attente|cours|vérifier|verifier|fournir|planifi|à publier|a publier|incomplet|dette|modifier|programm|suspendu|congé|conge)/.test(s)) return 'orange'
  if (/(ajourn|rejet|manqu|incomplet|non planifi|refus|absent|bloqu)/.test(s)) return 'rouge'
  return 'gris'
}

export default function Badge({ children, couleur, className = '' }) {
  const teinte = couleur || couleurStatut(children)
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold leading-none ${couleurs[teinte] || couleurs.gris} ${className}`}>
      {children}
    </span>
  )
}
