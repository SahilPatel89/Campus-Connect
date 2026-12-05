import { ArrowRight, Sparkles, Radio, ShieldCheck, Calendar } from 'lucide-react'
import { Button } from '../common/Button'
import { Badge } from '../common/Badge'
import { Card } from '../common/Card'
import { HERO_METRICS } from '../../data/landingData'

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-slate-400/10">
      {/* Subtle hero radial gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px]"
        style={{
          background:
            'radial-gradient(60% 55% at 50% 0%, rgba(139, 124, 246, 0.14) 0%, rgba(85, 184, 201, 0.06) 45%, rgba(16, 21, 34, 0) 100%)',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-24 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left column: typography & primary actions */}
          <div className="lg:col-span-7">
            <Badge tone="cyan" className="mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              Midnight Aurora Release · Campus OS
            </Badge>

            <h1 className="font-display text-4xl leading-[1.08] font-bold tracking-tight text-[#F1F3F8] sm:text-5xl lg:text-6xl">
              Every club, notice, and{' '}
              <span className="aurora-text-gradient">campus pulse</span> in one
              calm workspace.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#A3AEC2] sm:text-lg">
              Campus Connect unifies student organizations, verified academic
              announcements, event RSVPs, and helpdesk requests inside a fast,
              high-clarity dark interface engineered for modern universities.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Button variant="primary" size="lg" to="/dashboard">
                Explore Workspace
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="secondary" size="lg" to="/register">
                Create Student Account
              </Button>
            </div>

            {/* Minimal metric strip */}
            <div className="mt-12 grid max-w-xl grid-cols-3 gap-4 border-t border-slate-400/12 pt-8">
              {HERO_METRICS.map((metric) => (
                <div key={metric.label} className="space-y-1">
                  <div className="font-display text-xl font-bold text-[#F1F3F8] sm:text-2xl">
                    {metric.value}
                  </div>
                  <div className="text-xs text-[#A3AEC2]">{metric.label}</div>
                  <div
                    className={`font-mono text-[11px] ${
                      metric.accent === 'cyan'
                        ? 'text-[#55B8C9]'
                        : metric.accent === 'pink'
                          ? 'text-[#D28BB9]'
                          : 'text-[#8B7CF6]'
                    }`}
                  >
                    {metric.delta}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right column: abstract futuristic architectural visual */}
          <div className="lg:col-span-5">
            <div className="relative">
              {/* Abstract geometric orbit SVG */}
              <svg
                aria-hidden="true"
                viewBox="0 0 420 420"
                className="pointer-events-none absolute -top-12 -right-10 h-[360px] w-[360px] opacity-40"
              >
                <defs>
                  <linearGradient id="auroraOrbit" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#8B7CF6" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#55B8C9" stopOpacity="0.1" />
                  </linearGradient>
                </defs>
                <circle
                  cx="210"
                  cy="210"
                  r="165"
                  fill="none"
                  stroke="url(#auroraOrbit)"
                  strokeWidth="1"
                  strokeDasharray="4 8"
                />
                <circle
                  cx="210"
                  cy="210"
                  r="112"
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.14)"
                  strokeWidth="1"
                />
              </svg>

              <Card variant="glass" className="relative p-5 sm:p-6">
                <div className="flex items-center justify-between border-b border-slate-400/12 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#55B8C9]" />
                    <span className="font-mono text-xs tracking-wider text-[#A3AEC2] uppercase">
                      Campus Telemetry · Live
                    </span>
                  </div>
                  <Badge tone="violet">Fall Term</Badge>
                </div>

                {/* Node summary rows */}
                <div className="mt-5 space-y-3">
                  <div className="flex items-center justify-between rounded-xl border border-slate-400/12 bg-[#1B2433]/90 p-3.5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#8B7CF6]/15 text-[#8B7CF6]">
                        <Calendar className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="text-sm font-medium text-[#F1F3F8]">
                          Evening Colloquium RSVP
                        </div>
                        <div className="text-xs text-[#A3AEC2]">
                          Turing Hall B2 · 112 confirmed
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-xs text-[#55B8C9]">80%</span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-slate-400/12 bg-[#1B2433]/90 p-3.5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#55B8C9]/15 text-[#55B8C9]">
                        <Radio className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="text-sm font-medium text-[#F1F3F8]">
                          Department Circular #42
                        </div>
                        <div className="text-xs text-[#A3AEC2]">
                          CS &amp; AI Lab · Schedule published
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-xs text-[#A3AEC2]">2m ago</span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-slate-400/12 bg-[#1B2433]/90 p-3.5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D28BB9]/15 text-[#D28BB9]">
                        <ShieldCheck className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="text-sm font-medium text-[#F1F3F8]">
                          Identity &amp; Club Access
                        </div>
                        <div className="text-xs text-[#A3AEC2]">
                          Supabase auth module staged
                        </div>
                      </div>
                    </div>
                    <Badge tone="neutral">Ready</Badge>
                  </div>
                </div>

                {/* Subtle segmented bar */}
                <div className="mt-5 border-t border-slate-400/12 pt-4">
                  <div className="mb-2 flex items-center justify-between text-xs text-[#A3AEC2]">
                    <span>Weekly Campus Participation</span>
                    <span className="font-mono text-[#F1F3F8]">87.2%</span>
                  </div>
                  <div className="flex h-2 overflow-hidden rounded-full bg-[#101522]">
                    <div className="w-[54%] bg-[#8B7CF6]" />
                    <div className="w-[24%] bg-[#55B8C9]" />
                    <div className="w-[9%] bg-[#D28BB9]" />
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
