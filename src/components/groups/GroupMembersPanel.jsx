import { Shield, UserMinus, UserPlus } from 'lucide-react'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { Card } from '../common/Card'

/**
 * Member directory and group-admin member management panel.
 */
export function GroupMembersPanel({
  group,
  currentUserId,
  isAdmin,
  onUpdateRole,
  onRemoveMember,
}) {
  const adminCount = group.members.filter((m) => m.role === 'admin').length

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/12 pb-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
            Group Members ({group.members.length})
          </h2>
          <p className="mt-0.5 text-xs text-[#A3AEC2]">
            {isAdmin
              ? 'You have admin privileges in this group (database RLS enforced when Supabase connects).'
              : 'View active participants and group administrators.'}
          </p>
        </div>
        {isAdmin && (
          <Badge tone="violet">
            <Shield className="h-3 w-3" />
            Admin Controls Active
          </Badge>
        )}
      </div>

      <div className="mt-4 divide-y divide-slate-400/10">
        {group.members.map((member) => {
          const isSelf = member.userId === currentUserId
          const isLastAdmin = member.role === 'admin' && adminCount <= 1

          return (
            <div
              key={member.userId}
              className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-400/18 bg-[#141C2B] font-mono text-xs font-semibold text-[#BEB5FA]">
                  {member.initials}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-[#F1F3F8]">
                      {member.name}
                    </span>
                    {isSelf && <Badge tone="neutral">You</Badge>}
                    <Badge tone={member.role === 'admin' ? 'violet' : 'cyan'}>
                      {member.role === 'admin' ? 'Admin' : 'Member'}
                    </Badge>
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-[#76839B]">
                    {member.department} · Joined {member.joinedAt}
                  </div>
                </div>
              </div>

              {isAdmin && !isSelf && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      onUpdateRole(
                        member.userId,
                        member.role === 'admin' ? 'member' : 'admin',
                      )
                    }
                    disabled={isLastAdmin}
                  >
                    <UserPlus className="h-3.5 w-3.5 text-[#55B8C9]" />
                    {member.role === 'admin' ? 'Demote' : 'Make Admin'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemoveMember(member.userId)}
                  >
                    <UserMinus className="h-3.5 w-3.5 text-[#D28BB9]" />
                    Remove
                  </Button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </Card>
  )
}
