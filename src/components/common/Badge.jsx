const TONES = {
  violet: 'bg-[#8B7CF6]/12 text-[#BEB5FA] border-[#8B7CF6]/28',
  cyan: 'bg-[#55B8C9]/12 text-[#80D2E0] border-[#55B8C9]/28',
  pink: 'bg-[#D28BB9]/12 text-[#E5B2D3] border-[#D28BB9]/28',
  neutral: 'bg-slate-400/10 text-[#A3AEC2] border-slate-400/20',
}

/**
 * Subtle pill badge for status labels and category tags.
 */
export function Badge({ children, tone = 'violet', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide ${TONES[tone] ?? TONES.neutral} ${className}`}
    >
      {children}
    </span>
  )
}
