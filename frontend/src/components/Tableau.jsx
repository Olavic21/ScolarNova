// Tableau réutilisable.
// colonnes = [{ cle, titre, rendu?(ligne, index), className? }]
// lignes   = tableau d'objets
// cleLigne = nom de propriété ou fonction (ligne) => clé React unique
export default function Tableau({ colonnes, lignes = [], cleLigne, vide = 'Aucune donnée à afficher.', className = '' }) {
  const cle = (l, i) => (typeof cleLigne === 'function' ? cleLigne(l, i) : l?.[cleLigne] ?? i)
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full text-left text-[15px]">
        <thead>
          <tr className="bg-slate-100">
            {colonnes.map((c) => (
              <th key={c.cle} className="whitespace-nowrap px-5 py-3 text-[13px] font-bold text-slate-700">
                {c.titre}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lignes.length === 0 ? (
            <tr>
              <td colSpan={colonnes.length} className="px-5 py-8 text-center text-sm text-slate-500">
                {vide}
              </td>
            </tr>
          ) : (
            lignes.map((l, i) => (
              <tr key={cle(l, i)} className="border-b border-slate-100 last:border-0">
                {colonnes.map((c) => (
                  <td key={c.cle} className={`px-5 py-4 align-middle text-slate-700 ${c.className || ''}`}>
                    {c.rendu ? c.rendu(l, i) : l[c.cle] ?? '—'}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
