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
  dossiersAdministratifs,
  optionsNiveauxDossiers,
  optionsStatutsDossiers,
  optionsAnneesDossiers,
  optionsFilieresDossiers,
} from '../../data/mockScolarite'

const filtresInitiaux = {
  niveau: optionsNiveauxDossiers[0],
  statut: optionsStatutsDossiers[0],
  annee: '2025 – 2026',
  filiere: optionsFilieresDossiers[0],
}

export default function Dossiers() {
  const [lignes, setLignes] = useState(dossiersAdministratifs)
  const [filtres, setFiltres] = useState(filtresInitiaux)
  const [selection, setSelection] = useState([])
  const [message, setMessage] = useState('')

  const visibles = lignes.filter(
    (l) =>
      (filtres.niveau === optionsNiveauxDossiers[0] || l.niveau === filtres.niveau) &&
      (filtres.statut === optionsStatutsDossiers[0] || l.statut === filtres.statut) &&
      (filtres.annee === optionsAnneesDossiers[0] || l.annee === filtres.annee) &&
      (filtres.filiere === optionsFilieresDossiers[0] || l.filiere === filtres.filiere),
  )

  // La sélection ne porte que sur les dossiers actuellement visibles (filtres appliqués).
  const selectionVisible = visibles.filter((l) => selection.includes(l.matricule))
  const toutSelectionne = visibles.length > 0 && selectionVisible.length === visibles.length

  const changerFiltre = (nom) => (e) => setFiltres({ ...filtres, [nom]: e.target.value })

  const basculerLigne = (matricule) =>
    setSelection(selection.includes(matricule) ? selection.filter((m) => m !== matricule) : [...selection, matricule])

  const basculerTout = () => {
    const visiblesSelectionnes = visibles.map((l) => l.matricule)
    if (toutSelectionne) {
      setSelection(selection.filter((m) => !visiblesSelectionnes.includes(m)))
    } else {
      setSelection([...new Set([...selection, ...visiblesSelectionnes])])
    }
  }

  const validerSelection = () => {
    if (selectionVisible.length === 0) {
      return setMessage('Sélectionnez au moins un dossier à valider.')
    }
    const matricules = selectionVisible.map((l) => l.matricule)
    setLignes(
      lignes.map((l) =>
        matricules.includes(l.matricule) ? { ...l, statut: 'Validé', couleur: 'vert' } : l,
      ),
    )
    setSelection([])
    setMessage(
      matricules.length > 1
        ? `${matricules.length} dossiers validés avec succès.`
        : `Le dossier ${matricules[0]} a été validé avec succès.`,
    )
  }

  const exporter = () =>
    exporterCsv('dossiers-administratifs.csv', [
      ['Matricule', 'Nom & Prénom', 'Niveau', 'Documents', 'Statut', 'Filière', 'Année'],
      ...visibles.map((l) => [l.matricule, l.nom, l.niveau, l.documents, l.statut, l.filiere, l.annee]),
    ])

  return (
    <>
      <PageHeader
        chemin="Accueil / Dossiers administratifs"
        titre="Liste des dossiers administratifs"
        sousTitre="2 847 dossiers · 2025 – 2026"
        actions={
          <>
            <Bouton secondaire onClick={exporter}>
              Exporter
            </Bouton>
            <Bouton onClick={validerSelection}>Valider la sélection</Bouton>
          </>
        }
      />

      {message && <p className="mb-3 text-sm font-semibold text-marine">{message}</p>}

      <Carte className="mb-5">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Champ label="Niveau" value={filtres.niveau} onChange={changerFiltre('niveau')} options={optionsNiveauxDossiers} />
          <Champ label="Statut" value={filtres.statut} onChange={changerFiltre('statut')} options={optionsStatutsDossiers} />
          <Champ label="Année" value={filtres.annee} onChange={changerFiltre('annee')} options={optionsAnneesDossiers} />
          <Champ label="Filière" value={filtres.filiere} onChange={changerFiltre('filiere')} options={optionsFilieresDossiers} />
        </div>
      </Carte>

      <Carte>
        <Tableau
          colonnes={[
            {
              cle: 'selection',
              titre: (
                <input
                  type="checkbox"
                  aria-label="Tout sélectionner"
                  checked={toutSelectionne}
                  onChange={basculerTout}
                  className="h-4 w-4 accent-accent"
                />
              ),
              className: 'w-12',
              rendu: (l) => (
                <input
                  type="checkbox"
                  aria-label={`Sélectionner le dossier ${l.matricule}`}
                  checked={selection.includes(l.matricule)}
                  onChange={() => basculerLigne(l.matricule)}
                  className="h-4 w-4 accent-accent"
                />
              ),
            },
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
            { cle: 'niveau', titre: 'Niveau' },
            { cle: 'documents', titre: 'Documents' },
            {
              cle: 'statut',
              titre: 'Statut',
              rendu: (l) => <Badge couleur={l.couleur}>{l.statut}</Badge>,
            },
          ]}
          lignes={visibles}
          cleLigne="matricule"
          vide="Aucun dossier ne correspond aux filtres sélectionnés."
        />
      </Carte>
    </>
  )
}
