import { useState } from 'react'
import { useParams } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import Champ from '../../components/Champ'
import { controlesDossier, getDossier } from '../../data/mockScolarite'

export default function ValidationDossier() {
  const { matricule } = useParams()
  const [commentaire, setCommentaire] = useState('')
  const [message, setMessage] = useState('')
  const dossier = getDossier(matricule)

  const rejeter = () =>
    setMessage(
      `Le dossier de ${dossier.nom} (${dossier.matricule}) a été rejeté. L'étudiant sera notifié par e-mail.`,
    )

  const valider = () =>
    setMessage(
      `Le dossier de ${dossier.nom} (${dossier.matricule}) a été validé. L'étudiant sera notifié par e-mail.`,
    )

  return (
    <>
      <PageHeader
        chemin={`Accueil / Validation des dossiers / ${dossier.matricule}`}
        titre="Validation du dossier"
        sousTitre="Contrôlez les pièces avant d'accorder l'inscription"
        actions={
          <>
            <Bouton secondaire onClick={rejeter}>
              Rejeter
            </Bouton>
            <Bouton onClick={valider}>Valider le dossier</Bouton>
          </>
        }
      />

      {message && <p className="mb-3 text-sm font-semibold text-marine">{message}</p>}

      <div className="grid gap-5 xl:grid-cols-2">
        <Carte titre="Contrôles">
          <Tableau
            colonnes={[
              { cle: 'controle', titre: 'Contrôle' },
              {
                cle: 'resultat',
                titre: 'Résultat',
                rendu: (l) => <Badge couleur={l.couleur}>{l.resultat}</Badge>,
              },
            ]}
            lignes={controlesDossier}
            cleLigne="controle"
          />
        </Carte>

        <Carte titre="Commentaire de validation">
          <Champ
            value={commentaire}
            onChange={(e) => setCommentaire(e.target.value)}
            placeholder="Ajouter une observation pour le dossier..."
            textarea
            rows={4}
          />
          <p className="mt-4 text-sm text-slate-500">
            L'étudiant sera notifié par e-mail après validation.
          </p>
        </Carte>
      </div>
    </>
  )
}
