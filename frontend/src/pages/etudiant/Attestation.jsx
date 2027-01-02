import PageHeader from '../../components/PageHeader'
import Carte from '../../components/Carte'
import Bouton from '../../components/Bouton'
import Champ from '../../components/Champ'
import { attestation } from '../../data/mock'

export default function Attestation() {
  return (
    <>
      <PageHeader
        chemin="Accueil / Documents / Attestation"
        titre="Attestation d'inscription"
        sousTitre="Année académique 2025 – 2026"
        actions={<Bouton onClick={() => window.print()}>Télécharger le PDF</Bouton>}
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <Carte titre="Aperçu du document">
          <div className="min-h-[290px] rounded-lg border border-slate-300 bg-white p-7">
            <h3 className="text-center text-[17px] font-extrabold tracking-wide text-marine">{attestation.titre}</h3>
            <p className="mt-5 text-[15px] leading-relaxed text-slate-600">
              Le Directeur de SUP'PTIC atteste que <strong className="text-slate-800">MBOOU Jean Pierre</strong>, né le
              12/03/2003, est régulièrement inscrit en <strong className="text-slate-800">ITT1</strong>, filière
              Informatique et réseaux, pour l'année académique 2025 – 2026.
            </p>
          </div>
        </Carte>

        <Carte titre="Informations du document">
          <div className="grid gap-4 sm:grid-cols-2">
            {attestation.infos.map((info) => (
              <Champ key={info.libelle} label={info.libelle} value={info.valeur} readOnly />
            ))}
          </div>
        </Carte>
      </div>
    </>
  )
}
