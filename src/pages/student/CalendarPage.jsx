import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Clock, MapPin } from 'lucide-react'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { PageHeader } from '../../components/common/PageHeader'
import { INITIAL_EVENTS } from '../../data/workspaceData'

const EXTRA_DEADLINES = [
  {
    id: 'dl-1',
    title: 'Elective Clash Verification Deadline',
    date: '2026-12-10',
    displayDate: 'Dec 10, 2026',
    time: '17:00',
    venue: 'Academic Portal',
    type: 'Deadline',
  },
  {
    id: 'dl-2',
    title: 'Winter Research Grant Submission',
    date: '2026-12-18',
    displayDate: 'Dec 18, 2026',
    time: '23:59',
    venue: 'Research Cell',
    type: 'Academic',
  },
]

export function CalendarPage() {
  const [selectedDay, setSelectedDay] = useState('2026-12-05')

  const allItems = [
    ...INITIAL_EVENTS.map((ev) => ({ ...ev, type: ev.category })),
    ...EXTRA_DEADLINES,
  ]

  const days = Array.from({ length: 31 }, (_, i) => {
    const day = i + 1
    const dateKey = `2026-12-${String(day).padStart(2, '0')}`
    const items = allItems.filter((item) => item.date === dateKey)
    return { day, dateKey, items }
  })

  const selectedDayItems = allItems.filter((item) => item.date === selectedDay)

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Academic & Events · Sample"
        title="My Calendar"
        description="Select a day in December 2026 to view registered sessions and academic deadlines."
        action={
          <Button variant="secondary" size="sm" to="/dashboard/events">
            Browse All Events
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-5 sm:p-6 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#F1F3F8]">
              December 2026
            </h2>
            <Badge tone="cyan">Interactive Day Select</Badge>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center font-mono text-[11px] text-[#76839B]">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1.5">
            <div className="h-16 rounded-xl bg-[#101522]/40" />
            <div className="h-16 rounded-xl bg-[#101522]/40" />
            {days.map(({ day, dateKey, items }) => {
              const isSelected = selectedDay === dateKey
              return (
                <button
                  key={dateKey}
                  type="button"
                  onClick={() => setSelectedDay(dateKey)}
                  className={`flex h-16 cursor-pointer flex-col justify-between rounded-xl border p-2 text-left transition-colors ${
                    isSelected
                      ? 'border-[#8B7CF6] bg-[#8B7CF6]/18'
                      : 'border-slate-400/12 bg-[#141C2B] hover:border-slate-300/25'
                  }`}
                >
                  <span className="font-mono text-xs text-[#F1F3F8]">{day}</span>
                  {items.length > 0 && (
                    <div className="flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#55B8C9]" />
                      <span className="truncate font-mono text-[10px] text-[#A3AEC2]">
                        {items.length} item{items.length > 1 ? 's' : ''}
                      </span>
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </Card>

        <Card className="p-5 sm:p-6 lg:col-span-4">
          <div className="flex items-center gap-2 border-b border-slate-400/12 pb-3">
            <CalendarDays className="h-4 w-4 text-[#8B7CF6]" />
            <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
              Agenda · {selectedDay}
            </h2>
          </div>

          <div className="mt-4 space-y-3">
            {selectedDayItems.length > 0 ? (
              selectedDayItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-400/12 bg-[#141C2B] p-3.5"
                >
                  <Badge tone="violet" className="mb-2">
                    {item.type}
                  </Badge>
                  <div className="text-sm font-medium text-[#F1F3F8]">
                    {item.title}
                  </div>
                  <div className="mt-2 space-y-1 font-mono text-[11px] text-[#A3AEC2]">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3 w-3 text-[#55B8C9]" />
                      {item.time}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3 w-3 text-[#8B7CF6]" />
                      {item.venue}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-slate-400/18 p-6 text-center text-xs text-[#A3AEC2]">
                No campus events or deadlines scheduled on {selectedDay}.{' '}
                <Link to="/dashboard/events" className="text-[#55B8C9] underline">
                  Explore events
                </Link>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
