import { useState } from 'react'
import { Check, Trash2 } from 'lucide-react'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { PageHeader } from '../../components/common/PageHeader'
import { INITIAL_MODERATION_QUEUE } from '../../data/workspaceData'

export function FeedModerationPage() {
  const [queue, setQueue] = useState(INITIAL_MODERATION_QUEUE)

  function resolveItem(id, resolution) {
    setQueue((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: resolution } : item,
      ),
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Moderation Queue · Local Preview"
        title="Feed Moderation"
        description="Review flagged campus feed posts and approve or remove policy violations."
      />

      <div className="space-y-4">
        {queue.map((item) => (
          <Card key={item.id} className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Badge
                  tone={
                    item.status === 'Flagged'
                      ? 'pink'
                      : item.status === 'Approved'
                        ? 'cyan'
                        : 'neutral'
                  }
                >
                  {item.status}
                </Badge>
                <span className="text-xs font-medium text-[#F1F3F8]">
                  {item.author}
                </span>
                <span className="font-mono text-[11px] text-[#76839B]">
                  · {item.category} · {item.time}
                </span>
              </div>
              <Badge tone="violet">{item.reporter}</Badge>
            </div>

            <div className="mt-3 text-sm font-medium text-[#D28BB9]">
              Flag reason: {item.reason}
            </div>
            <p className="mt-1.5 text-sm text-[#A3AEC2]">{item.excerpt}</p>

            <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-slate-400/12 pt-4">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => resolveItem(item.id, 'Approved')}
              >
                <Check className="h-3.5 w-3.5 text-[#55B8C9]" />
                Keep Post
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => resolveItem(item.id, 'Removed')}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove Post
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
