import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Champ from '../../components/Champ'
import Tableau from '../../components/Tableau'
import { enseignantProfil } from '../../data/mockEnseignant'

const CHAMPS = [
  { cle: 'email', label: 'E-mail', type: 'email' },
  { cle: 'telephone', label: 'Téléphone', type: 'tel' },
  { cle: 'bureau', label: 'Bureau' },
  { cle: 'departement', label: 'Département' },
  { cle: 'grade', label: 'Grade', pleineLargeur: true },
]

export default function Profil() {
  const [coordonnees, setCoordonnees] = useState(enseignantProfil.coordonnees)
  const [brouillon, setBrouillon] = useState(enseignantProfil.coordonnees)
  const [enEdition, setEnEdition] = useState(false)
  const [message, setMessage] = useState('')

  const modifier = (cle, valeur) => setBrouillon((actuel) => ({ ...actuel, [cle]: valeur }))

  const commencer = () => {
    setBrouillon(coordonnees)
    setEnEdition(true)
    setMessage('')
  }

  const annuler = () => {
    setBrouillon(coordonnees)
    setEnEdition(false)
    setMessage('')
  }

  const enregistrer = () => {
    setCoordonnees(brouillon)
    setEnEdition(false)
    setMessage('Vos informations ont été enregistrées.')
  }

  return (
    <>
      <PageHeader
        chemin="Accueil / Mon profil"
        titre={enseignantProfil.nomComplet}
        sousTitre={enseignantProfil.sousTitre}
        actions={
          enEdition ? (
            <>
              <Bouton secondaire onClick={annuler}>Annuler</Bouton>
              <Bouton onClick={enregistrer}>Enregistrer</Bouton>
            </>
          ) : (
            <Bouton onClick={commencer}>Modifier mes informations</Bouton>
          )
        }
      />

      {message && (
        <p role="status" className="mb-4 text-sm font-semibold text-ok">
          {message}
        </p>
      )}

      <div className="grid grid-cols-2 gap-5">
        <Carte titre="Coordonnées">
          <div className="grid grid-cols-2 gap-x-5 gap-y-4">
            {CHAMPS.map((c) => (
              <Champ
                key={c.cle}
                label={c.label}
                type={c.type || 'text'}
                value={enEdition ? brouillon[c.cle] : coordonnees[c.cle]}
                onChange={enEdition ? (e) => modifier(c.cle, e.target.value) : undefined}
                className={c.pleineLargeur ? 'col-span-2' : ''}
              />
            ))}
          </div>
        </Carte>

        <Carte titre="Mes affectations 2025 – 2026">
          <Tableau
            colonnes={[
              { cle: 'ue', titre: 'UE' },
              { cle: 'cursus', titre: 'Cursus' },
              { cle: 'heures', titre: 'Heures' },
            ]}
            lignes={enseignantProfil.affectations}
            cleLigne="ue"
          />
        </Carte>
      </div>
    </>
  )
}
