import { useNavigate, useParams } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import exporterCsv from '../../utils/exporterCsv'
import { etudiants, trouverClasse } from '../../data/mockEnseignant'

export default function ListeEtudiants() {
  const { code } = useParams()
  const navigate = useNavigate()
  // Slug inconnu : on retombe sur ITT2 — Groupe A
  const classe = trouverClasse(code)

  const exporter = () =>
    exporterCsv(`etudiants-${classe.slug}.csv`, [
      ['Matricule', 'Nom & Prénom', 'Sexe', 'E-mail', 'Statut'],
      ...etudiants.map((e) => [e.matricule, e.nom, e.sexe, e.email, e.statut]),
    ])

  return (
    <>
      <PageHeader
        chemin={`Accueil / Mes classes / ${classe.nom}`}
        titre={`Liste des étudiants — ${classe.titre}`}
        sousTitre={`${classe.etudiants} étudiants · ${classe.uePrincipale}`}
        actions={
          <>
            <Bouton secondaire onClick={exporter}>Exporter (CSV)</Bouton>
            <Bouton onClick={() => navigate('/enseignant/saisie-notes')}>Saisir les notes</Bouton>
          </>
        }
      />

      <Carte>
        <Tableau
          colonnes={[
            {
              cle: 'matricule',
              titre: 'Matricule',
              rendu: (e) => (
                <button type="button" className="font-bold text-accent hover:underline">
                  {e.matricule}
                </button>
              ),
            },
            { cle: 'nom', titre: 'Nom & Prénom' },
            { cle: 'sexe', titre: 'Sexe' },
            { cle: 'email', titre: 'E-mail' },
            {
              cle: 'statut',
              titre: 'Statut',
              rendu: (e) => <Badge couleur="vert">{e.statut}</Badge>,
            },
          ]}
          lignes={etudiants}
          cleLigne="matricule"
        />
      </Carte>
    </>
  )
}
