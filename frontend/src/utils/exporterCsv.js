// Télécharge un tableau de lignes (tableau de tableaux) sous forme de fichier CSV lisible dans Excel
export default function exporterCsv(nomFichier, lignes) {
  const contenu = lignes.map((l) => l.join(';')).join('\n')
  const blob = new Blob(['\ufeff' + contenu], { type: 'text/csv;charset=utf-8' })
  const lien = document.createElement('a')
  lien.href = URL.createObjectURL(blob)
  lien.download = nomFichier
  lien.click()
}
