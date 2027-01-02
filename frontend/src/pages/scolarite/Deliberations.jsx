import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import StatCard from '../../components/StatCard'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import exporterCsv from '../../utils/exporterCsv'
import { deliberations } from '../../data/mockScolarite'

export default function Deliberations() {
  const [message, setMessage] = useState('')

  const exporterProcesVerbal = () =>
    exporterCsv('proces-verbal-deliberations-itt1.csv', [
      ['Matricule', 'Nom & Prénom', 'Moyenne S1', 'Crédits', 'Décision'],
      ...deliberations.lignes.map((l) => [l.matricule, l.nom, l.moyenneS1, l.credits, l.decision]),
    ])

  return (
    <>
      <PageHeader
        chemin="Accueil / Délibérations"
        titre="Gestion des délibérations"
        sousTitre={deliberations.sousTitre}
        actions={
          <>
            <Bouton secondaire onClick={exporterProcesVerbal}>
              Exporter le procès-verbal
            </Bouton>
            <Bouton
              onClick={() =>
                setMessage('Délibération du 4 décembre 2026 clôturée pour le niveau ITT1.')
              }
            >
              Clôturer la délibération
            </Bouton>
          </>
        }
      />

      {message && <p className="mb-3 text-sm font-semibold text-marine">{message}</p>}

      <div className="mb-5 grid grid-cols-4 gap-4">
        {deliberations.indicateurs.map((s) => (
          <StatCard key={s.titre} titre={s.titre} valeur={s.valeur} detail={s.detail} couleurDetail={s.couleurDetail} />
        ))}
      </div>

      <Carte>
        <Tableau
          colonnes={[
            {
              cle: 'matricule',
              titre: 'Matricule',
              rendu: (l) => (
                <Link to={`/scolarite/dossiers/${l.matricule}`} className="font-bold text-accent hover:underline">
                  {l.matricule}
                </Link>
              ),
            },
            { cle: 'nom', titre: 'Nom & Prénom' },
            { cle: 'moyenneS1', titre: 'Moyenne S1' },
            { cle: 'credits', titre: 'Crédits' },
            {
              cle: 'decision',
              titre: 'Décision',
              rendu: (l) => <Badge couleur={l.couleur}>{l.decision}</Badge>,
            },
          ]}
          lignes={deliberations.lignes}
          cleLigne="matricule"
        />
      </Carte>
    </>
  )
}
