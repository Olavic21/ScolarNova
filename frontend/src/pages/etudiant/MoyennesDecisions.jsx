import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Tableau from '../../components/Tableau'
import exporterCsv from '../../utils/exporterCsv'
import { moyennesParUE, decisionJury } from '../../data/mock'

export default function MoyennesDecisions() {
  const exporter = () =>
    exporterCsv('moyennes-decisions.csv', [
      ['UE', 'Moyenne'],
      ...moyennesParUE.map((m) => [m.ue, m.moyenne]),
      [],
      ['Décision', decisionJury.decision],
      ['Délibération', decisionJury.deliberation],
    ])

  return (
    <>
      <PageHeader
        chemin="Accueil / Moyennes et décisions"
        titre="Moyennes et décisions"
        sousTitre="Récapitulatif des moyennes par UE et décision du jury"
        actions={<Bouton secondaire onClick={exporter}>Exporter</Bouton>}
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <Carte titre="Moyennes par UE">
          <Tableau
            colonnes={[
              { cle: 'ue', titre: 'UE' },
              { cle: 'moyenne', titre: 'Moyenne' },
            ]}
            lignes={moyennesParUE}
            cleLigne="ue"
          />
        </Carte>

        <Carte titre="Décision du jury">
          <div className="rounded-lg bg-green-100 px-5 py-4 text-[22px] font-extrabold leading-snug text-green-700">
            {decisionJury.decision}
          </div>
          <p className="mt-4 text-sm text-slate-500">{decisionJury.deliberation}</p>
        </Carte>
      </div>
    </>
  )
}
