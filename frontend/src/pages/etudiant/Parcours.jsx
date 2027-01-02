import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import exporterCsv from '../../utils/exporterCsv'
import { parcoursEtudiant } from '../../data/mock'

export default function Parcours() {
  const telecharger = () =>
    exporterCsv('mon-parcours.csv', [
      ['Année', 'Cursus', 'Niveau', 'Filière', 'Décision'],
      ...parcoursEtudiant.map((p) => [p.annee, p.cursus, p.niveau, p.filiere, p.decision]),
    ])

  return (
    <>
      <PageHeader
        chemin="Accueil / Mon parcours académique"
        titre="Mon parcours académique"
        sousTitre="De votre entrée à l'établissement à aujourd'hui"
        actions={<Bouton secondaire onClick={telecharger}>Télécharger le parcours</Bouton>}
      />
      <Carte>
        <Tableau
          colonnes={[
            { cle: 'annee', titre: 'Année' },
            { cle: 'cursus', titre: 'Cursus' },
            { cle: 'niveau', titre: 'Niveau' },
            { cle: 'filiere', titre: 'Filière' },
            { cle: 'decision', titre: 'Décision', rendu: (p) => <Badge>{p.decision}</Badge> },
          ]}
          lignes={parcoursEtudiant}
          cleLigne="annee"
        />
      </Carte>
    </>
  )
}
