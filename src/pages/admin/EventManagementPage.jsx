import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { PageHeader } from '../../components/common/PageHeader'
import { INITIAL_EVENTS } from '../../data/workspaceData'

export function EventManagementPage() {
  const [events, setEvents] = useState(INITIAL_EVENTS)

  function toggleApproval(id) {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === id
          ? {
              ...ev,
              status:
                ev.status === 'Approved' ? 'Pending Review' : 'Approved',
            }
          : ev,
      ),
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Event Operations · Sample Data"
        title="Event Management"
        description="Approve student club submissions, monitor capacities, and inspect venue schedules."
      />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-400/12 bg-[#141C2B] text-[#76839B]">
                <th className="px-5 py-3.5 font-medium">Event</th>
                <th className="px-5 py-3.5 font-medium">Date &amp; Venue</th>
                <th className="px-5 py-3.5 font-medium">Capacity</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-400/10">
              {events.map((ev) => (
                <tr key={ev.id} className="transition-colors hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-[#F1F3F8]">{ev.title}</div>
                    <div className="text-[11px] text-[#8B7CF6]">{ev.org}</div>
                  </td>
                  <td className="px-5 py-3.5 text-[#A3AEC2]">
                    <div>{ev.displayDate}</div>
                    <div className="font-mono text-[11px] text-[#76839B]">
                      {ev.venue}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-[#55B8C9]">
                    {ev.seatsTaken} / {ev.seatsTotal}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge
                      tone={ev.status === 'Approved' ? 'cyan' : 'pink'}
                    >
                      {ev.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => toggleApproval(ev.id)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#55B8C9]" />
                      {ev.status === 'Approved' ? 'Hold' : 'Approve'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
