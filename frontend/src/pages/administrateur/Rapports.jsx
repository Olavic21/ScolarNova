import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Champ from '../../components/Champ'
import Tableau from '../../components/Tableau'
import exporterCsv from '../../utils/exporterCsv'
import { optionsRapports, rapportsDisponibles, reussiteParCursus } from '../../data/mockAdminStructure'

export default function Rapports() {
  const [cursus, setCursus] = useState('Tous')
  const [annee, setAnnee] = useState('2025 – 2026')
  const [format, setFormat] = useState('CSV')
  const [periode, setPeriode] = useState('Semestre 1')
  const [message, setMessage] = useState('')

  const genererRapport = () => {
    exporterCsv('rapports-officiels.csv', [
      ['Rapport', 'Format', 'Dernière génération'],
      ...rapportsDisponibles.map((r) => [r.rapport, r.format, r.derniereGeneration]),
    ])
    setMessage('Rapport officiel généré et téléchargé : rapports-officiels.csv.')
  }

  const telechargerExport = () => {
    const lignes = reussiteParCursus.filter((r) => cursus === 'Tous' || r.cursus === cursus)
    exporterCsv('export-reussite.csv', [
      ['Cursus', 'Présents', 'Admis', 'Taux'],
      ...lignes.map((r) => [r.cursus, r.presents, r.admis, r.taux]),
    ])
    setMessage(
      format === 'CSV'
        ? `Export téléchargé : export-reussite.csv (${cursus} · ${periode} · ${annee}).`
        : `Le format ${format} n'est pas disponible dans la démonstration : export CSV téléchargé (${cursus} · ${periode} · ${annee}).`,
    )
  }

  return (
    <>
      <PageHeader
        chemin="Accueil / Rapports et exports"
        titre="Rapports et exports"
        sousTitre="Générez et téléchargez les rapports officiels"
        actions={<Bouton onClick={genererRapport}>Générer un rapport</Bouton>}
      />

      <div className="flex flex-col gap-5">
        {message && <p role="status" className="text-sm font-semibold text-marine">{message}</p>}

        <div className="grid gap-5 xl:grid-cols-2">
          <Carte titre="Rapports disponibles">
            <Tableau
              colonnes={[
                { cle: 'rapport', titre: 'Rapport' },
                { cle: 'format', titre: 'Format' },
                { cle: 'derniereGeneration', titre: 'Dernière génération' },
              ]}
              lignes={rapportsDisponibles}
              cleLigne="rapport"
            />
          </Carte>

          <Carte titre="Exports rapides">
            <div className="grid gap-5 md:grid-cols-2">
              <Champ
                label="Cursus"
                value={cursus}
                onChange={(e) => setCursus(e.target.value)}
                options={optionsRapports.cursus}
              />
              <Champ
                label="Année académique"
                value={annee}
                onChange={(e) => setAnnee(e.target.value)}
                options={optionsRapports.annees}
              />
              <Champ
                label="Format"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                options={optionsRapports.formats}
              />
              <Champ
                label="Période"
                value={periode}
                onChange={(e) => setPeriode(e.target.value)}
                options={optionsRapports.periodes}
              />
            </div>
            <div className="mt-5 flex justify-end">
              <Bouton onClick={telechargerExport}>Télécharger l'export</Bouton>
            </div>
          </Carte>
        </div>
      </div>
    </>
  )
}
