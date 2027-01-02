// Champ de formulaire : libellé au-dessus + input, select (options) ou textarea.
// Sans `onChange`, le champ est en lecture seule (utile pour les fiches de consultation).
// options = ['A', 'B'] ou [{ valeur, label }]
export default function Champ({
  label,
  value = '',
  onChange,
  type = 'text',
  options,
  placeholder,
  className = '',
  readOnly = false,
  disabled = false,
  textarea = false,
  rows = 4,
  name,
}) {
  const base =
    'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-[15px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-accent focus:ring-2 focus:ring-accent/20'
  const estLecture = readOnly || !onChange
  return (
    <label className={`block ${className}`}>
      {label && <span className="text-[13px] font-bold text-marine">{label}</span>}
      {options ? (
        <select
          name={name}
          value={value ?? ''}
          onChange={onChange}
          disabled={disabled}
          className={`${base} ${disabled ? 'bg-slate-50' : ''}`}
        >
          {options.map((o) => {
            const v = typeof o === 'string' ? o : o.valeur
            const t = typeof o === 'string' ? o : o.label
            return (
              <option key={v} value={v}>
                {t}
              </option>
            )
          })}
        </select>
      ) : textarea ? (
        <textarea
          name={name}
          value={value ?? ''}
          onChange={onChange}
          readOnly={estLecture}
          disabled={disabled}
          placeholder={placeholder}
          rows={rows}
          className={base}
        />
      ) : (
        <input
          name={name}
          type={type}
          value={value ?? ''}
          onChange={onChange}
          readOnly={estLecture}
          disabled={disabled}
          placeholder={placeholder}
          className={base}
        />
      )}
    </label>
  )
}
