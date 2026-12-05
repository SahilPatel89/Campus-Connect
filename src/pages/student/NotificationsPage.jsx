import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { PageHeader } from '../../components/common/PageHeader'
import { INITIAL_NOTIFICATIONS } from '../../data/workspaceData'

export function NotificationsPage() {
  const [items, setItems] = useState(INITIAL_NOTIFICATIONS)
  const [filter, setFilter] = useState('all')

  const visible =
    filter === 'unread' ? items.filter((n) => n.unread) : items

  function markAllRead() {
    setItems((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  function toggleOne(id) {
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: !n.unread } : n)),
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Personal Alerts · Preview"
        title="Notifications"
        description="Stay informed about announcement pins, upcoming RSVPs, and thread replies."
        action={
          <Button variant="secondary" size="sm" onClick={markAllRead}>
            <CheckCheck className="h-3.5 w-3.5 text-[#55B8C9]" />
            Mark all read
          </Button>
        }
      />

      <div className="inline-flex rounded-xl border border-slate-400/15 bg-[#141C2B] p-1">
        {[
          { id: 'all', label: 'All Alerts' },
          { id: 'unread', label: 'Unread' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
              filter === tab.id
                ? 'bg-[#8B7CF6] text-[#101522]'
                : 'text-[#A3AEC2] hover:text-[#F1F3F8]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {visible.length > 0 ? (
          visible.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-400/15 bg-[#141C2B] text-[#8B7CF6]">
                  <Bell className="h-4 w-4" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        item.unread ? 'bg-[#8B7CF6]' : 'bg-slate-600'
                      }`}
                    />
                    <Link
                      to={item.target}
                      className="text-sm font-medium text-[#F1F3F8] hover:text-[#55B8C9]"
                    >
                      {item.title}
                    </Link>
                  </div>
                  <div className="mt-1 flex items-center gap-2 font-mono text-[11px] text-[#76839B]">
                    <Badge tone="neutral">{item.category}</Badge>
                    <span>{item.time}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleOne(item.id)}
                className="cursor-pointer self-start rounded-lg border border-slate-400/15 bg-[#141C2B] px-3 py-1.5 text-xs text-[#A3AEC2] hover:text-[#F1F3F8] sm:self-center"
              >
                {item.unread ? 'Mark read' : 'Mark unread'}
              </button>
            </Card>
          ))
        ) : (
          <Card className="p-8 text-center text-sm text-[#A3AEC2]">
            All notifications have been read.
          </Card>
        )}
      </div>
    </div>
  )
}
