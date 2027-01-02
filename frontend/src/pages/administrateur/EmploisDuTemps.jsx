import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Tableau from '../../components/Tableau'
import exporterCsv from '../../utils/exporterCsv'
import { creneauxEDT, joursEDT } from '../../data/mockAdminStructure'

// Teintes des blocs de cours (fidèles aux couleurs de la maquette)
const teintes = {
  bleu: 'bg-blue-100 text-marine',
  jaune: 'bg-amber-100 text-marine',
  vert: 'bg-green-100 text-marine',
  violet: 'bg-violet-100 text-marine',
}

const libelleCours = (cours) => (cours ? `${cours.intitule} · ${cours.groupe}` : '—')

export default function EmploisDuTemps() {
  const [message, setMessage] = useState('')

  const exporter = () =>
    exporterCsv('emploi-du-temps.csv', [
      ['Horaire', ...joursEDT],
      ...creneauxEDT.map((creneau) => [creneau.horaire, ...creneau.cours.map(libelleCours)]),
    ])

  return (
    <>
      <PageHeader
        chemin="Accueil / Emplois du temps"
        titre="Gestion des emplois du temps"
        sousTitre="Semaine du 30/11 au 06/12/2026"
        actions={
          <>
            <Bouton
              onClick={() => setMessage('Emploi du temps publié pour la semaine du 30/11 au 06/12/2026.')}
            >
              Publier
            </Bouton>
            <Bouton secondaire onClick={exporter}>Exporter</Bouton>
          </>
        }
      />

      <div className="flex flex-col gap-5">
        {message && <p role="status" className="text-sm font-semibold text-marine">{message}</p>}

        <Carte>
          <Tableau
            colonnes={[
              { cle: 'horaire', titre: 'Horaire', className: 'whitespace-nowrap' },
              ...joursEDT.map((jour, index) => ({
                cle: jour,
                titre: jour,
                rendu: (creneau) => {
                  const cours = creneau.cours[index]
                  if (!cours) return <span className="font-bold text-marine">—</span>
                  return (
                    <span className={`block rounded-lg px-4 py-2.5 text-sm font-bold ${teintes[cours.teinte]}`}>
                      {libelleCours(cours)}
                    </span>
                  )
                },
              })),
            ]}
            lignes={creneauxEDT}
            cleLigne="horaire"
          />
        </Carte>
      </div>
    </>
  )
}
