import {
  CalendarClock,
  Users,
  BellRing,
  BarChart3,
  Compass,
  LifeBuoy,
} from 'lucide-react'
import { CAMPUS_MODULES } from '../../data/landingData'
import { Card } from '../common/Card'
import { Badge } from '../common/Badge'

const ICON_MAP = {
  events: CalendarClock,
  clubs: Users,
  alerts: BellRing,
  analytics: BarChart3,
  mentorship: Compass,
  desk: LifeBuoy,
}

const ACCENT_ICON_STYLES = {
  violet: 'bg-[#8B7CF6]/14 text-[#8B7CF6] border-[#8B7CF6]/25',
  cyan: 'bg-[#55B8C9]/14 text-[#55B8C9] border-[#55B8C9]/25',
  pink: 'bg-[#D28BB9]/14 text-[#D28BB9] border-[#D28BB9]/25',
}

export function FeaturesSection() {
  return (
    <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <Badge tone="violet" className="mb-4">
          Core Architecture
        </Badge>
        <h2 className="font-display text-3xl font-bold text-[#F1F3F8] sm:text-4xl">
          Designed for high-signal campus coordination.
        </h2>
        <p className="mt-3 text-base leading-relaxed text-[#A3AEC2]">
          Every module follows the same slate-and-midnight surface hierarchy so
          students and administrators never fight visual clutter.
        </p>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CAMPUS_MODULES.map((mod) => {
          const Icon = ICON_MAP[mod.id] ?? Compass
          return (
            <Card
              key={mod.id}
              interactive
              className="flex flex-col justify-between p-6"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                      ACCENT_ICON_STYLES[mod.accent] ?? ACCENT_ICON_STYLES.violet
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <Badge tone={mod.accent}>{mod.tag}</Badge>
                </div>

                <h3 className="mt-5 font-display text-lg font-semibold text-[#F1F3F8]">
                  {mod.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A3AEC2]">
                  {mod.description}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-400/12 pt-4 font-mono text-xs text-[#76839B]">
                {mod.meta}
              </div>
            </Card>
          )
        })}
      </div>
    </section>
  )
}
