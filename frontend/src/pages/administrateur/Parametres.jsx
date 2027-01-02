import { useState } from 'react'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Tableau from '../../components/Tableau'
import Champ from '../../components/Champ'
import {
  rolesUtilisateurs,
  derniersComptes,
  optionsRoles,
  nouveauCompteInitial,
} from '../../data/mockAdmin'

// Espace les milliers : 2847 -> « 2 847 »
const formatNombre = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')

export default function Parametres() {
  const [roles, setRoles] = useState(rolesUtilisateurs)
  const [comptes, setComptes] = useState(derniersComptes)
  const [formOuvert, setFormOuvert] = useState(false)
  const [nouveau, setNouveau] = useState(nouveauCompteInitial)
  const [message, setMessage] = useState(null)

  const basculerFormulaire = () => {
    setFormOuvert(!formOuvert)
    setNouveau(nouveauCompteInitial)
    setMessage(null)
  }

  const creerCompte = () => {
    const compte = nouveau.compte.trim()
    const role = nouveau.role
    if (!compte) {
      setMessage({ ok: false, texte: 'Le nom du compte est obligatoire.' })
      return
    }
    const dateDuJour = new Date().toLocaleDateString('fr-FR')
    setComptes([{ compte, role, creeLe: dateDuJour }, ...comptes])
    setRoles(roles.map((r) => (r.role === role ? { ...r, utilisateurs: r.utilisateurs + 1 } : r)))
    setFormOuvert(false)
    setNouveau(nouveauCompteInitial)
    setMessage({ ok: true, texte: `Le compte « ${compte} » a été créé avec le rôle ${role}.` })
  }

  return (
    <>
      <PageHeader
        chemin="Accueil / Comptes et rôles"
        titre="Gestion des comptes utilisateurs et des rôles"
        sousTitre="Droits d'accès par profil"
        actions={<Bouton onClick={basculerFormulaire}>Nouveau compte</Bouton>}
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
        <Carte titre="Nouveau compte" className="mb-5">
          <div className="grid gap-5 md:grid-cols-2">
            <Champ
              label="Compte *"
              value={nouveau.compte}
              onChange={(e) => setNouveau({ ...nouveau, compte: e.target.value })}
              placeholder="Ex. ENS2026040 — M. NOM Prénom"
              name="compte"
            />
            <Champ
              label="Rôle"
              value={nouveau.role}
              onChange={(e) => setNouveau({ ...nouveau, role: e.target.value })}
              options={optionsRoles}
              name="role"
            />
          </div>
          <div className="mt-5 flex justify-end gap-3">
            <Bouton secondaire onClick={basculerFormulaire}>
              Annuler
            </Bouton>
            <Bouton onClick={creerCompte}>Créer le compte</Bouton>
          </div>
        </Carte>
      )}

      <div className="grid gap-5 xl:grid-cols-2">
        <Carte titre="Rôles">
          <Tableau
            colonnes={[
              { cle: 'role', titre: 'Rôle' },
              {
                cle: 'utilisateurs',
                titre: 'Utilisateurs',
                rendu: (r) => formatNombre(r.utilisateurs),
              },
              { cle: 'acces', titre: 'Accès' },
            ]}
            lignes={roles}
            cleLigne="role"
          />
        </Carte>

        <Carte titre="Derniers comptes créés">
          <Tableau
            colonnes={[
              { cle: 'compte', titre: 'Compte' },
              { cle: 'role', titre: 'Rôle' },
              { cle: 'creeLe', titre: 'Créé le' },
            ]}
            lignes={comptes}
            cleLigne={(c, i) => `${c.compte}-${c.role}-${i}`}
          />
        </Carte>
      </div>
    </>
  )
}
