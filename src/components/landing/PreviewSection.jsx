import { useState } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { ArrowUpRight, MapPin } from 'lucide-react'
import {
  WEEKLY_ENGAGEMENT_DATA,
  UPCOMING_CAMPUS_EVENTS,
} from '../../data/landingData'
import { Card } from '../common/Card'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'

function CustomChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="glass-surface rounded-xl px-3.5 py-2.5 text-xs">
      <div className="mb-1.5 font-mono text-[11px] text-[#A3AEC2]">{label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-[#F1F3F8]">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-mono font-medium text-[#F1F3F8]">
            {entry.value}
          </span>
        </div>
      ))}
    </div>
  )
}

export function PreviewSection() {
  const [activeMetric, setActiveMetric] = useState('both')

  return (
    <section
      id="preview"
      className="border-y border-slate-400/10 bg-[#141C2B]/65 py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge tone="cyan" className="mb-3">
              Interactive Telemetry
            </Badge>
            <h2 className="font-display text-3xl font-bold text-[#F1F3F8]">
              Calm, readable analytics with zero visual glare.
            </h2>
          </div>

          <div className="inline-flex w-fit shrink-0 rounded-xl border border-slate-400/15 bg-[#101522] p-1">
            {[
              { id: 'both', label: 'Combined' },
              { id: 'events', label: 'Event Check-ins' },
              { id: 'discussions', label: 'Discussions' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveMetric(tab.id)}
                className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeMetric === tab.id
                    ? 'bg-[#8B7CF6] text-[#101522]'
                    : 'text-[#A3AEC2] hover:text-[#F1F3F8]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Recharts Area Chart Card */}
          <Card className="p-6 lg:col-span-7">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-semibold text-[#F1F3F8]">
                  Weekly Campus Pulse
                </h3>
                <p className="text-xs text-[#A3AEC2]">
                  Active event check-ins and student club threads
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-[#A3AEC2]">
                {(activeMetric === 'both' || activeMetric === 'events') && (
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#8B7CF6]" />
                    Check-ins
                  </span>
                )}
                {(activeMetric === 'both' || activeMetric === 'discussions') && (
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#55B8C9]" />
                    Discussions
                  </span>
                )}
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={WEEKLY_ENGAGEMENT_DATA}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="violetFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B7CF6" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#8B7CF6" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="cyanFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#55B8C9" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#55B8C9" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="rgba(148, 163, 184, 0.1)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="day"
                    stroke="#76839B"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#76839B"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip content={<CustomChartTooltip />} />
                  {(activeMetric === 'both' || activeMetric === 'events') && (
                    <Area
                      type="monotone"
                      dataKey="events"
                      name="Event Check-ins"
                      stroke="#8B7CF6"
                      strokeWidth={2}
                      fill="url(#violetFill)"
                    />
                  )}
                  {(activeMetric === 'both' || activeMetric === 'discussions') && (
                    <Area
                      type="monotone"
                      dataKey="discussions"
                      name="Discussions"
                      stroke="#55B8C9"
                      strokeWidth={2}
                      fill="url(#cyanFill)"
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Upcoming Events Slate List */}
          <Card className="flex flex-col justify-between p-6 lg:col-span-5">
            <div>
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#F1F3F8]">
                    Upcoming Sessions
                  </h3>
                  <p className="text-xs text-[#A3AEC2]">
                    Curated from verified student clubs
                  </p>
                </div>
                <Badge tone="neutral">3 Featured</Badge>
              </div>

              <div className="space-y-3">
                {UPCOMING_CAMPUS_EVENTS.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-xl border border-slate-400/12 bg-[#141C2B] p-4 transition-colors hover:border-[#8B7CF6]/30"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-medium text-[#F1F3F8]">
                          {ev.title}
                        </div>
                        <div className="mt-0.5 text-xs text-[#A3AEC2]">
                          {ev.org}
                        </div>
                      </div>
                      <Badge tone={ev.accent}>{ev.capacity}</Badge>
                    </div>
                    <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-[#76839B]">
                      <span>{ev.time}</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#55B8C9]" />
                        {ev.venue}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-400/12 pt-4">
              <span className="text-xs text-[#A3AEC2]">
                Preview student &amp; admin layouts
              </span>
              <Button variant="cyan" size="sm" to="/dashboard">
                Open Preview
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </section>
  )
}
