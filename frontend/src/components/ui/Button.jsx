import LoadingSpinner from './LoadingSpinner'

const variants = {
  primary: 'bg-royal text-white hover:bg-royal-600 shadow-sm',
  secondary: 'border border-line bg-white text-navy hover:bg-slate-50',
  ghost: 'text-navy hover:bg-slate-100',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  gold: 'bg-gold text-navy hover:bg-[#b8933d]',
}

const sizes = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-sm',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <LoadingSpinner size="sm" />}
      {children}
    </button>
  )
}
