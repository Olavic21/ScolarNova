import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Tableau from '../../components/Tableau'
import exporterCsv from '../../utils/exporterCsv'
import { liensStructure, structurePedagogique } from '../../data/mockAdminStructure'

export default function Structure() {
  const [menuOuvert, setMenuOuvert] = useState(false)

  const exporter = () =>
    exporterCsv('structure-pedagogique.csv', [
      ['Cycle', 'Cursus', 'Niveaux', 'Filières / Spécialités', 'Étudiants'],
      ...structurePedagogique.flatMap((cycle) =>
        cycle.lignes.map((l) => [cycle.titre, l.cursus, l.niveaux, l.filiere, l.etudiants]),
      ),
    ])

  return (
    <>
      <PageHeader
        chemin="Accueil / Structure pédagogique"
        titre="Structure pédagogique générale"
        sousTitre="Vue d'ensemble des cycles, cursus et niveaux — 2025 – 2026"
        actions={
          <>
            <Bouton secondaire onClick={exporter}>Exporter</Bouton>
            <div className="relative">
              <Bouton onClick={() => setMenuOuvert(!menuOuvert)} aria-haspopup="true" aria-expanded={menuOuvert}>
                Nouvel élément
              </Bouton>
              {menuOuvert && (
                <div className="absolute right-0 z-20 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                  <div className="px-3 pb-1 pt-2 text-xs font-semibold text-slate-500">Ajouter ou gérer</div>
                  {liensStructure.map((lien) => (
                    <Link
                      key={lien.chemin}
                      to={lien.chemin}
                      onClick={() => setMenuOuvert(false)}
                      className="block rounded-lg px-3 py-2 text-sm font-semibold text-marine hover:bg-slate-100"
                    >
                      {lien.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </>
        }
      />

      <div className="flex flex-col gap-5">
        <div className="grid gap-5 xl:grid-cols-2">
          {structurePedagogique.map((cycle) => (
            <Carte key={cycle.cle} titre={cycle.titre}>
              <Tableau
                colonnes={[
                  { cle: 'cursus', titre: 'Cursus' },
                  { cle: 'niveaux', titre: 'Niveaux' },
                  { cle: 'filiere', titre: cycle.colonneFiliere },
                  { cle: 'etudiants', titre: 'Étudiants' },
                ]}
                lignes={cycle.lignes}
                cleLigne="cursus"
              />
            </Carte>
          ))}
        </div>

        <nav aria-label="Sous-écrans de la structure pédagogique" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <span className="font-semibold text-slate-500">Accès rapide :</span>
          {liensStructure.map((lien) => (
            <Link key={lien.chemin} to={lien.chemin} className="font-semibold text-accent hover:underline">
              {lien.label}
            </Link>
          ))}
        </nav>
      </div>
    </>
  )
}
