import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import StatCard from '../../components/StatCard'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import Champ from '../../components/Champ'
import exporterCsv from '../../utils/exporterCsv'
import {
  statsPersonnel,
  totalPersonnels,
  personnels,
  nouveauPersonnelInitial,
  optionsServicePersonnel,
  teinteStatut,
} from '../../data/mockAdmin'

export default function Personnel() {
  const [lignes, setLignes] = useState(personnels)
  const [formOuvert, setFormOuvert] = useState(false)
  const [nouveau, setNouveau] = useState(nouveauPersonnelInitial)
  const [ajoutes, setAjoutes] = useState(0)
  const [message, setMessage] = useState(null)

  const total = totalPersonnels + ajoutes
  const indicateurs = statsPersonnel.map((s, i) => (i === 0 ? { ...s, valeur: String(total) } : s))

  const exporter = () =>
    exporterCsv('personnels.csv', [
      ['Matricule', 'Nom & Prénom', 'Fonction', 'Service', 'Statut'],
      ...lignes.map((p) => [p.matricule, p.nom, p.fonction, p.service, p.statut]),
    ])

  const ouvrirDetail = (p) =>
    setMessage({
      ok: true,
      texte: `Dossier de ${p.nom} (${p.matricule}) — ${p.fonction}, service ${p.service}, statut : ${p.statut}.`,
    })

  const basculerFormulaire = () => {
    setFormOuvert(!formOuvert)
    setNouveau(nouveauPersonnelInitial)
    setMessage(null)
  }

  const maj = (champ) => (e) => setNouveau({ ...nouveau, [champ]: e.target.value })

  const ajouter = () => {
    if (!nouveau.nom.trim() || !nouveau.fonction.trim()) {
      setMessage({ ok: false, texte: 'Le nom et la fonction sont obligatoires.' })
      return
    }
    const matricule = `PER2026${String(total).padStart(3, '0')}`
    const nom = nouveau.nom.trim()
    setLignes([
      ...lignes,
      {
        matricule,
        nom,
        fonction: nouveau.fonction.trim(),
        service: nouveau.service,
        statut: 'Actif',
      },
    ])
    setAjoutes(ajoutes + 1)
    setFormOuvert(false)
    setNouveau(nouveauPersonnelInitial)
    setMessage({ ok: true, texte: `${nom} a été ajouté au personnel (matricule ${matricule}).` })
  }

  return (
    <>
      <PageHeader
        chemin="Accueil / Personnel"
        titre="Gestion des personnels administratifs"
        sousTitre={`${total} personnels · 6 services`}
        actions={
          <>
            <Bouton secondaire onClick={exporter}>
              Exporter (CSV)
            </Bouton>
            <Bouton onClick={basculerFormulaire}>Nouveau personnel</Bouton>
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

      {formOuvert && (
        <Carte titre="Nouveau personnel" className="mb-5">
          <div className="grid gap-5 md:grid-cols-3">
            <Champ
              label="Nom & Prénom *"
              value={nouveau.nom}
              onChange={maj('nom')}
              placeholder="Ex. M. NOM Prénom"
              name="nom"
            />
            <Champ
              label="Fonction *"
              value={nouveau.fonction}
              onChange={maj('fonction')}
              placeholder="Ex. Gestionnaire"
              name="fonction"
            />
            <Champ
              label="Service"
              value={nouveau.service}
              onChange={maj('service')}
              options={optionsServicePersonnel}
              name="service"
            />
          </div>
          <div className="mt-5 flex justify-end gap-3">
            <Bouton secondaire onClick={basculerFormulaire}>
              Annuler
            </Bouton>
            <Bouton onClick={ajouter}>Ajouter le personnel</Bouton>
          </div>
        </Carte>
      )}

      <div className="mb-5 grid grid-cols-4 gap-4">
        {indicateurs.map((s) => (
          <StatCard
            key={s.titre}
            titre={s.titre}
            valeur={s.valeur}
            detail={s.detail}
            couleurDetail={s.couleurDetail}
          />
        ))}
      </div>

      <Carte>
        <Tableau
          colonnes={[
            {
              cle: 'matricule',
              titre: 'Matricule',
              rendu: (p) => (
                <button
                  type="button"
                  onClick={() => ouvrirDetail(p)}
                  className="font-bold text-accent hover:underline"
                >
                  {p.matricule}
                </button>
              ),
            },
            { cle: 'nom', titre: 'Nom & Prénom' },
            { cle: 'fonction', titre: 'Fonction' },
            { cle: 'service', titre: 'Service' },
            {
              cle: 'statut',
              titre: 'Statut',
              rendu: (p) => <Badge couleur={teinteStatut(p.statut)}>{p.statut}</Badge>,
            },
          ]}
          lignes={lignes}
          cleLigne="matricule"
        />
      </Carte>
    </>
  )
}
