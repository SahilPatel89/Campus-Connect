import { ArrowRight } from 'lucide-react'
import { WORKFLOW_PILLARS } from '../../data/landingData'
import { Card } from '../common/Card'
import { Button } from '../common/Button'

export function WorkflowSection() {
  return (
    <section id="workflow" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="grid gap-6 md:grid-cols-3">
        {WORKFLOW_PILLARS.map((pillar) => (
          <Card key={pillar.step} variant="secondary" className="p-6">
            <div className="font-mono text-xs font-medium text-[#55B8C9]">
              STEP {pillar.step}
            </div>
            <h3 className="mt-3 font-display text-lg font-semibold text-[#F1F3F8]">
              {pillar.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A3AEC2]">
              {pillar.description}
            </p>
          </Card>
        ))}
      </div>

      {/* Subtle gradient CTA banner */}
      <div
        className="mt-14 overflow-hidden rounded-2xl border border-slate-400/18 p-8 sm:p-10"
        style={{
          background:
            'linear-gradient(135deg, rgba(139, 124, 246, 0.14) 0%, rgba(27, 36, 51, 0.92) 48%, rgba(85, 184, 201, 0.12) 100%)',
        }}
      >
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold text-[#F1F3F8] sm:text-3xl">
              Ready to wire in Supabase &amp; full campus portals?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A3AEC2] sm:text-base">
              The project architecture, Midnight Aurora design tokens, and
              route shells are ready for authentication, student dashboards, and
              admin management.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" size="lg" to="/register">
              Register Campus ID
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="secondary" size="lg" to="/login">
              Sign in
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
