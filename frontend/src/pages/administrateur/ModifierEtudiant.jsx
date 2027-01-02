import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Champ from '../../components/Champ'
import {
  etudiantAModifier,
  ficheEtudiant,
  optionsCursus,
  optionsFilieres,
  optionsNiveaux,
  optionsSexe,
  optionsStatutEtudiant,
} from '../../data/mockAdmin'

export default function ModifierEtudiant() {
  const { matricule = ficheEtudiant.matriculeDefaut } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(etudiantAModifier)
  const [message, setMessage] = useState(null)

  const maj = (champ) => (e) => setForm({ ...form, [champ]: e.target.value })

  const enregistrer = () => {
    if (!form.nom.trim() || !form.prenom.trim()) {
      setMessage({ ok: false, texte: 'Le nom et le prénom sont obligatoires.' })
      return
    }
    setMessage({
      ok: true,
      texte: `Les modifications de ${form.prenom.trim()} ${form.nom.trim()} ont été enregistrées.`,
    })
  }

  return (
    <>
      <PageHeader
        chemin={`Accueil / Gestion des étudiants / Modifier ${matricule}`}
        titre="Modifier un étudiant"
        sousTitre={`Matricule ${matricule} · ${form.niveau} · Dernière modification le ${ficheEtudiant.derniereModification}`}
        actions={
          <>
            <Bouton secondaire onClick={() => navigate(`/administrateur/etudiants/${matricule}`)}>
              Annuler
            </Bouton>
            <Bouton onClick={enregistrer}>Enregistrer les modifications</Bouton>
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

      <Carte titre="Informations personnelles">
        <div className="grid gap-5 md:grid-cols-2">
          <Champ label="Nom" value={form.nom} onChange={maj('nom')} name="nom" />
          <Champ label="Prénom" value={form.prenom} onChange={maj('prenom')} name="prenom" />
          <Champ
            label="Date de naissance"
            value={form.dateNaissance}
            onChange={maj('dateNaissance')}
            name="dateNaissance"
          />
          <Champ
            label="Sexe"
            value={form.sexe}
            onChange={maj('sexe')}
            options={optionsSexe}
            name="sexe"
          />
          <Champ
            label="Téléphone"
            value={form.telephone}
            onChange={maj('telephone')}
            name="telephone"
          />
          <Champ
            label="E-mail"
            type="email"
            value={form.email}
            onChange={maj('email')}
            name="email"
          />
          <Champ
            label="Adresse"
            value={form.adresse}
            onChange={maj('adresse')}
            name="adresse"
            className="md:col-span-2"
          />
        </div>
      </Carte>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Carte titre="Parcours">
          <div className="grid gap-5 md:grid-cols-2">
            <Champ
              label="Cursus"
              value={form.cursus}
              onChange={maj('cursus')}
              options={optionsCursus}
              name="cursus"
            />
            <Champ
              label="Niveau"
              value={form.niveau}
              onChange={maj('niveau')}
              options={optionsNiveaux}
              name="niveau"
            />
            <Champ
              label="Filière / Spécialité"
              value={form.filiere}
              onChange={maj('filiere')}
              options={optionsFilieres}
              name="filiere"
              className="md:col-span-2"
            />
          </div>
        </Carte>

        <Carte titre="Statut">
          <div className="grid gap-5 md:grid-cols-2">
            <Champ
              label="Statut"
              value={form.statut}
              onChange={maj('statut')}
              options={optionsStatutEtudiant}
              name="statut"
            />
            <Champ
              label="Année académique"
              value={form.annee}
              onChange={maj('annee')}
              name="annee"
            />
          </div>
        </Carte>
      </div>
    </>
  )
}
