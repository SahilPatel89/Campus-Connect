import { Link } from 'react-router-dom'

const VARIANTS = {
  primary:
    'bg-[#8B7CF6] text-[#101522] font-semibold hover:bg-[#9C8FF8] shadow-[0_6px_20px_-6px_rgba(139,124,246,0.55)] border border-[#A599FA]/40',
  secondary:
    'bg-[#1B2433] text-[#F1F3F8] hover:bg-[#232F42] border border-slate-400/20 hover:border-slate-300/30',
  cyan:
    'bg-[#55B8C9]/15 text-[#7CD3E2] hover:bg-[#55B8C9]/22 border border-[#55B8C9]/30',
  ghost:
    'bg-transparent text-[#A3AEC2] hover:text-[#F1F3F8] hover:bg-white/[0.04] border border-transparent',
}

const SIZES = {
  sm: 'px-3.5 py-1.5 text-xs rounded-lg',
  md: 'px-4.5 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3 text-sm sm:text-base rounded-xl',
}

/**
 * Shared button supporting both <button> and React Router <Link>.
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  className = '',
  type = 'button',
  ...props
}) {
  const classes = [
    'inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B7CF6]/60 disabled:cursor-not-allowed disabled:opacity-60',
    VARIANTS[variant] ?? VARIANTS.primary,
    SIZES[size] ?? SIZES.md,
    className,
  ].join(' ')

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    )
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  )
}
