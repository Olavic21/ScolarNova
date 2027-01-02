import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import StatCard from '../../components/StatCard'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import exporterCsv from '../../utils/exporterCsv'
import {
  anneesAcademiquesOptions,
  dossiersAdministratifs,
  indicateursStatistiques,
  reussiteParCursus,
} from '../../data/mockAdminStructure'

export default function Statistiques() {
  const [periode, setPeriode] = useState(anneesAcademiquesOptions[0])

  const exporter = () =>
    exporterCsv('statistiques-generales.csv', [
      ['Indicateur', 'Valeur', 'Évolution'],
      ...indicateursStatistiques.map((i) => [i.titre, i.valeur, i.detail]),
      [],
      ['Cursus', 'Présents', 'Admis', 'Taux'],
      ...reussiteParCursus.map((r) => [r.cursus, r.presents, r.admis, r.taux]),
      [],
      ['Statut', 'Nombre'],
      ...dossiersAdministratifs.map((d) => [d.statut, d.nombre]),
    ])

  return (
    <>
      <PageHeader
        chemin="Accueil / Statistiques"
        titre="Statistiques générales"
        sousTitre={`Indicateurs consolidés — année ${periode}`}
        actions={
          <>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-marine transition hover:bg-slate-50 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
              <span>Période :</span>
              <select
                aria-label="Période"
                value={periode}
                onChange={(e) => setPeriode(e.target.value)}
                className="cursor-pointer appearance-none bg-transparent p-0 font-bold text-marine outline-none"
              >
                {anneesAcademiquesOptions.map((annee) => (
                  <option key={annee} value={annee}>
                    {annee}
                  </option>
                ))}
              </select>
            </label>
            <Bouton onClick={exporter}>Exporter</Bouton>
          </>
        }
      />

      <div className="flex flex-col gap-5">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {indicateursStatistiques.map((indicateur) => (
            <StatCard
              key={indicateur.titre}
              titre={indicateur.titre}
              valeur={indicateur.valeur}
              detail={indicateur.detail}
            />
          ))}
        </div>

        <div className="grid gap-5 xl:grid-cols-2">
          <Carte titre="Réussite par cursus">
            <Tableau
              colonnes={[
                { cle: 'cursus', titre: 'Cursus' },
                { cle: 'presents', titre: 'Présents' },
                { cle: 'admis', titre: 'Admis' },
                { cle: 'taux', titre: 'Taux' },
              ]}
              lignes={reussiteParCursus}
              cleLigne="cursus"
            />
          </Carte>

          <Carte titre="Dossiers administratifs">
            <Tableau
              colonnes={[
                {
                  cle: 'statut',
                  titre: 'Statut',
                  rendu: (d) => <Badge couleur={d.couleur}>{d.statut}</Badge>,
                },
                { cle: 'nombre', titre: 'Nombre' },
              ]}
              lignes={dossiersAdministratifs}
              cleLigne="statut"
            />
          </Carte>
        </div>
      </div>
    </>
  )
}
