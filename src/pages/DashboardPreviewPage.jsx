import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Calendar,
  Users,
  Bell,
  ArrowLeft,
  Compass,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { Card } from '../components/common/Card'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { WEEKLY_ENGAGEMENT_DATA, UPCOMING_CAMPUS_EVENTS } from '../data/landingData'

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'clubs', label: 'Clubs', icon: Users },
  { id: 'notices', label: 'Notices', icon: Bell },
]

const KPI_CARDS = [
  { label: 'Upcoming RSVPs', value: '6', note: '2 this week', tone: 'violet' },
  { label: 'Joined Clubs', value: '4', note: 'ACM · Design · AI', tone: 'cyan' },
  { label: 'Unread Notices', value: '3', note: 'CS Department', tone: 'pink' },
]

export function DashboardPreviewPage() {
  const [activeNav, setActiveNav] = useState('overview')

  return (
    <div className="flex min-h-screen bg-[#101522] text-[#F1F3F8]">
      {/* Distinct midnight-navy sidebar without excessive glow */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-slate-400/12 bg-[#141C2B] p-5 md:flex">
        <div>
          <Link to="/" className="flex items-center gap-2.5 px-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#8B7CF6]/35 bg-[#1B2433] text-[#8B7CF6]">
              <Compass className="h-4 w-4" />
            </span>
            <span className="font-display text-sm font-bold text-[#F1F3F8]">
              Campus Connect
            </span>
          </Link>

          <nav className="mt-8 space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon
              const selected = activeNav === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    selected
                      ? 'bg-[#8B7CF6]/16 text-[#F1F3F8] border border-[#8B7CF6]/30'
                      : 'text-[#A3AEC2] hover:bg-white/[0.04] hover:text-[#F1F3F8] border border-transparent'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      selected ? 'text-[#8B7CF6]' : 'text-[#76839B]'
                    }`}
                  />
                  {item.label}
                </button>
              )
            })}
          </nav>
        </div>

        <div className="rounded-xl border border-slate-400/12 bg-[#1B2433] p-3.5">
          <div className="font-mono text-[11px] text-[#55B8C9]">PREVIEW MODE</div>
          <p className="mt-1 text-xs leading-relaxed text-[#A3AEC2]">
            Full student &amp; admin data will sync once Supabase is connected.
          </p>
        </div>
      </aside>

      {/* Main workspace area */}
      <div className="flex-1 px-4 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-400/12 pb-5">
            <div>
              <Badge tone="violet" className="mb-2">
                Workspace Preview
              </Badge>
              <h1 className="font-display text-2xl font-bold text-[#F1F3F8]">
                Student Activity Overview
              </h1>
            </div>
            <Button variant="secondary" size="sm" to="/">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Landing
            </Button>
          </div>

          {/* Minimal KPI cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            {KPI_CARDS.map((kpi) => (
              <Card key={kpi.label} className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#A3AEC2]">
                    {kpi.label}
                  </span>
                  <Badge tone={kpi.tone}>{kpi.note}</Badge>
                </div>
                <div className="mt-3 font-display text-3xl font-bold text-[#F1F3F8]">
                  {kpi.value}
                </div>
              </Card>
            ))}
          </div>

          {/* Muted chart + clean table */}
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="p-6 lg:col-span-7">
              <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
                Weekly Engagement Distribution
              </h2>
              <p className="mt-1 text-xs text-[#A3AEC2]">
                Events attended vs club thread activity
              </p>
              <div className="mt-5 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={WEEKLY_ENGAGEMENT_DATA}
                    margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                  >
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
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#141C2B',
                        borderColor: 'rgba(148, 163, 184, 0.2)',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#F1F3F8',
                      }}
                    />
                    <Bar dataKey="events" name="Events" fill="#8B7CF6" radius={[6, 6, 0, 0]} />
                    <Bar
                      dataKey="discussions"
                      name="Discussions"
                      fill="#55B8C9"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-6 lg:col-span-5">
              <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
                Scheduled Sessions
              </h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-400/12 text-[#76839B]">
                      <th className="pb-2.5 font-medium">Session</th>
                      <th className="pb-2.5 font-medium">Time</th>
                      <th className="pb-2.5 text-right font-medium">Seats</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-400/10">
                    {UPCOMING_CAMPUS_EVENTS.map((ev) => (
                      <tr
                        key={ev.id}
                        className="transition-colors hover:bg-white/[0.02]"
                      >
                        <td className="py-3 pr-2">
                          <div className="font-medium text-[#F1F3F8]">
                            {ev.title}
                          </div>
                          <div className="text-[11px] text-[#A3AEC2]">
                            {ev.venue}
                          </div>
                        </td>
                        <td className="py-3 font-mono text-[11px] text-[#A3AEC2]">
                          {ev.time}
                        </td>
                        <td className="py-3 text-right font-mono text-[11px] text-[#55B8C9]">
                          {ev.capacity}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
