import { useMemo, useState } from 'react'
import { Calendar as CalendarIcon, CheckCircle2, LayoutGrid, MapPin, Users, X } from 'lucide-react'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { PageHeader } from '../../components/common/PageHeader'
import { INITIAL_EVENTS } from '../../data/workspaceData'

const EVENT_CATEGORIES = ['All', 'Tech', 'Design', 'Engineering', 'Workshop']

export function EventsPage() {
  const [events, setEvents] = useState(INITIAL_EVENTS)
  const [viewMode, setViewMode] = useState('cards')
  const [category, setCategory] = useState('All')
  const [selectedEvent, setSelectedEvent] = useState(null)

  const filteredEvents = useMemo(() => {
    return category === 'All'
      ? events
      : events.filter((e) => e.category === category)
  }, [events, category])

  function toggleRegistration(eventId) {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              registered: !ev.registered,
              seatsTaken: ev.registered ? ev.seatsTaken - 1 : ev.seatsTaken + 1,
            }
          : ev,
      ),
    )
    if (selectedEvent?.id === eventId) {
      setSelectedEvent((prev) =>
        prev
          ? {
              ...prev,
              registered: !prev.registered,
              seatsTaken: prev.registered ? prev.seatsTaken - 1 : prev.seatsTaken + 1,
            }
          : null,
      )
    }
  }

  // December 2026 calendar grid helper (Dec 1, 2026 is Tuesday -> offset 2)
  const calendarDays = Array.from({ length: 31 }, (_, i) => {
    const day = i + 1
    const dateKey = `2026-12-${String(day).padStart(2, '0')}`
    const dayEvents = filteredEvents.filter((ev) => ev.date === dateKey)
    return { day, dateKey, dayEvents }
  })

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Campus Events · Sample Schedule"
        title="Events & Sessions"
        description="Discover workshops, tech talks, and lab demos across campus."
        action={
          <div className="inline-flex rounded-xl border border-slate-400/15 bg-[#141C2B] p-1">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'cards'
                  ? 'bg-[#8B7CF6] text-[#101522]'
                  : 'text-[#A3AEC2] hover:text-[#F1F3F8]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Cards
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'calendar'
                  ? 'bg-[#8B7CF6] text-[#101522]'
                  : 'text-[#A3AEC2] hover:text-[#F1F3F8]'
              }`}
            >
              <CalendarIcon className="h-3.5 w-3.5" />
              Calendar View
            </button>
          </div>
        }
      />

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {EVENT_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              category === cat
                ? 'border-[#8B7CF6]/45 bg-[#8B7CF6]/18 text-[#F1F3F8]'
                : 'border-slate-400/15 bg-[#141C2B] text-[#A3AEC2] hover:text-[#F1F3F8]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {viewMode === 'cards' ? (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredEvents.map((ev) => {
            const fillPct = Math.round((ev.seatsTaken / ev.seatsTotal) * 100)
            return (
              <Card key={ev.id} interactive className="flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <Badge tone="cyan">{ev.category}</Badge>
                    <span className="font-mono text-xs text-[#A3AEC2]">
                      {ev.displayDate}
                    </span>
                  </div>

                  <h2 className="mt-4 font-display text-lg font-semibold text-[#F1F3F8]">
                    {ev.title}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#8B7CF6]">
                    {ev.org}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A3AEC2]">
                    {ev.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-4 font-mono text-xs text-[#76839B]">
                    <span>{ev.time}</span>
                    <span className="inline-flex items-center gap-1 text-[#A3AEC2]">
                      <MapPin className="h-3.5 w-3.5 text-[#55B8C9]" />
                      {ev.venue}
                    </span>
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-400/12 pt-4">
                  <div className="mb-2 flex items-center justify-between text-xs text-[#A3AEC2]">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-[#76839B]" />
                      {ev.seatsTaken} / {ev.seatsTotal} seats
                    </span>
                    <span className="font-mono text-[#55B8C9]">{fillPct}%</span>
                  </div>
                  <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-[#101522]">
                    <div
                      className="h-full bg-[#8B7CF6] transition-all"
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Button
                      variant={ev.registered ? 'cyan' : 'primary'}
                      size="sm"
                      onClick={() => toggleRegistration(ev.id)}
                      className="flex-1"
                    >
                      {ev.registered ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Registered
                        </>
                      ) : (
                        'Register Seat'
                      )}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setSelectedEvent(ev)}
                    >
                      Details
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#F1F3F8]">
              December 2026
            </h2>
            <span className="text-xs text-[#A3AEC2]">
              Click any highlighted event to view details &amp; RSVP
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center font-mono text-[11px] text-[#76839B]">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-2">
            {/* Dec 1, 2026 starts on Tuesday -> 2 blank slots */}
            <div className="h-20 rounded-xl bg-[#101522]/40" />
            <div className="h-20 rounded-xl bg-[#101522]/40" />

            {calendarDays.map(({ day, dayEvents }) => (
              <div
                key={day}
                className="flex min-h-20 flex-col rounded-xl border border-slate-400/12 bg-[#141C2B] p-2"
              >
                <span className="font-mono text-xs text-[#A3AEC2]">{day}</span>
                <div className="mt-1 space-y-1">
                  {dayEvents.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => setSelectedEvent(ev)}
                      className="block w-full cursor-pointer truncate rounded-md bg-[#8B7CF6]/20 px-1.5 py-0.5 text-left text-[10px] font-medium text-[#BEB5FA] hover:bg-[#8B7CF6]/35"
                    >
                      {ev.title}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Event Details Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#070B14]/75 p-4 backdrop-blur-sm">
          <Card variant="glass" className="w-full max-w-lg p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Badge tone="cyan" className="mb-2">
                  {selectedEvent.category}
                </Badge>
                <h2 className="font-display text-xl font-bold text-[#F1F3F8]">
                  {selectedEvent.title}
                </h2>
                <p className="text-xs text-[#8B7CF6]">{selectedEvent.org}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="cursor-pointer rounded-lg p-1.5 text-[#A3AEC2] hover:bg-white/[0.05] hover:text-[#F1F3F8]"
                aria-label="Close event details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#A3AEC2]">
              {selectedEvent.description}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-slate-400/12 bg-[#141C2B] p-4 text-xs">
              <div>
                <div className="text-[#76839B]">Date &amp; Time</div>
                <div className="mt-0.5 font-medium text-[#F1F3F8]">
                  {selectedEvent.displayDate} · {selectedEvent.time}
                </div>
              </div>
              <div>
                <div className="text-[#76839B]">Location</div>
                <div className="mt-0.5 font-medium text-[#F1F3F8]">
                  {selectedEvent.venue}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedEvent(null)}
              >
                Close
              </Button>
              <Button
                variant={selectedEvent.registered ? 'cyan' : 'primary'}
                size="sm"
                onClick={() => toggleRegistration(selectedEvent.id)}
              >
                {selectedEvent.registered ? 'Cancel RSVP' : 'Confirm Registration'}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
