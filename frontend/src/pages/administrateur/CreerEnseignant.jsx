import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Champ from '../../components/Champ'
import {
  nouvelEnseignantInitial,
  optionsDepartement,
  optionsGrade,
  optionsSpecialite,
  optionsStatutEnseignant,
} from '../../data/mockAdmin'

export default function CreerEnseignant() {
  const navigate = useNavigate()
  const [form, setForm] = useState(nouvelEnseignantInitial)
  const [message, setMessage] = useState(null)

  const maj = (champ) => (e) => setForm({ ...form, [champ]: e.target.value })

  const creer = () => {
    const obligatoires = ['nom', 'prenom', 'grade', 'statut']
    const manquants = obligatoires.filter((cle) => !String(form[cle]).trim())
    if (manquants.length > 0) {
      setMessage({
        ok: false,
        texte: 'Veuillez renseigner les champs obligatoires : nom, prénom, grade et statut.',
      })
      return
    }
    setMessage({
      ok: true,
      texte: `Le compte enseignant de ${form.prenom.trim()} ${form.nom.trim()} a été créé (${form.grade}, ${form.statut}).`,
    })
  }

  return (
    <>
      <PageHeader
        chemin="Accueil / Gestion des enseignants / Nouvel enseignant"
        titre="Créer un enseignant"
        sousTitre="Renseignez l'identité, le statut et le rattachement pédagogique"
        actions={
          <>
            <Bouton secondaire onClick={() => navigate('/administrateur/enseignants')}>
              Annuler
            </Bouton>
            <Bouton onClick={creer}>Créer le compte</Bouton>
          </>
        }
      />

      {message && (
        <p
          role={message.ok ? 'status' : 'alert'}
          className={`mb-4 text-sm font-semibold ${message.ok ? 'text-ok' : 'text-red-600'}`}
        >
          {message.texte}
        </p>
      )}

      <Carte titre="Identité">
        <div className="grid gap-5 md:grid-cols-2">
          <Champ label="Nom *" value={form.nom} onChange={maj('nom')} name="nom" />
          <Champ label="Prénom *" value={form.prenom} onChange={maj('prenom')} name="prenom" />
          <Champ
            label="Grade *"
            value={form.grade}
            onChange={maj('grade')}
            options={optionsGrade}
            name="grade"
          />
          <Champ
            label="Statut *"
            value={form.statut}
            onChange={maj('statut')}
            options={optionsStatutEnseignant}
            name="statut"
          />
          <Champ
            label="E-mail institutionnel"
            type="email"
            value={form.email}
            onChange={maj('email')}
            name="email"
          />
          <Champ
            label="Téléphone"
            value={form.telephone}
            onChange={maj('telephone')}
            name="telephone"
          />
        </div>
      </Carte>

      <Carte titre="Rattachement" className="mt-5">
        <div className="grid gap-5 md:grid-cols-2">
          <Champ
            label="Département"
            value={form.departement}
            onChange={maj('departement')}
            options={optionsDepartement}
            name="departement"
          />
          <Champ
            label="Spécialité"
            value={form.specialite}
            onChange={maj('specialite')}
            options={optionsSpecialite}
            name="specialite"
          />
        </div>
      </Carte>
    </>
  )
}
