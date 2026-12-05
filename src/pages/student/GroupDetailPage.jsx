import { useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  CheckCheck,
  CheckCircle2,
  Globe,
  Info,
  Loader2,
  Lock,
  MessageSquare,
  Users,
} from 'lucide-react'
import { useGroups } from '../../context/useGroups'
import { useGroupChat } from '../../lib/useGroupChat'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { Card } from '../../components/common/Card'
import { GroupChatPanel } from '../../components/groups/GroupChatPanel'
import { GroupMembersPanel } from '../../components/groups/GroupMembersPanel'
import { GroupAdminPanel } from '../../components/groups/GroupAdminPanel'

export function GroupDetailPage() {
  const { groupId } = useParams()
  const {
    currentUser,
    groups,
    loading,
    actionPendingId,
    errorMessage,
    joinGroup,
    leaveGroup,
    recordGroupActivity,
    markGroupRead,
    updateGroupDetails,
    updateMemberRole,
    removeMember,
  } = useGroups()

  const [activeTab, setActiveTab] = useState('chat')
  const [successMessage, setSuccessMessage] = useState('')

  const group = groups.find((g) => g.id === groupId)
  const currentMember = group?.members.find((m) => m.userId === currentUser.id)
  const isMember = Boolean(currentMember)

  const {
    messages,
    loading: chatLoading,
    sending: chatSending,
    errorMessage: chatError,
    realtimeStatus,
    sendMessage,
  } = useGroupChat({
    group,
    isMember,
    currentUser,
    onGroupActivity: recordGroupActivity,
  })

  if (loading && !group) {
    return (
      <Card className="flex items-center justify-center gap-2.5 p-10 text-sm text-[#A3AEC2]">
        <Loader2 className="h-4 w-4 animate-spin text-[#55B8C9]" />
        <span>Loading group details...</span>
      </Card>
    )
  }

  if (!group) {
    return (
      <Card className="p-8 text-center">
        <h1 className="font-display text-xl font-bold text-[#F1F3F8]">
          Group not found
        </h1>
        <p className="mt-2 text-sm text-[#A3AEC2]">
          This campus group may have been removed, is private, or the URL is invalid.
        </p>
        <Button variant="primary" size="sm" to="/dashboard/groups" className="mt-5">
          <ArrowLeft className="h-4 w-4" />
          Back to Campus Groups
        </Button>
      </Card>
    )
  }

  const isAdmin = currentMember?.role === 'admin'
  const isPrivate = group.visibility === 'private'
  const isActionPending = actionPendingId === group.id

  async function handleJoin() {
    setSuccessMessage('')
    const { error } = await joinGroup(group.id)
    if (!error) {
      setSuccessMessage('You joined this group.')
    }
  }

  async function handleLeave() {
    setSuccessMessage('')
    const { error } = await leaveGroup(group.id)
    if (!error) {
      setSuccessMessage('You left this group.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" to="/dashboard/groups">
          <ArrowLeft className="h-4 w-4" />
          Back to Campus Groups
        </Button>

        {isMember && group.unreadCount > 0 && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => markGroupRead(group.id)}
          >
            <CheckCheck className="h-3.5 w-3.5 text-[#55B8C9]" />
            Mark {group.unreadCount} unread as read
          </Button>
        )}
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#F87171]/35 bg-[#F87171]/10 px-4 py-3 text-xs text-[#FCA5A5]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-[#55B8C9]/35 bg-[#55B8C9]/10 px-4 py-3 text-xs text-[#A3AEC2]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#55B8C9]" />
          <span className="text-[#F1F3F8]">{successMessage}</span>
        </div>
      )}

      {/* Group Hero Banner Card */}
      <Card className="overflow-hidden">
        <div
          className="h-32 w-full border-b border-slate-400/12 bg-cover bg-center p-5 sm:p-6"
          style={
            group.imageUrl
              ? {
                  backgroundImage: `linear-gradient(to top, rgba(16, 21, 34, 0.88), rgba(16, 21, 34, 0.25)), url(${group.imageUrl})`,
                }
              : { background: group.coverGradient }
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge tone="cyan">{group.category}</Badge>
              <Badge tone={isPrivate ? 'pink' : 'neutral'}>
                {isPrivate ? (
                  <Lock className="h-3 w-3" />
                ) : (
                  <Globe className="h-3 w-3" />
                )}
                {isPrivate ? 'Private' : 'Public'}
              </Badge>
            </div>
            {currentMember && (
              <Badge tone={isAdmin ? 'violet' : 'cyan'}>
                {isAdmin ? 'Group Admin' : 'Member'}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl font-bold text-[#F1F3F8]">
              {group.name}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#A3AEC2]">
              {group.description || 'No description provided yet.'}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-4 font-mono text-xs text-[#76839B]">
              <span>
                {group.members.length} member
                {group.members.length === 1 ? '' : 's'}
              </span>
              <span>·</span>
              <span>Last active {group.recentActivityLabel}</span>
            </div>
          </div>

          <div className="shrink-0">
            {isMember ? (
              <Button
                variant="secondary"
                size="sm"
                disabled={isActionPending}
                onClick={handleLeave}
              >
                {isActionPending ? 'Leaving...' : 'Leave Group'}
              </Button>
            ) : !isPrivate ? (
              <Button
                variant="primary"
                size="sm"
                disabled={isActionPending}
                onClick={handleJoin}
              >
                {isActionPending ? 'Joining...' : 'Join Group'}
              </Button>
            ) : (
              <Badge tone="pink">Private · Invite Only</Badge>
            )}
          </div>
        </div>
      </Card>

      {/* Group Section Tabs */}
      <div className="inline-flex flex-wrap gap-1 rounded-xl border border-slate-400/15 bg-[#141C2B] p-1">
        {[
          { id: 'chat', label: 'Group Chat', icon: MessageSquare },
          {
            id: 'members',
            label: `Members (${group.members.length})`,
            icon: Users,
          },
          {
            id: 'admin',
            label: isAdmin ? 'Group Settings' : 'Group Info',
            icon: Info,
          },
        ].map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id)
                if (tab.id === 'chat' && group.unreadCount > 0 && isMember) {
                  markGroupRead(group.id)
                }
              }}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#8B7CF6] text-[#101522]'
                  : 'text-[#A3AEC2] hover:text-[#F1F3F8]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Active Tab Content */}
      {activeTab === 'chat' && (
        <GroupChatPanel
          group={group}
          messages={messages}
          currentUserId={currentUser.id}
          isMember={isMember}
          isPrivate={isPrivate}
          loading={chatLoading}
          sending={chatSending}
          joinPending={isActionPending}
          errorMessage={chatError}
          realtimeStatus={realtimeStatus}
          onJoin={handleJoin}
          onSendMessage={sendMessage}
        />
      )}

      {activeTab === 'members' && (
        <GroupMembersPanel
          group={group}
          currentUserId={currentUser.id}
          isAdmin={isAdmin}
          onUpdateRole={(userId, role) =>
            updateMemberRole(group.id, userId, role)
          }
          onRemoveMember={(userId) => removeMember(group.id, userId)}
        />
      )}

      {activeTab === 'admin' && (
        <GroupAdminPanel
          group={group}
          isAdmin={isAdmin}
          onUpdateGroup={(updates) => updateGroupDetails(group.id, updates)}
        />
      )}
    </div>
  )
}
