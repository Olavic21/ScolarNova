import PageHeader from '../components/PageHeader'
import Carte from '../components/Carte'

export default function Placeholder({ titre }) {
  return (
    <>
      <PageHeader chemin={`Accueil / ${titre}`} titre={titre} />
      <Carte>
        <p className="py-10 text-center text-slate-500">Cet écran sera réalisé prochainement.</p>
      </Carte>
    </>
  )
}
