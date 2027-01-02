import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import { anneesAcademiques, semestresAnnee } from '../../data/mockAdminStructure'

export default function Annees() {
  const [message, setMessage] = useState('')

  return (
    <>
      <PageHeader
        chemin="Accueil / Structure pédagogique / Années académiques"
        titre="Années académiques et semestres"
        sousTitre="Année en cours : 2025 – 2026"
        actions={
          <Bouton
            onClick={() =>
              setMessage("« Nouvelle année » : formulaire de démonstration, aucune donnée n'est enregistrée.")
            }
          >
            Nouvelle année
          </Bouton>
        }
      />

      <div className="flex flex-col gap-5">
        {message && <p role="status" className="text-sm font-semibold text-marine">{message}</p>}

        <div className="grid gap-5 xl:grid-cols-2">
          <Carte titre="Années académiques">
            <Tableau
              colonnes={[
                { cle: 'annee', titre: 'Année' },
                {
                  cle: 'statut',
                  titre: 'Statut',
                  rendu: (a) => <Badge couleur={a.couleur}>{a.statut}</Badge>,
                },
              ]}
              lignes={anneesAcademiques}
              cleLigne="annee"
            />
          </Carte>

          <Carte titre="Semestres — 2025 – 2026">
            <Tableau
              colonnes={[
                { cle: 'semestre', titre: 'Semestre' },
                { cle: 'debut', titre: 'Début' },
                { cle: 'fin', titre: 'Fin' },
                {
                  cle: 'resultats',
                  titre: 'Résultats',
                  rendu: (s) => <Badge couleur={s.couleur}>{s.resultats}</Badge>,
                },
              ]}
              lignes={semestresAnnee}
              cleLigne="semestre"
            />
          </Carte>
        </div>
      </div>
    </>
  )
}
