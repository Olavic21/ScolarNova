import { api } from '../../services/api'
import { useToast } from '../../contexts/ToastContext'
import PageHeader from '../../components/common/PageHeader'
import Card from '../../components/common/Card'
import { Button } from '../../components/ui'
import { csvExport } from '../../utils/format'

export default function RapportsPage() {
  const toast = useToast()

  const exporter = async (endpoint, filename, headers, mapper) => {
    try {
      const rows = await api.get(endpoint)
      csvExport(filename, headers, rows.map(mapper))
      toast.success(`Export généré : ${filename}`)
    } catch (err) {
      toast.error(err.message)
    }
  }

  const exporterStatistiques = async () => {
    try {
      const s = await api.get('/api/dashboard/stats')
      const lignes = [
        ...Object.entries(s.compteurs || {}).map(([k, v]) => ['Compteur', k, v]),
        ...(s.repartition?.par_niveau || []).map((r) => ['Par niveau', r.code, r.total]),
        ...(s.repartition?.par_filiere || []).map((r) => ['Par filière', r.code, r.total]),
      ]
      csvExport('sigis-statistiques.csv', ['Catégorie', 'Libellé', 'Valeur'], lignes)
      toast.success('Rapport statistique exporté.')
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <>
      <PageHeader titre="Rapports et exports" sousTitre="Exportations CSV des données réelles de la base SIGIS" />
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Listes administratives">
          <div className="space-y-3">
            <Button variant="secondary" className="w-full justify-start" onClick={() =>
              exporter('/api/etudiants', 'sigis-etudiants.csv', ['ID', 'Matricule', 'Nom', 'Prénom', 'Email', 'Actif'],
                (e) => [e.id, e.matricule, e.nom, e.prenom, e.email, e.actif])}>
              Exporter les étudiants (CSV)
            </Button>
            <Button variant="secondary" className="w-full justify-start" onClick={() =>
              exporter('/api/enseignants', 'sigis-enseignants.csv', ['ID', 'Matricule', 'Nom', 'Prénom', 'Email', 'Actif'],
                (e) => [e.id, e.matricule, e.nom, e.prenom, e.email, e.actif])}>
              Exporter les enseignants (CSV)
            </Button>
            <Button variant="secondary" className="w-full justify-start" onClick={() =>
              exporter('/api/personnel', 'sigis-personnel.csv', ['ID', 'Matricule', 'Nom', 'Prénom', 'Email', 'Actif'],
                (e) => [e.id, e.matricule, e.nom, e.prenom, e.email, e.actif])}>
              Exporter le personnel administratif (CSV)
            </Button>
          </div>
        </Card>
        <Card title="Données académiques">
          <div className="space-y-3">
            <Button variant="secondary" className="w-full justify-start" onClick={() =>
              exporter('/api/inscriptions', 'sigis-inscriptions.csv', ['ID', 'Étudiant #', 'Niveau #', 'Année #', 'Statut'],
                (i) => [i.id, i.etudiant_id, i.niveau_id, i.annee_id, i.statut])}>
              Exporter les inscriptions (CSV)
            </Button>
            <Button variant="secondary" className="w-full justify-start" onClick={() =>
              exporter('/api/notes', 'sigis-notes.csv', ['ID', 'Inscription #', 'UE #', 'Valeur', 'Statut'],
                (n) => [n.id, n.inscription_id, n.ue_id, n.valeur, n.statut])}>
              Exporter les notes (CSV)
            </Button>
            <Button className="w-full justify-start" onClick={exporterStatistiques}>
              Exporter le rapport statistique (CSV)
            </Button>
          </div>
        </Card>
      </div>
    </>
  )
}
