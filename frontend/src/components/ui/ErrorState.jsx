import Button from './Button'

export default function ErrorState({ message = 'Une erreur est survenue lors du chargement.', onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center px-6 py-10 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-xl text-red-600">
        !
      </div>
      <h3 className="text-sm font-semibold text-navy">Impossible d'afficher ces données</h3>
      <p className="mt-1 max-w-md text-sm text-muted">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="mt-4">
          Réessayer
        </Button>
      )}
    </div>
  )
}
