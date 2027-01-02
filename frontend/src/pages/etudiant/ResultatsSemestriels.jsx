import { Link, useNavigate } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Badge from '../../components/Badge'
import StatCard from '../../components/StatCard'
import Tableau from '../../components/Tableau'
import { resultatsSemestriels } from '../../data/mock'

export default function ResultatsSemestriels() {
  const navigate = useNavigate()
  const r = resultatsSemestriels

  return (
    <>
      <PageHeader
        chemin="Accueil / Résultats semestriels"
        titre="Résultats semestriels"
        sousTitre={r.sousTitre}
        actions={<Bouton onClick={() => navigate('/etudiant/documents/releve')}>Télécharger le relevé</Bouton>}
      />

      <div className="mb-5 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {r.indicateurs.map((ind) => (
          <StatCard key={ind.titre} titre={ind.titre} valeur={ind.valeur} detail={ind.detail} />
        ))}
      </div>

      <Carte>
        <Tableau
          colonnes={[
            { cle: 'ue', titre: 'UE' },
            { cle: 'moyenne', titre: 'Moyenne' },
            { cle: 'credits', titre: 'Crédits' },
            { cle: 'resultat', titre: 'Résultat', rendu: (l) => <Badge>{l.resultat}</Badge> },
          ]}
          lignes={r.lignes}
          cleLigne="ue"
        />
        <div className="mt-4">
          <Link
            to="/etudiant/resultats-semestriels/moyennes"
            className="text-sm font-bold text-accent hover:underline"
          >
            Moyennes et décisions →
          </Link>
        </div>
      </Carte>
    </>
  )
}
