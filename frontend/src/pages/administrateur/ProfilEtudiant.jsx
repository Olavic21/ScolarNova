import { useNavigate, useParams } from 'react-router-dom'
import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import StatCard from '../../components/StatCard'
import Badge from '../../components/Badge'
import Tableau from '../../components/Tableau'
import Champ from '../../components/Champ'
import exporterCsv from '../../utils/exporterCsv'
import {
  ficheEtudiant,
  parcoursEtudiant,
  documentsFicheEtudiant,
  teinteStatut,
} from '../../data/mockAdmin'

export default function ProfilEtudiant() {
  const { matricule = ficheEtudiant.matriculeDefaut } = useParams()
  const navigate = useNavigate()
  const f = ficheEtudiant

  const exporterDossier = () =>
    exporterCsv(`dossier-${matricule}.csv`, [
      ['Champ', 'Valeur'],
      ['Matricule', matricule],
      ['Nom', f.nom],
      ['Prénom', f.prenom],
      ['Date de naissance', f.dateNaissance],
      ['Sexe', f.sexe],
      ['Téléphone', f.telephone],
      ['E-mail', f.email],
      ['Adresse', f.adresse],
      ['Cursus', f.cursus],
      ['Niveau', f.niveau],
      ['Filière', f.filiere],
      ['Année académique', f.annee],
      ['Statut administratif', f.statut],
      ['Moyenne semestre 1', f.moyenneS1],
      ['Crédits validés', `${f.creditsValides} / ${f.creditsTotal}`],
    ])

  return (
    <>
      <PageHeader
        chemin={`Accueil / Gestion des étudiants / ${matricule}`}
        titre={f.nomComplet}
        sousTitre={`Matricule ${matricule} · ${f.niveau} · ${f.filiere} · ${f.annee}`}
        actions={
          <>
            <Bouton secondaire onClick={exporterDossier}>
              Exporter le dossier
            </Bouton>
            <Bouton
              secondaire
              onClick={() => navigate(`/administrateur/etudiants/${matricule}/modifier`)}
            >
              Modifier
            </Bouton>
            <Bouton onClick={() => window.print()}>Imprimer la fiche</Bouton>
          </>
        }
      />

      <div className="mb-5 grid grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="text-[13px] text-slate-500">Statut administratif</div>
          <div className="mt-2">
            <Badge couleur={teinteStatut(f.statut)}>{f.statut}</Badge>
          </div>
          <div className="mt-2 text-[13px] font-bold text-ok">
            Dossier validé le {f.dossierValideLe}
          </div>
        </div>
        <StatCard titre="Moyenne semestre 1" valeur={f.moyenneS1} detail={f.evolutionMoyenne} />
        <StatCard
          titre="Crédits validés"
          valeur={`${f.creditsValides} / ${f.creditsTotal}`}
          detail={`${f.pourcentageParcours} % du parcours`}
        />
        <StatCard
          titre="Absences non justifiées"
          valeur={f.absencesNonJustifiees}
          detail="À surveiller"
          couleurDetail="text-amber-700"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[5fr_6fr]">
        <Carte titre="Informations personnelles">
          <div className="grid gap-5 md:grid-cols-2">
            <Champ label="Nom" value={f.nom} readOnly />
            <Champ label="Prénom" value={f.prenom} readOnly />
            <Champ label="Date de naissance" value={f.dateNaissance} readOnly />
            <Champ label="Sexe" value={f.sexe} readOnly />
            <Champ label="Téléphone" value={f.telephone} readOnly />
            <Champ label="E-mail" value={f.email} readOnly />
            <Champ label="Adresse" value={f.adresse} readOnly className="md:col-span-2" />
          </div>
        </Carte>

        <Carte>
          <h2 className="mb-3.5 text-[19px] font-extrabold leading-snug text-marine">
            Parcours académique
          </h2>
          <Tableau
            colonnes={[
              { cle: 'annee', titre: 'Année' },
              { cle: 'cursus', titre: 'Cursus' },
              { cle: 'niveau', titre: 'Niveau' },
              { cle: 'filiere', titre: 'Filière' },
              {
                cle: 'decision',
                titre: 'Décision',
                rendu: (p) => <Badge couleur={teinteStatut(p.decision)}>{p.decision}</Badge>,
              },
            ]}
            lignes={parcoursEtudiant}
            cleLigne="annee"
          />

          <h2 className="mb-3.5 mt-6 text-[19px] font-extrabold leading-snug text-marine">
            Documents administratifs
          </h2>
          <Tableau
            colonnes={[
              { cle: 'document', titre: 'Document' },
              {
                cle: 'statut',
                titre: 'Statut',
                rendu: (d) => <Badge couleur={teinteStatut(d.statut)}>{d.statut}</Badge>,
              },
            ]}
            lignes={documentsFicheEtudiant}
            cleLigne="document"
          />
        </Carte>
      </div>
    </>
  )
}
