import { useAuth } from '../contexts/AuthContext'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import Badge from '../components/ui/Badge'

/** Écran explicite pour une fonctionnalité non encore exposée par le Backend. */
export default function Placeholder({ titre, reason = 'Cette fonctionnalité n’est pas encore exposée par l’API SIGIS.' }) {
  const { user } = useAuth()
  return (
    <>
      <PageHeader titre={titre} chemin={[user?.role]} />
      <Card>
        <div className="flex flex-col items-center py-10 text-center">
          <Badge tone="gold">Non disponible dans l’API</Badge>
          <p className="mt-4 max-w-md text-sm text-muted">{reason}</p>
          <p className="mt-2 max-w-md text-xs text-muted">
            Aucune donnée simulée n’est affichée : cet écran sera activé dès que l’endpoint correspondant sera ajouté au Backend.
          </p>
        </div>
      </Card>
    </>
  )
}
