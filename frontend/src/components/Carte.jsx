// Compatibilité ascendante avec les anciens imports
export default function Carte({ children, className = '' }) {
  return <div className={`sigis-card p-4 ${className}`}>{children}</div>
}
