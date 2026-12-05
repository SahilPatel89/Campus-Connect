import { Link } from 'react-router-dom'
import { ArrowUpRight, Megaphone, MessageSquareText } from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { PageHeader } from '../../components/common/PageHeader'
import { useAuth } from '../../context/useAuth'
import { getUserDisplayInfo } from '../../lib/userDisplay'
import { WEEKLY_ENGAGEMENT_DATA } from '../../data/landingData'
import {
  INITIAL_ANNOUNCEMENTS,
  INITIAL_EVENTS,
  INITIAL_FEED_POSTS,
} from '../../data/workspaceData'

const KPI_CARDS = [
  {
    label: 'Upcoming RSVPs',
    value: '6',
    note: '2 this week',
    tone: 'violet',
    to: '/dashboard/events',
  },
  {
    label: 'Joined Clubs',
    value: '4',
    note: 'ACM · Design · AI',
    tone: 'cyan',
    to: '/dashboard/communities',
  },
  {
    label: 'Unread Notices',
    value: '2',
    note: 'Pinned alerts',
    tone: 'pink',
    to: '/dashboard/announcements',
  },
  {
    label: 'Study Resources',
    value: '18',
    note: 'Saved materials',
    tone: 'neutral',
    to: '/dashboard/resources',
  },
]

export function StudentDashboardPage() {
  const { user, profile } = useAuth()
  const { firstName } = getUserDisplayInfo({
    user,
    profile,
    fallbackName: 'Student',
  })

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Student Workspace · Sample Data"
        title={`Welcome back, ${firstName}`}
        description="Track your upcoming sessions, pinned department notices, and campus activity."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" to="/dashboard/feed">
              Open Campus Feed
            </Button>
            <Button variant="primary" size="sm" to="/dashboard/events">
              Browse Events
            </Button>
          </div>
        }
      />

      {/* Minimal KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {KPI_CARDS.map((kpi) => (
          <Link key={kpi.label} to={kpi.to} className="block">
            <Card interactive className="h-full p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#A3AEC2]">
                  {kpi.label}
                </span>
                <Badge tone={kpi.tone}>{kpi.note}</Badge>
              </div>
              <div className="mt-3 font-display text-3xl font-bold text-[#F1F3F8]">
                {kpi.value}
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {/* Chart + Scheduled Sessions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
                Weekly Engagement Distribution
              </h2>
              <p className="mt-0.5 text-xs text-[#A3AEC2]">
                Campus events attended vs club discussions
              </p>
            </div>
            <Badge tone="cyan">7 Days</Badge>
          </div>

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

        <Card className="flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
                Scheduled Sessions
              </h2>
              <Link
                to="/dashboard/events"
                className="inline-flex items-center gap-1 text-xs text-[#55B8C9] hover:underline"
              >
                All events <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-400/12 text-[#76839B]">
                    <th className="pb-2.5 font-medium">Session</th>
                    <th className="pb-2.5 font-medium">Date</th>
                    <th className="pb-2.5 text-right font-medium">Seats</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-400/10">
                  {INITIAL_EVENTS.slice(0, 3).map((ev) => (
                    <tr
                      key={ev.id}
                      className="transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="py-3 pr-2">
                        <div className="font-medium text-[#F1F3F8]">{ev.title}</div>
                        <div className="text-[11px] text-[#A3AEC2]">{ev.venue}</div>
                      </td>
                      <td className="py-3 font-mono text-[11px] text-[#A3AEC2]">
                        {ev.displayDate}
                      </td>
                      <td className="py-3 text-right font-mono text-[11px] text-[#55B8C9]">
                        {ev.seatsTaken} / {ev.seatsTotal}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 border-t border-slate-400/12 pt-3 text-xs text-[#76839B]">
            Syncs automatically with{' '}
            <Link to="/dashboard/calendar" className="text-[#8B7CF6] hover:underline">
              My Calendar
            </Link>
          </div>
        </Card>
      </div>

      {/* Bottom quick feed & pinned notices */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-[#8B7CF6]" />
              <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
                Pinned Announcements
              </h2>
            </div>
            <Link
              to="/dashboard/announcements"
              className="text-xs text-[#55B8C9] hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {INITIAL_ANNOUNCEMENTS.filter((a) => a.pinned).map((ann) => (
              <Link
                key={ann.id}
                to="/dashboard/announcements"
                className="block rounded-xl border border-slate-400/12 bg-[#141C2B] p-3.5 transition-colors hover:border-[#8B7CF6]/30"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#F1F3F8]">
                    {ann.title}
                  </span>
                  <Badge tone="violet">{ann.category}</Badge>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs text-[#A3AEC2]">
                  {ann.summary}
                </p>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquareText className="h-4 w-4 text-[#55B8C9]" />
              <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
                Recent Campus Feed
              </h2>
            </div>
            <Link
              to="/dashboard/feed"
              className="text-xs text-[#55B8C9] hover:underline"
            >
              Open feed
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {INITIAL_FEED_POSTS.slice(0, 2).map((post) => (
              <Link
                key={post.id}
                to="/dashboard/feed"
                className="block rounded-xl border border-slate-400/12 bg-[#141C2B] p-3.5 transition-colors hover:border-[#55B8C9]/30"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#F1F3F8]">
                    {post.title}
                  </span>
                  <Badge tone="cyan">{post.category}</Badge>
                </div>
                <div className="mt-1.5 flex items-center gap-2 font-mono text-[11px] text-[#76839B]">
                  <span>{post.author.name}</span>
                  <span>·</span>
                  <span>{post.timestamp}</span>
                  <span>·</span>
                  <span>{post.likes} likes</span>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
