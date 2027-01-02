import { Link } from 'react-router-dom'

// ---------- Briques communes du site public ----------
function Titre({ titre, sousTitre }) {
  return (
    <div className="mb-6">
      <h1 className="text-[30px] font-extrabold leading-tight text-marine">{titre}</h1>
      {sousTitre && <p className="mt-1.5 text-[15px] text-slate-500">{sousTitre}</p>}
    </div>
  )
}

function CarteInfo({ titre, texte, to, titreBleu = true }) {
  const contenu = (
    <>
      <div className={`text-[21px] font-extrabold leading-snug ${titreBleu ? 'text-accent' : 'text-marine'}`}>{titre}</div>
      <p className="mt-2 text-[15px] leading-relaxed text-slate-500">{texte}</p>
    </>
  )
  const style = 'block rounded-2xl border border-slate-200 bg-white px-6 py-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]'
  return to ? (
    <Link to={to} className={`${style} transition hover:border-accent hover:shadow-md`}>
      {contenu}
    </Link>
  ) : (
    <div className={style}>{contenu}</div>
  )
}

// ---------- Accueil ----------
export function Accueil() {
  return (
    <>
      <section className="-mx-12 -mt-9 mb-9 bg-gradient-to-r from-marine via-[#1b4b95] to-accent px-12 py-[76px] text-white xl:px-[82px]">
        <div className="mx-auto flex max-w-[1760px] items-center justify-between gap-12">
          <div className="max-w-[720px]">
            <h1 className="text-[46px] font-extrabold leading-[1.15] tracking-tight xl:text-[54px]">
              Le campus connecté, la
              <br />
              gestion simplifiée.
            </h1>
            <p className="mt-5 max-w-[600px] text-[19px] leading-relaxed text-slate-100">
              ScolarNova accompagne étudiants, enseignants et services de scolarité de SUP'PTIC tout au long du
              parcours académique.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/premier-cycle"
                className="rounded-lg bg-orange px-6 py-3.5 text-[15px] font-bold text-white transition hover:bg-amber-600"
              >
                Découvrir les cursus
              </Link>
              <Link
                to="/connexion"
                className="rounded-lg border border-white/50 px-6 py-3.5 text-[15px] font-bold text-white transition hover:bg-white/10"
              >
                Se connecter
              </Link>
            </div>
          </div>
          <div className="hidden h-[320px] w-[440px] shrink-0 rounded-2xl border border-white/25 bg-white/10 lg:block" />
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-3">
        <CarteInfo
          titre="Premier cycle — Licence"
          texte="Cursus ITT et IPT, du niveau 1 au niveau 3, avec les filières IR, RC et RT en ITT3."
          to="/premier-cycle"
          titreBleu={false}
        />
        <CarteInfo
          titre="Deuxième cycle — Master"
          texte="Cursus Ingénieur (IT1, IT2) et Administrateur (ADM1, ADM2)."
          to="/deuxieme-cycle"
          titreBleu={false}
        />
        <CarteInfo
          titre="Espace personnel"
          texte="Accédez à vos notes, vos documents et votre emploi du temps selon votre profil."
          to="/connexion"
          titreBleu={false}
        />
      </div>
    </>
  )
}

// ---------- Présentation ----------
export function Presentation() {
  return (
    <>
      <Titre titre="Présentation de ScolarNova" sousTitre="La plateforme de gestion de la scolarité de SUP'PTIC" />
      <div className="grid gap-6 md:grid-cols-3">
        <CarteInfo
          titre="Quatre espaces"
          texte="Administrateur, Scolarité, Enseignant et Étudiant, chacun avec une navigation adaptée."
        />
        <CarteInfo
          titre="Un dossier unique"
          texte="Le parcours académique et administratif de chaque étudiant est suivi d'un bout à l'autre."
        />
        <CarteInfo
          titre="Des résultats fiables"
          texte="Notes, délibérations et publications sont gérées dans un circuit validé."
        />
      </div>
    </>
  )
}

// ---------- Premier cycle ----------
export function PremierCycle() {
  return (
    <>
      <Titre titre="Premier cycle — Licence" sousTitre="Trois niveaux, deux cursus : ITT et IPT" />
      <div className="grid gap-6 md:grid-cols-3">
        <CarteInfo
          titre="Cursus ITT"
          texte="ITT1, ITT2 et ITT3, avec filières IR, RC et RT en troisième année."
          to="/cursus/itt"
        />
        <CarteInfo
          titre="Cursus IPT"
          texte="IPT1, IPT2 et IPT3, orienté poste et transmissions."
          to="/cursus/ipt"
        />
        <CarteInfo titre="Diplôme" texte="Licence délivrée à l'issue de la troisième année validée." />
      </div>
    </>
  )
}

// ---------- Deuxième cycle ----------
export function DeuxiemeCycle() {
  return (
    <>
      <Titre titre="Deuxième cycle — Master" sousTitre="Cursus Ingénieur et Administrateur" />
      <div className="grid gap-6 md:grid-cols-3">
        <CarteInfo
          titre="Cursus Ingénieur"
          texte="IT1 et IT2, spécialités réseaux et sécurité des réseaux."
        />
        <CarteInfo
          titre="Cursus Administrateur"
          texte="ADM1 et ADM2, spécialité management des télécommunications."
        />
        <CarteInfo titre="Diplôme" texte="Master délivré à l'issue de la deuxième année validée." />
      </div>
    </>
  )
}

// ---------- Cursus ITT ----------
export function CursusITT() {
  return (
    <>
      <Titre
        titre="Cursus ITT"
        sousTitre="Ingénierie des télécommunications et des TIC — Premier cycle"
      />
      <div className="grid gap-6 md:grid-cols-3">
        <CarteInfo
          titre="ITT1"
          texte="Première année : bases de l'ingénierie, mathématiques, architecture des ordinateurs."
        />
        <CarteInfo
          titre="ITT2"
          texte="Deuxième année : réseaux informatiques, systèmes et transmissions."
        />
        <CarteInfo
          titre="ITT3"
          texte="Troisième année : spécialisation par filière — IR, RC ou RT."
        />
      </div>
    </>
  )
}

// ---------- Cursus IPT ----------
export function CursusIPT() {
  return (
    <>
      <Titre
        titre="Cursus IPT"
        sousTitre="Ingénierie de la poste et des transmissions — Premier cycle"
      />
      <div className="grid gap-6 md:grid-cols-3">
        <CarteInfo
          titre="IPT1"
          texte="Première année : fondamentaux de la poste et des transmissions."
        />
        <CarteInfo
          titre="IPT2"
          texte="Deuxième année : management des télécommunications, techniques d'exploitation postale."
        />
        <CarteInfo
          titre="IPT3"
          texte="Troisième année : approfondissement et projet de fin de cycle."
        />
      </div>
    </>
  )
}
