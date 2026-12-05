import { Link } from 'react-router-dom'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { PageHeader } from '../../components/common/PageHeader'
import { WEEKLY_ENGAGEMENT_DATA } from '../../data/landingData'
import { INITIAL_MODERATION_QUEUE, SAMPLE_STUDENTS } from '../../data/workspaceData'

const ADMIN_KPIS = [
  { label: 'Active Students', value: '12,480', note: '+8.4% term', tone: 'violet', to: '/admin/students' },
  { label: 'Flagged Posts', value: '3', note: 'Needs review', tone: 'pink', to: '/admin/moderation' },
  { label: 'Scheduled Events', value: '24', note: '1 pending', tone: 'cyan', to: '/admin/events' },
  { label: 'Verified Resources', value: '312', note: '1 awaiting check', tone: 'neutral', to: '/admin/resources' },
]

export function AdminOverviewPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        badge="Admin Console · Sample Operations"
        title="Campus Operations Overview"
        description="Monitor student enrollment, moderation queues, event approvals, and campus engagement."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" to="/admin/moderation">
              Review Queue
            </Button>
            <Button variant="primary" size="sm" to="/admin/announcements">
              New Announcement
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ADMIN_KPIS.map((kpi) => (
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

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
                Platform Activity Trend
              </h2>
              <p className="text-xs text-[#A3AEC2]">
                Daily student event check-ins &amp; campus feed interactions
              </p>
            </div>
            <Link to="/admin/analytics" className="text-xs text-[#55B8C9] hover:underline">
              Full analytics
            </Link>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={WEEKLY_ENGAGEMENT_DATA}
                margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="adminViolet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B7CF6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8B7CF6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="adminCyan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#55B8C9" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#55B8C9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="rgba(148, 163, 184, 0.1)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis dataKey="day" stroke="#76839B" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#76839B" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#141C2B',
                    borderColor: 'rgba(148, 163, 184, 0.2)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#F1F3F8',
                  }}
                />
                <Area type="monotone" dataKey="events" name="Events" stroke="#8B7CF6" strokeWidth={2} fill="url(#adminViolet)" />
                <Area type="monotone" dataKey="discussions" name="Discussions" stroke="#55B8C9" strokeWidth={2} fill="url(#adminCyan)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
              Moderation Queue
            </h2>
            <Link to="/admin/moderation" className="text-xs text-[#55B8C9] hover:underline">
              Open queue
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {INITIAL_MODERATION_QUEUE.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-400/12 bg-[#141C2B] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#F1F3F8]">
                    {item.reason}
                  </span>
                  <Badge tone="pink">{item.reporter}</Badge>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-[#A3AEC2]">
                  {item.excerpt}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-slate-400/12 pt-3 text-xs text-[#76839B]">
            Tracking {SAMPLE_STUDENTS.length} sample student accounts in preview mode.
          </div>
        </Card>
      </div>
    </div>
  )
}
