import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import exporterCsv from '../../utils/exporterCsv'
import { emploiDuTempsEtudiant as edt } from '../../data/mock'

const couleurs = {
  bleu: 'bg-blue-100 text-marine',
  jaune: 'bg-amber-100 text-amber-900',
  vert: 'bg-green-100 text-green-900',
  violet: 'bg-violet-100 text-violet-900',
}

export default function EmploiDuTemps() {
  const exporter = () =>
    exporterCsv('emploi-du-temps.csv', [
      ['Horaire', ...edt.jours],
      ...edt.horaires.map((h) => [
        h,
        ...edt.jours.map((j) => edt.creneaux[`${j}-${h}`]?.texte ?? '—'),
      ]),
    ])

  return (
    <>
      <PageHeader
        chemin="Accueil / Emploi du temps"
        titre="Mon emploi du temps"
        sousTitre="Semaine du 30/11 au 06/12/2026"
        actions={<Bouton secondaire onClick={exporter}>Exporter</Bouton>}
      />

      <Carte>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[15px]">
            <thead>
              <tr className="bg-slate-100">
                <th className="w-28 px-5 py-3 text-[13px] font-bold text-slate-700">Horaire</th>
                {edt.jours.map((j) => (
                  <th key={j} className="px-4 py-3 text-[13px] font-bold text-slate-700">
                    {j}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {edt.horaires.map((h) => (
                <tr key={h} className="border-b border-slate-100 last:border-0">
                  <th className="px-5 py-4 text-[15px] font-normal text-slate-700">{h}</th>
                  {edt.jours.map((j) => {
                    const c = edt.creneaux[`${j}-${h}`]
                    return (
                      <td key={j} className="px-4 py-4 align-middle">
                        {c ? (
                          <div className={`rounded-md px-4 py-2.5 text-[13px] font-bold ${couleurs[c.couleur]}`}>
                            {c.texte}
                          </div>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Carte>
    </>
  )
}
