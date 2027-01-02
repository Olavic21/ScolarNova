import { useNavigate } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import StatCard from '../../components/StatCard'
import Tableau from '../../components/Tableau'
import { etudiant, prochainsCours, actualites, documentsEtudiant } from '../../data/mock'

export default function TableauDeBord() {
  const navigate = useNavigate()
  const pourcentage = Math.round((etudiant.creditsValides / etudiant.creditsTotal) * 100)
  const disponibles = documentsEtudiant.filter((d) => d.statut === 'Disponible').length
  const aFournir = documentsEtudiant.length - disponibles

  return (
    <>
      <PageHeader
        chemin="Accueil / Tableau de bord"
        titre={`Bonjour, ${etudiant.prenom}`}
        sousTitre={`${etudiant.niveau} · Matricule ${etudiant.matricule}`}
        actions={<Bouton onClick={() => navigate('/etudiant/notes')}>Voir mes notes</Bouton>}
      />

      <div className="mb-5 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard titre="Moyenne S1" valeur={etudiant.moyenneS1} detail={etudiant.decision} />
        <StatCard
          titre="Crédits validés"
          valeur={`${etudiant.creditsValides} / ${etudiant.creditsTotal}`}
          detail={`${pourcentage} %`}
        />
        <StatCard titre="Prochain cours" valeur="Réseaux" detail="Mardi 08h" />
        <StatCard
          titre="Documents"
          valeur={`${disponibles} / ${documentsEtudiant.length}`}
          detail={`${aFournir} à fournir`}
          couleurDetail="text-amber-700"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Carte titre="Mes prochains cours">
          <Tableau
            colonnes={[
              { cle: 'date', titre: 'Date' },
              { cle: 'horaire', titre: 'Horaire' },
              { cle: 'ue', titre: 'UE' },
              { cle: 'salle', titre: 'Salle' },
            ]}
            lignes={prochainsCours}
          />
        </Carte>
        <Carte titre="Actualités">
          <Tableau
            colonnes={[
              { cle: 'date', titre: 'Date' },
              { cle: 'info', titre: 'Information' },
            ]}
            lignes={actualites}
          />
        </Carte>
      </div>
    </>
  )
}
