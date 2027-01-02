import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Champ from '../../components/Champ'
import { certificatScolarite } from '../../data/mockScolarite'

const niveauDe = (cursusNiveau) => {
  const valeur = String(cursusNiveau || '').trim()
  if (!valeur.includes('·')) return valeur
  return valeur.split('·').pop().trim()
}

export default function Certificats() {
  const [formulaire, setFormulaire] = useState(certificatScolarite)
  const [apercu, setApercu] = useState(certificatScolarite)
  const [message, setMessage] = useState('')

  const champ = (nom) => (e) => setFormulaire({ ...formulaire, [nom]: e.target.value })

  const generer = () => {
    const valeurs = {
      matricule: formulaire.matricule.trim(),
      nom: formulaire.nom.trim(),
      cursusNiveau: formulaire.cursusNiveau.trim(),
      annee: formulaire.annee.trim(),
    }
    if (!valeurs.matricule || !valeurs.nom || !valeurs.cursusNiveau || !valeurs.annee) {
      return setMessage("Renseignez tous les champs de l'étudiant avant de générer le certificat.")
    }
    setApercu(valeurs)
    setMessage(`Certificat de scolarité généré pour ${valeurs.nom} (${valeurs.matricule}).`)
  }

  return (
    <>
      <PageHeader
        chemin="Accueil / Certificats de scolarité"
        titre="Certificats de scolarité"
        sousTitre="Attestation d'inscription pour l'année en cours"
        actions={<Bouton onClick={generer}>Générer</Bouton>}
      />

      {message && <p className="mb-3 text-sm font-semibold text-marine">{message}</p>}

      <div className="grid gap-5 xl:grid-cols-2">
        <Carte titre="Étudiant">
          <div className="grid grid-cols-2 gap-4">
            <Champ label="Matricule" value={formulaire.matricule} onChange={champ('matricule')} />
            <Champ label="Nom & Prénom" value={formulaire.nom} onChange={champ('nom')} />
            <Champ label="Cursus / Niveau" value={formulaire.cursusNiveau} onChange={champ('cursusNiveau')} />
            <Champ label="Année académique" value={formulaire.annee} onChange={champ('annee')} />
          </div>
        </Carte>

        <Carte titre="Aperçu">
          <div className="min-h-[250px] rounded-lg border border-slate-300 p-6">
            <h3 className="text-center text-[17px] font-extrabold uppercase tracking-wide text-marine">
              CERTIFICAT DE SCOLARITÉ
            </h3>
            <p className="mt-5 text-[15px] leading-relaxed text-slate-700">
              Le Directeur de SUP'PTIC certifie que{' '}
              <strong className="font-bold text-marine">{apercu.nom}</strong> (matricule{' '}
              <strong className="font-bold text-marine">{apercu.matricule}</strong>) est régulièrement inscrit en{' '}
              <strong className="font-bold text-marine">{niveauDe(apercu.cursusNiveau)}</strong> pour l'année
              académique {apercu.annee}.
            </p>
          </div>
        </Carte>
      </div>
    </>
  )
}
