import { useNavigate } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import StatCard from '../../components/StatCard'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import { enseignantProfil, statistiquesEnseignant, prochainesEvaluations, saisiesAFinaliser } from '../../data/mockEnseignant'

export default function TableauDeBord() {
  const navigate = useNavigate()
  const s = statistiquesEnseignant

  return (
    <>
      <PageHeader
        chemin="Accueil / Tableau de bord"
        titre={`Bonjour, ${enseignantProfil.nom}`}
        sousTitre={`Vos enseignements et saisies en cours — ${enseignantProfil.periode}`}
        actions={<Bouton onClick={() => navigate('/enseignant/saisie-notes')}>Saisir des notes</Bouton>}
      />

      <div className="mb-5 grid grid-cols-4 gap-4">
        <StatCard titre="UE affectées" valeur={s.ueAffectees} detail={`${s.cursus} cursus`} />
        <StatCard titre="Étudiants" valeur={s.etudiants} detail={`${s.classes} classes`} />
        <StatCard
          titre="Notes à saisir"
          valeur={s.notesASaisir}
          detail={s.evaluation}
          couleurDetail="text-amber-700"
        />
        <StatCard titre="Moyenne de vos UE" valeur={s.moyenne} detail={s.evolution} />
      </div>

      <div className="grid grid-cols-2 gap-5">
        <Carte titre="Prochaines évaluations">
          <Tableau
            colonnes={[
              { cle: 'date', titre: 'Date' },
              { cle: 'ue', titre: 'UE' },
              { cle: 'classe', titre: 'Classe' },
              { cle: 'type', titre: 'Type' },
            ]}
            lignes={prochainesEvaluations}
            cleLigne={(l) => `${l.date}-${l.ue}`}
          />
        </Carte>
        <Carte titre="Saisies à finaliser">
          <Tableau
            colonnes={[
              { cle: 'ue', titre: 'UE' },
              { cle: 'classe', titre: 'Classe' },
              {
                cle: 'progression',
                titre: 'Progression',
                rendu: (l) => (
                  <Badge couleur={l.progression === 100 ? 'vert' : 'orange'}>{l.progression} %</Badge>
                ),
              },
              { cle: 'echeance', titre: 'Échéance' },
            ]}
            lignes={saisiesAFinaliser}
            cleLigne="ue"
          />
        </Carte>
      </div>
    </>
  )
}
