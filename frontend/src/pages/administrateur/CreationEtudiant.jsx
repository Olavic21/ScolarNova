import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Champ from '../../components/Champ'
import {
  matriculeGenere,
  nouvelEtudiantInitial,
  optionsCursus,
  optionsFilieres,
  optionsNiveaux,
  optionsSexe,
} from '../../data/mockAdmin'

export default function CreationEtudiant() {
  const navigate = useNavigate()
  const [form, setForm] = useState(nouvelEtudiantInitial)
  const [message, setMessage] = useState(null)

  const maj = (champ) => (e) => setForm({ ...form, [champ]: e.target.value })

  const creer = () => {
    const obligatoires = ['nom', 'prenom', 'dateNaissance', 'sexe', 'cursus', 'niveau', 'filiere']
    const manquants = obligatoires.filter((cle) => !String(form[cle]).trim())
    if (manquants.length > 0) {
      setMessage({ ok: false, texte: 'Veuillez renseigner tous les champs obligatoires (*).' })
      return
    }
    setMessage({
      ok: true,
      texte: `L'étudiant ${form.prenom.trim()} ${form.nom.trim()} a été créé avec le matricule ${matriculeGenere}.`,
    })
    setTimeout(() => navigate(`/administrateur/etudiants/${matriculeGenere}`), 1500)
  }

  return (
    <>
      <PageHeader
        chemin="Accueil / Gestion des étudiants / Nouvel étudiant"
        titre="Créer un étudiant"
        sousTitre="Renseignez l'identité, le cursus et le statut du nouvel étudiant"
        actions={
          <>
            <Bouton secondaire onClick={() => navigate('/administrateur/etudiants')}>
              Annuler
            </Bouton>
            <Bouton onClick={creer}>Créer l'étudiant</Bouton>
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
            label="Date de naissance *"
            value={form.dateNaissance}
            onChange={maj('dateNaissance')}
            placeholder="jj/mm/aaaa"
            name="dateNaissance"
          />
          <Champ
            label="Sexe *"
            value={form.sexe}
            onChange={maj('sexe')}
            options={optionsSexe}
            name="sexe"
          />
          <Champ
            label="Téléphone"
            value={form.telephone}
            onChange={maj('telephone')}
            placeholder="+237 6__ __ __ __"
            name="telephone"
          />
          <Champ
            label="E-mail institutionnel"
            type="email"
            value={form.email}
            onChange={maj('email')}
            placeholder="prenom.nom@scolarnova.com"
            name="email"
          />
        </div>
      </Carte>

      <div className="mt-5 grid gap-5 xl:grid-cols-[3fr_2fr]">
        <Carte titre="Cursus">
          <div className="grid gap-5 md:grid-cols-2">
            <Champ
              label="Cursus *"
              value={form.cursus}
              onChange={maj('cursus')}
              options={optionsCursus}
              name="cursus"
            />
            <Champ
              label="Niveau *"
              value={form.niveau}
              onChange={maj('niveau')}
              options={optionsNiveaux}
              name="niveau"
            />
            <Champ
              label="Filière / Spécialité *"
              value={form.filiere}
              onChange={maj('filiere')}
              options={optionsFilieres}
              name="filiere"
              className="md:col-span-2"
            />
          </div>
        </Carte>

        <Carte titre="Matricule">
          <Champ
            label="Matricule généré"
            value={matriculeGenere}
            readOnly
            className="[&_input]:font-bold [&_input]:text-accent"
          />
          <p className="mt-3 text-[13px] text-slate-500">
            Le matricule est attribué automatiquement selon l'année académique.
          </p>
        </Carte>
      </div>
    </>
  )
}
