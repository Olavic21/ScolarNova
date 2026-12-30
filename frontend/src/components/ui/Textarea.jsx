export default function Textarea({ label, error, className = '', id, ...props }) {
  const fieldId = id || props.name
  return (
    <div className={className}>
      {label && (
        <label htmlFor={fieldId} className="sigis-label">
          {label}
        </label>
      )}
      <textarea
        id={fieldId}
        aria-invalid={Boolean(error)}
        className={`sigis-input min-h-24 resize-y ${error ? 'border-red-500' : ''}`}
        {...props}
      />
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}
