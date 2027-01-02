import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import Champ from '../../components/Champ'
import { getDossier } from '../../data/mockScolarite'

export default function DetailDossier() {
  const { matricule } = useParams()
  const navigate = useNavigate()
  const [message, setMessage] = useState('')
  const dossier = getDossier(matricule)

  return (
    <>
      <PageHeader
        chemin={`Accueil / Dossiers / ${dossier.matricule}`}
        titre={dossier.nom}
        sousTitre={`Matricule ${dossier.matricule} · ${dossier.niveau} · ${dossier.filiere} · ${dossier.annee}`}
        actions={
          <>
            <Bouton
              secondaire
              onClick={() =>
                setMessage(`Demande de pièce envoyée à ${dossier.nom} (${dossier.email}).`)
              }
            >
              Demander une pièce
            </Bouton>
            <Bouton onClick={() => navigate(`/scolarite/validation-dossiers/${dossier.matricule}`)}>
              Valider le dossier
            </Bouton>
          </>
        }
      />

      {message && <p className="mb-3 text-sm font-semibold text-marine">{message}</p>}

      <div className="grid gap-5 xl:grid-cols-2">
        <Carte titre="Identité et cours">
          <div className="grid grid-cols-2 gap-4">
            <Champ label="Date de naissance" value={dossier.dateNaissance} readOnly />
            <Champ label="Téléphone" value={dossier.telephone} readOnly />
            <Champ label="E-mail" value={dossier.email} readOnly />
            <Champ label="Cursus / Niveau" value={`${dossier.cursus} · ${dossier.niveau}`} readOnly />
          </div>
        </Carte>

        <Carte titre="Pièces du dossier">
          <Tableau
            colonnes={[
              { cle: 'document', titre: 'Document' },
              {
                cle: 'statut',
                titre: 'Statut',
                rendu: (l) => <Badge couleur={l.couleur}>{l.statut}</Badge>,
              },
            ]}
            lignes={dossier.pieces}
            cleLigne="document"
          />
        </Carte>
      </div>
    </>
  )
}
