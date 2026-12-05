import { useMemo, useState } from 'react'
import { AlertCircle, Check, Loader2, Pin, RefreshCw, Search } from 'lucide-react'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { PageHeader } from '../../components/common/PageHeader'
import { useAuth } from '../../context/useAuth'
import { ANNOUNCEMENT_CATEGORIES } from '../../lib/announcementsApi'
import { useAnnouncements } from '../../lib/useAnnouncements'

const FILTER_CATEGORIES = ['All', ...ANNOUNCEMENT_CATEGORIES]

export function AnnouncementsPage() {
  const { user } = useAuth()
  const {
    announcements,
    loading,
    errorMessage,
    refresh: loadAnnouncements,
  } = useAnnouncements({ userId: user?.id, includeUnpublished: false })
  const [readIds, setReadIds] = useState(() => new Set())
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [unreadOnly, setUnreadOnly] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return announcements.filter((item) => {
      const isUnread = !readIds.has(item.id)
      if (category !== 'All' && item.category !== category) return false
      if (unreadOnly && !isUnread) return false
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.department.toLowerCase().includes(q) &&
        !item.summary.toLowerCase().includes(q) &&
        !(item.content || '').toLowerCase().includes(q) &&
        !(item.authorName || '').toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [announcements, readIds, query, category, unreadOnly])

  const pinnedItems = filtered.filter((a) => a.is_pinned)
  const regularItems = filtered.filter((a) => !a.is_pinned)

  function toggleRead(id) {
    setReadIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  function renderAnnouncementCard(item) {
    const isUnread = !readIds.has(item.id)
    const hasExtendedContent =
      item.content && item.content.trim() !== item.summary.trim()

    return (
      <Card key={item.id} className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                isUnread ? 'bg-[#8B7CF6]' : 'bg-slate-600'
              }`}
              title={isUnread ? 'Unread' : 'Read'}
            />
            <span className="text-xs font-medium text-[#55B8C9]">
              {item.department}
            </span>
            <span className="font-mono text-[11px] text-[#76839B]">
              · {item.formattedDate}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {item.is_pinned && (
              <Badge tone="pink">
                <Pin className="h-3 w-3" />
                Pinned
              </Badge>
            )}
            <Badge tone="violet">{item.category}</Badge>
          </div>
        </div>

        <h2 className="mt-3 font-display text-lg font-semibold text-[#F1F3F8]">
          {item.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#A3AEC2]">
          {item.summary}
        </p>
        {hasExtendedContent && (
          <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-[#CBD5E1]">
            {item.content}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-400/12 pt-3">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#76839B]">
            <span>By {item.authorName}</span>
            <span>·</span>
            <span>Status: {isUnread ? 'Unread' : 'Read'}</span>
          </div>
          <button
            type="button"
            onClick={() => toggleRead(item.id)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-400/15 bg-[#141C2B] px-3 py-1.5 text-xs font-medium text-[#A3AEC2] transition-colors hover:border-[#8B7CF6]/35 hover:text-[#F1F3F8]"
          >
            <Check className="h-3.5 w-3.5 text-[#55B8C9]" />
            {isUnread ? 'Mark as read' : 'Mark unread'}
          </button>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Official Notices · Supabase"
        title="Announcements"
        description="Verified academic circulars, exam schedules, and campus operations updates."
        action={
          <Button
            variant="secondary"
            size="sm"
            onClick={loadAnnouncements}
            disabled={loading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        }
      />

      {/* Search & Filter Bar */}
      <Card variant="secondary" className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#76839B]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notices by keyword, author, or department..."
              className="w-full rounded-xl border border-slate-400/18 bg-[#101522] py-2 pr-4 pl-10 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {FILTER_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  category === cat
                    ? 'border-[#8B7CF6]/45 bg-[#8B7CF6]/18 text-[#F1F3F8]'
                    : 'border-slate-400/15 bg-[#101522] text-[#A3AEC2] hover:text-[#F1F3F8]'
                }`}
              >
                {cat}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setUnreadOnly((prev) => !prev)}
              className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                unreadOnly
                  ? 'border-[#55B8C9]/45 bg-[#55B8C9]/18 text-[#80D2E0]'
                  : 'border-slate-400/15 bg-[#101522] text-[#A3AEC2] hover:text-[#F1F3F8]'
              }`}
            >
              Unread Only
            </button>
          </div>
        </div>
      </Card>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#F87171]/35 bg-[#F87171]/10 px-4 py-3 text-xs text-[#FCA5A5]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {loading ? (
        <Card className="flex items-center justify-center gap-2.5 p-10 text-sm text-[#A3AEC2]">
          <Loader2 className="h-4 w-4 animate-spin text-[#55B8C9]" />
          <span>Loading published announcements...</span>
        </Card>
      ) : (
        <>
          {pinnedItems.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-mono text-xs font-medium tracking-wider text-[#D28BB9] uppercase">
                Pinned / Important Notices
              </h3>
              <div className="grid gap-4 lg:grid-cols-2">
                {pinnedItems.map(renderAnnouncementCard)}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <h3 className="font-mono text-xs font-medium tracking-wider text-[#76839B] uppercase">
              All Announcements
            </h3>
            {regularItems.length > 0 ? (
              <div className="space-y-4">
                {regularItems.map(renderAnnouncementCard)}
              </div>
            ) : pinnedItems.length > 0 ? (
              <Card className="p-6 text-center text-xs text-[#A3AEC2]">
                All matching announcements are pinned above.
              </Card>
            ) : (
              <Card className="p-8 text-center text-sm text-[#A3AEC2]">
                {announcements.length === 0
                  ? 'No announcements have been published yet.'
                  : 'No announcements match the selected filters.'}
              </Card>
            )}
          </div>
        </>
      )}
    </div>
  )
}
