import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Champ from '../../components/Champ'
import { identiteEtudiant, dossierAcademiqueEtudiant } from '../../data/mock'

export default function Profil() {
  const [message, setMessage] = useState('')
  const i = identiteEtudiant
  const d = dossierAcademiqueEtudiant

  return (
    <>
      <PageHeader
        chemin="Accueil / Profil personnel"
        titre="Mon profil"
        sousTitre="Vos informations personnelles et académiques"
        actions={
          <Bouton onClick={() => setMessage('Votre demande de modification a été transmise au service de la scolarité.')}>
            Demander une modification
          </Bouton>
        }
      />
      {message && <p className="mb-4 text-sm font-semibold text-ok">{message}</p>}

      <div className="grid gap-5 xl:grid-cols-2">
        <Carte titre="Identité">
          <div className="grid gap-4 sm:grid-cols-2">
            <Champ label="Nom" value={i.nom} readOnly />
            <Champ label="Prénom" value={i.prenom} readOnly />
            <Champ label="Date de naissance" value={i.dateNaissance} readOnly />
            <Champ label="Sexe" value={i.sexe} readOnly />
            <Champ label="Téléphone" value={i.telephone} readOnly />
            <Champ label="E-mail" value={i.email} readOnly />
            <Champ label="Adresse" value={i.adresse} readOnly className="sm:col-span-2" />
          </div>
        </Carte>

        <Carte titre="Dossier académique">
          <div className="grid gap-4 sm:grid-cols-2">
            <Champ label="Matricule" value={d.matricule} readOnly />
            <Champ label="Cursus" value={d.cursus} readOnly />
            <Champ label="Niveau" value={d.niveau} readOnly />
            <Champ label="Filière" value={d.filiere} readOnly />
            <Champ label="Statut" value={d.statut} readOnly />
            <Champ label="Année" value={d.annee} readOnly />
          </div>
        </Carte>
      </div>
    </>
  )
}
