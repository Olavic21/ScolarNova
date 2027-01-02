import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Tableau from '../../components/Tableau'
import exporterCsv from '../../utils/exporterCsv'
import { uesAdministration } from '../../data/mockAdminStructure'

export default function UE() {
  const [message, setMessage] = useState('')

  const exporter = () =>
    exporterCsv('unites-enseignement.csv', [
      ['Code UE', 'Intitulé', 'Cursus', 'Niveau', 'Crédits', 'Enseignant'],
      ...uesAdministration.map((u) => [u.code, u.intitule, u.cursus, u.niveau, u.credits, u.enseignant]),
    ])

  return (
    <>
      <PageHeader
        chemin="Accueil / Gestion des UE"
        titre="Gestion des unités d'enseignement"
        sousTitre="Unités d'enseignement de l'année 2025 – 2026"
        actions={
          <>
            <Bouton secondaire onClick={exporter}>Exporter</Bouton>
            <Bouton
              onClick={() =>
                setMessage("« Nouvelle UE » : formulaire de démonstration, aucune donnée n'est enregistrée.")
              }
            >
              Nouvelle UE
            </Bouton>
          </>
        }
      />

      <div className="flex flex-col gap-5">
        {message && <p role="status" className="text-sm font-semibold text-marine">{message}</p>}

        <Carte>
          <Tableau
            colonnes={[
              {
                cle: 'code',
                titre: 'Code UE',
                rendu: (u) => (
                  <Link to="/administrateur/ue/affectations" className="font-bold text-accent hover:underline">
                    {u.code}
                  </Link>
                ),
              },
              { cle: 'intitule', titre: 'Intitulé' },
              { cle: 'cursus', titre: 'Cursus' },
              { cle: 'niveau', titre: 'Niveau' },
              { cle: 'credits', titre: 'Crédits' },
              { cle: 'enseignant', titre: 'Enseignant' },
            ]}
            lignes={uesAdministration}
            cleLigne="code"
          />
        </Carte>

        <nav aria-label="Sous-écrans de la gestion des UE" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <span className="font-semibold text-slate-500">Accès rapide :</span>
          <Link to="/administrateur/ue/matieres" className="font-semibold text-accent hover:underline">
            Matières
          </Link>
          <Link to="/administrateur/ue/affectations" className="font-semibold text-accent hover:underline">
            Affectation des enseignants
          </Link>
        </nav>
      </div>
    </>
  )
}
