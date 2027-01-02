import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import Champ from '../../components/Champ'
import exporterCsv from '../../utils/exporterCsv'
import {
  inscriptionsInitiales,
  optionsCursus,
  optionsNiveauxInscription,
  optionsFilieres,
} from '../../data/mockScolarite'

const formulaireVide = {
  nom: '',
  cursus: optionsCursus[0],
  niveau: optionsNiveauxInscription[0],
  filiere: optionsFilieres[0],
  date: '',
}

export default function Inscriptions() {
  const [lignes, setLignes] = useState(inscriptionsInitiales)
  const [formulaireOuvert, setFormulaireOuvert] = useState(false)
  const [formulaire, setFormulaire] = useState(formulaireVide)
  const [message, setMessage] = useState('')

  const champ = (nom) => (e) => setFormulaire({ ...formulaire, [nom]: e.target.value })

  const exporter = () =>
    exporterCsv('inscriptions-2025-2026.csv', [
      ['Matricule', 'Nom & Prénom', 'Cursus', 'Niveau', 'Filière', 'Date', 'Statut'],
      ...lignes.map((l) => [l.matricule, l.nom, l.cursus, l.niveau, l.filiere, l.date, l.statut]),
    ])

  const enregistrer = (e) => {
    e.preventDefault()
    const nom = formulaire.nom.trim()
    if (!nom) return setMessage("Renseignez le nom et le prénom de l'étudiant.")
    if (!formulaire.date.trim()) return setMessage("Renseignez la date d'inscription (jj/mm/aaaa).")

    const numeros = lignes
      .map((l) => Number(l.matricule.replace('SCN', '')))
      .filter((n) => !Number.isNaN(n))
    const matricule = `SCN${Math.max(2025000, ...numeros) + 1}`

    setLignes([
      ...lignes,
      {
        matricule,
        nom,
        cursus: formulaire.cursus,
        niveau: formulaire.niveau,
        filiere: formulaire.filiere,
        date: formulaire.date.trim(),
        statut: 'En attente',
        couleur: 'orange',
      },
    ])
    setFormulaire(formulaireVide)
    setFormulaireOuvert(false)
    setMessage(`Inscription enregistrée : ${nom} (matricule ${matricule}), dossier en attente de validation.`)
  }

  return (
    <>
      <PageHeader
        chemin="Accueil / Inscriptions"
        titre="Gestion des inscriptions"
        sousTitre="Nouvelles inscriptions — année 2025 – 2026"
        actions={
          <>
            <Bouton secondaire onClick={exporter}>
              Exporter (CSV)
            </Bouton>
            <Bouton onClick={() => setFormulaireOuvert(!formulaireOuvert)}>Nouvelle inscription</Bouton>
          </>
        }
      />

      {message && <p className="mb-3 text-sm font-semibold text-marine">{message}</p>}

      {formulaireOuvert && (
        <Carte titre="Nouvelle inscription" className="mb-5">
          <form onSubmit={enregistrer} className="flex flex-col gap-4">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <Champ
                label="Nom & Prénom"
                value={formulaire.nom}
                onChange={champ('nom')}
                placeholder="Ex. : NKOLO Alice"
              />
              <Champ label="Cursus" value={formulaire.cursus} onChange={champ('cursus')} options={optionsCursus} />
              <Champ
                label="Niveau"
                value={formulaire.niveau}
                onChange={champ('niveau')}
                options={optionsNiveauxInscription}
              />
              <Champ label="Filière" value={formulaire.filiere} onChange={champ('filiere')} options={optionsFilieres} />
              <Champ
                label="Date d'inscription"
                value={formulaire.date}
                onChange={champ('date')}
                placeholder="jj/mm/aaaa"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Bouton type="submit">Enregistrer l'inscription</Bouton>
              <Bouton secondaire onClick={() => setFormulaireOuvert(false)}>
                Annuler
              </Bouton>
            </div>
          </form>
        </Carte>
      )}

      <Carte>
        <Tableau
          colonnes={[
            {
              cle: 'matricule',
              titre: 'Matricule',
              rendu: (l) => (
                <Link to={`/scolarite/dossiers/${l.matricule}`} className="font-bold text-accent hover:underline">
                  {l.matricule}
                </Link>
              ),
            },
            { cle: 'nom', titre: 'Nom & Prénom' },
            { cle: 'cursus', titre: 'Cursus' },
            { cle: 'niveau', titre: 'Niveau' },
            { cle: 'filiere', titre: 'Filière' },
            { cle: 'date', titre: 'Date' },
            {
              cle: 'statut',
              titre: 'Statut',
              rendu: (l) => <Badge couleur={l.couleur}>{l.statut}</Badge>,
            },
          ]}
          lignes={lignes}
          cleLigne={(l) => `${l.matricule}-${l.date}`}
        />
      </Carte>
    </>
  )
}
