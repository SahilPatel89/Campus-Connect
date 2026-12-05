/**
 * Surface card container using Midnight Aurora slate or selective glass styling.
 */
export function Card({
  children,
  variant = 'slate',
  interactive = false,
  className = '',
  ...props
}) {
  const surfaceClass =
    variant === 'glass'
      ? 'glass-surface'
      : variant === 'secondary'
        ? 'bg-[#141C2B] border border-slate-400/15'
        : 'slate-card'

  const interactiveClass = interactive ? 'slate-card-interactive' : ''

  return (
    <div
      className={`rounded-2xl ${surfaceClass} ${interactiveClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
