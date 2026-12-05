import { Link } from 'react-router-dom'
import { Globe, Lock, MessageSquare, Users } from 'lucide-react'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { Card } from '../common/Card'

/**
 * Reusable Campus Group discovery card with cover banner, membership badge,
 * recent activity preview, and join/leave controls.
 */
export function GroupCard({
  group,
  currentUserId,
  actionPending = false,
  onJoin,
  onLeave,
}) {
  const currentMember = group.members.find((m) => m.userId === currentUserId)
  const isMember = Boolean(currentMember)
  const isPrivate = group.visibility === 'private'

  return (
    <Card interactive className="flex flex-col justify-between overflow-hidden">
      <div>
        {/* Group cover image or Midnight Aurora gradient banner */}
        <div
          className="relative h-24 w-full border-b border-slate-400/12 bg-cover bg-center p-4"
          style={
            group.imageUrl
              ? {
                  backgroundImage: `linear-gradient(to top, rgba(16, 21, 34, 0.85), rgba(16, 21, 34, 0.25)), url(${group.imageUrl})`,
                }
              : { background: group.coverGradient }
          }
        >
          <div className="flex items-start justify-between gap-2">
            <Badge tone="cyan">{group.category}</Badge>
            <div className="flex items-center gap-1.5">
              {isMember && group.unreadCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#8B7CF6] px-2 py-0.5 font-mono text-[10px] font-bold text-[#101522]">
                  {group.unreadCount} unread
                </span>
              )}
              <Badge tone={isPrivate ? 'pink' : 'neutral'}>
                {isPrivate ? (
                  <Lock className="h-3 w-3" />
                ) : (
                  <Globe className="h-3 w-3" />
                )}
                {isPrivate ? 'Private' : 'Public'}
              </Badge>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-5">
          <div className="flex items-start justify-between gap-2">
            <Link
              to={`/dashboard/groups/${group.id}`}
              className="font-display text-base font-semibold text-[#F1F3F8] transition-colors hover:text-[#8B7CF6]"
            >
              {group.name}
            </Link>
            {currentMember && (
              <Badge tone={currentMember.role === 'admin' ? 'violet' : 'neutral'}>
                {currentMember.role === 'admin' ? 'Admin' : 'Joined'}
              </Badge>
            )}
          </div>

          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#A3AEC2]">
            {group.description || 'No description provided yet.'}
          </p>

          {/* Recent Activity Snippet */}
          <div className="mt-4 rounded-xl border border-slate-400/12 bg-[#141C2B] p-3">
            <div className="flex items-center justify-between font-mono text-[10px] text-[#76839B]">
              <span className="inline-flex items-center gap-1 text-[#55B8C9]">
                <MessageSquare className="h-3 w-3" />
                Recent activity
              </span>
              <span>{group.recentActivityLabel}</span>
            </div>
            <p className="mt-1 truncate text-xs text-[#A3AEC2]">
              {group.lastMessagePreview || 'Group messaging pending integration'}
            </p>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-400/12 px-5 py-3.5">
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-[#A3AEC2]">
          <Users className="h-3.5 w-3.5 shrink-0 text-[#8B7CF6]" />
          {group.members.length} member{group.members.length === 1 ? '' : 's'}
        </span>

        <div className="flex shrink-0 items-center gap-2">
          {isMember ? (
            <Button
              variant="ghost"
              size="sm"
              className="whitespace-nowrap"
              disabled={actionPending}
              onClick={() => onLeave(group.id)}
            >
              {actionPending ? 'Leaving...' : 'Leave'}
            </Button>
          ) : !isPrivate ? (
            <Button
              variant="secondary"
              size="sm"
              className="whitespace-nowrap"
              disabled={actionPending}
              onClick={() => onJoin(group.id)}
            >
              {actionPending ? 'Joining...' : 'Join'}
            </Button>
          ) : null}
          <Button
            variant="primary"
            size="sm"
            className="whitespace-nowrap"
            to={`/dashboard/groups/${group.id}`}
          >
            Open
          </Button>
        </div>
      </div>
    </Card>
  )
}
