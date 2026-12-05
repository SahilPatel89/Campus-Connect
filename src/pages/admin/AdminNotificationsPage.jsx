import { useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { PageHeader } from '../../components/common/PageHeader'

const INITIAL_ADMIN_ALERTS = [
  {
    id: 'adm-n1',
    title: '3 new campus feed posts flagged for moderation',
    category: 'Moderation',
    time: '12 mins ago',
    unread: true,
  },
  {
    id: 'adm-n2',
    title: 'Quant Workshop submitted for venue approval',
    category: 'Events',
    time: '45 mins ago',
    unread: true,
  },
  {
    id: 'adm-n3',
    title: 'ME310 Lab Manual uploaded awaiting faculty verification',
    category: 'Resources',
    time: '3 hours ago',
    unread: false,
  },
]

export function AdminNotificationsPage() {
  const [alerts, setAlerts] = useState(INITIAL_ADMIN_ALERTS)

  function markAllRead() {
    setAlerts((prev) => prev.map((a) => ({ ...a, unread: false })))
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Admin Alerts · Preview"
        title="Notifications"
        description="System flags, event approval requests, and repository verification notices."
        action={
          <Button variant="secondary" size="sm" onClick={markAllRead}>
            <CheckCheck className="h-3.5 w-3.5 text-[#55B8C9]" />
            Mark all read
          </Button>
        }
      />

      <div className="space-y-3">
        {alerts.map((alert) => (
          <Card key={alert.id} className="flex items-center justify-between gap-4 p-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-400/15 bg-[#141C2B] text-[#8B7CF6]">
                <Bell className="h-4 w-4" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      alert.unread ? 'bg-[#8B7CF6]' : 'bg-slate-600'
                    }`}
                  />
                  <span className="text-sm font-medium text-[#F1F3F8]">
                    {alert.title}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2 font-mono text-[11px] text-[#76839B]">
                  <Badge tone="neutral">{alert.category}</Badge>
                  <span>{alert.time}</span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
