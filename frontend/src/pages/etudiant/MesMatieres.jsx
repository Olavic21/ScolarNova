import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Tableau from '../../components/Tableau'
import { matieresEtudiant } from '../../data/mock'

export default function MesMatieres() {
  const [filtre, setFiltre] = useState('toutes')
  const ues = [...new Set(matieresEtudiant.map((m) => m.ue))]
  const lignes = filtre === 'toutes' ? matieresEtudiant : matieresEtudiant.filter((m) => m.ue === filtre)

  return (
    <>
      <PageHeader
        chemin="Accueil / Mes matières"
        titre="Mes matières"
        sousTitre="Matières rattachées à vos UE"
        actions={
          <select
            aria-label="Filtrer par UE"
            value={filtre}
            onChange={(e) => setFiltre(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-marine outline-none focus:border-accent"
          >
            <option value="toutes">Filtrer par UE</option>
            {ues.map((ue) => (
              <option key={ue} value={ue}>
                {ue}
              </option>
            ))}
          </select>
        }
      />
      <Carte>
        <Tableau
          colonnes={[
            { cle: 'matiere', titre: 'Matière' },
            { cle: 'ue', titre: 'UE' },
            { cle: 'coefficient', titre: 'Coefficient' },
            { cle: 'heures', titre: 'Heures' },
            {
              cle: 'moyenne',
              titre: 'Moyenne',
              rendu: (m) => (
                <span className={m.moyenne === '14,0' ? 'font-bold text-amber-700' : 'font-semibold text-slate-700'}>
                  {m.moyenne}
                </span>
              ),
            },
          ]}
          lignes={lignes}
          cleLigne="matiere"
          vide="Aucune matière pour cette UE."
        />
      </Carte>
    </>
  )
}
