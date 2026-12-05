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
import { PageHeader } from '../../components/common/PageHeader'
import { WEEKLY_ENGAGEMENT_DATA } from '../../data/landingData'

const DEPARTMENT_METRICS = [
  { dept: 'Computer Science', active: '4,120', share: '89%' },
  { dept: 'Electronics & Comm.', active: '2,840', share: '82%' },
  { dept: 'Mechanical Eng.', active: '2,190', share: '76%' },
  { dept: 'Design & Architecture', active: '1,410', share: '91%' },
]

export function AdminAnalyticsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        badge="Telemetry · Sample Metrics"
        title="Campus Analytics"
        description="Engagement patterns, event participation, and department adoption across campus."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
              Weekly Event vs Discussion Volume
            </h2>
            <Badge tone="cyan">Recharts</Badge>
          </div>
          <div className="h-72 w-full">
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
                <Bar dataKey="events" name="Events" fill="#8B7CF6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="discussions" name="Discussions" fill="#55B8C9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 lg:col-span-5">
          <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
            Department Participation
          </h2>
          <p className="mt-1 text-xs text-[#A3AEC2]">
            Monthly active student ratio by academic unit
          </p>

          <div className="mt-5 space-y-4">
            {DEPARTMENT_METRICS.map((item) => (
              <div key={item.dept} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#F1F3F8]">{item.dept}</span>
                  <span className="font-mono text-[#55B8C9]">
                    {item.active} · {item.share}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[#101522]">
                  <div
                    className="h-full bg-[#8B7CF6]"
                    style={{ width: item.share }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
