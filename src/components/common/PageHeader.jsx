import { Badge } from './Badge'

export function PageHeader({ title, description, badge, badgeTone = 'violet', action }) {
  return (
    <div className="flex flex-col gap-4 border-b border-slate-400/12 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {badge && (
          <Badge tone={badgeTone} className="mb-2">
            {badge}
          </Badge>
        )}
        <h1 className="font-display text-2xl font-bold text-[#F1F3F8] sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-[#A3AEC2]">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
