import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Tableau from '../../components/Tableau'
import exporterCsv from '../../utils/exporterCsv'
import { joursEDT, horairesEDT, emploiDuTemps } from '../../data/mockEnseignant'

const teintes = {
  bleu: 'bg-blue-100',
  jaune: 'bg-amber-100',
  vert: 'bg-green-100',
  violet: 'bg-violet-100',
}

export default function EmploiDuTemps() {
  const lignes = horairesEDT.map((horaire) => ({ horaire, ...emploiDuTemps[horaire] }))

  const exporter = () =>
    exporterCsv('emploi-du-temps.csv', [
      ['Horaire', ...joursEDT],
      ...lignes.map((l) => [l.horaire, ...joursEDT.map((jour) => l[jour]?.libelle || '—')]),
    ])

  const colonnes = [
    { cle: 'horaire', titre: 'Horaire', className: 'whitespace-nowrap' },
    ...joursEDT.map((jour) => ({
      cle: jour,
      titre: jour,
      rendu: (l) =>
        l[jour] ? (
          <span
            className={`block w-full rounded-lg px-3 py-2 text-[13px] font-bold leading-snug text-marine ${teintes[l[jour].teinte] || 'bg-slate-100'}`}
          >
            {l[jour].libelle}
          </span>
        ) : (
          <span className="text-slate-600">—</span>
        ),
    })),
  ]

  return (
    <>
      <PageHeader
        chemin="Accueil / Emploi du temps"
        titre="Mon emploi du temps"
        sousTitre="Semaine du 30/11 au 06/12/2026"
        actions={<Bouton secondaire onClick={exporter}>Exporter</Bouton>}
      />
      <Carte>
        <Tableau colonnes={colonnes} lignes={lignes} cleLigne="horaire" />
      </Carte>
    </>
  )
}
