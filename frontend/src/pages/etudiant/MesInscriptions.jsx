import { useNavigate } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import { inscriptionsEtudiant } from '../../data/mock'

export default function MesInscriptions() {
  const navigate = useNavigate()

  return (
    <>
      <PageHeader
        chemin="Accueil / Mes inscriptions"
        titre="Mes inscriptions"
        sousTitre="Inscriptions administratives de l'année 2025 – 2026"
        actions={<Bouton onClick={() => navigate('/etudiant/documents/attestation')}>Télécharger l'attestation</Bouton>}
      />
      <Carte>
        <Tableau
          colonnes={[
            { cle: 'date', titre: 'Date' },
            { cle: 'niveau', titre: 'Niveau' },
            { cle: 'filiere', titre: 'Filière' },
            { cle: 'frais', titre: 'Frais' },
            { cle: 'statut', titre: 'Statut', rendu: (l) => <Badge>{l.statut}</Badge> },
          ]}
          lignes={inscriptionsEtudiant}
          cleLigne={(l) => `${l.date}-${l.niveau}`}
        />
      </Carte>
    </>
  )
}
