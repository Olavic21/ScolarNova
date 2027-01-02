import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Champ from '../../components/Champ'
import Tableau from '../../components/Tableau'
import { releveNotes } from '../../data/mock'

export default function ReleveNotes() {
  return (
    <>
      <PageHeader
        chemin="Accueil / Documents / Relevé de notes"
        titre="Relevé de notes — Semestre 1"
        sousTitre="ITT1 · 2025 – 2026 · Publié le 28/11/2026"
        actions={<Bouton onClick={() => window.print()}>Télécharger le PDF</Bouton>}
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <Carte titre="Notes du semestre">
          <Tableau
            colonnes={[
              { cle: 'ue', titre: 'UE' },
              { cle: 'matiere', titre: 'Matière' },
              { cle: 'note', titre: 'Note' },
              { cle: 'credits', titre: 'Crédits' },
            ]}
            lignes={releveNotes.lignes}
            cleLigne={(l) => `${l.ue}-${l.matiere}`}
          />
        </Carte>

        <Carte titre="Synthèse">
          <div className="grid gap-4 sm:grid-cols-2">
            {releveNotes.synthese.map((s) => (
              <Champ key={s.libelle} label={s.libelle} value={s.valeur} readOnly />
            ))}
          </div>
        </Carte>
      </div>
    </>
  )
}
