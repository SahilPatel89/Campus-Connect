import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Flame,
  Loader2,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react'
import { GROUP_CATEGORIES } from '../../data/groupsData'
import { useGroups } from '../../context/useGroups'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { PageHeader } from '../../components/common/PageHeader'
import { GroupCard } from '../../components/groups/GroupCard'
import { CreateGroupModal } from '../../components/groups/CreateGroupModal'

export function CampusGroupsPage() {
  const {
    currentUser,
    groups,
    totalUnreadMessages,
    loading,
    creatingGroup,
    actionPendingId,
    errorMessage,
    setErrorMessage,
    refreshGroups,
    createGroup,
    joinGroup,
    leaveGroup,
  } = useGroups()

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [joinedOnly, setJoinedOnly] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const navigate = useNavigate()

  const myGroupsCount = useMemo(
    () =>
      groups.filter((g) =>
        g.members.some((m) => m.userId === currentUser.id),
      ).length,
    [groups, currentUser.id],
  )

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase()
    return groups.filter((group) => {
      if (category !== 'All' && group.category !== category) return false
      if (
        joinedOnly &&
        !group.members.some((m) => m.userId === currentUser.id)
      ) {
        return false
      }
      if (
        q &&
        !group.name.toLowerCase().includes(q) &&
        !group.description.toLowerCase().includes(q) &&
        !group.category.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [groups, query, category, joinedOnly, currentUser.id])

  const popularGroups = useMemo(() => {
    return [...filteredGroups]
      .sort((a, b) => b.popularScore - a.popularScore)
      .slice(0, 3)
  }, [filteredGroups])

  const recentlyActiveGroups = useMemo(() => {
    return [...filteredGroups].sort(
      (a, b) => b.recentActivityOrder - a.recentActivityOrder,
    )
  }, [filteredGroups])

  const showCuratedSections =
    query.trim() === '' && category === 'All' && !joinedOnly

  async function handleCreateGroup(payload) {
    setSuccessMessage('')
    const result = await createGroup(payload)
    if (result.error) {
      return result
    }
    setCreateOpen(false)
    navigate(`/dashboard/groups/${result.data.id}`)
    return result
  }

  async function handleJoinGroup(groupId) {
    setSuccessMessage('')
    const { error } = await joinGroup(groupId)
    if (!error) {
      setSuccessMessage('Joined group successfully.')
    }
  }

  async function handleLeaveGroup(groupId) {
    setSuccessMessage('')
    const { error } = await leaveGroup(groupId)
    if (!error) {
      setSuccessMessage('Left group successfully.')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Campus Groups · Supabase"
        title="Campus Groups"
        description="Join study pods, project teams, and student channels—or create your own group."
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            {totalUnreadMessages > 0 && (
              <Badge tone="violet">{totalUnreadMessages} unread</Badge>
            )}
            <Badge tone="cyan">{myGroupsCount} joined</Badge>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSuccessMessage('')
                setErrorMessage('')
                refreshGroups()
              }}
              disabled={loading}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setSuccessMessage('')
                setErrorMessage('')
                setCreateOpen(true)
              }}
            >
              <Plus className="h-4 w-4" />
              Create Group
            </Button>
          </div>
        }
      />

      {/* Search & Category Filter Toolbar */}
      <Card variant="secondary" className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#76839B]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search groups by name, topic, or category..."
              className="w-full rounded-xl border border-slate-400/18 bg-[#101522] py-2 pr-4 pl-10 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {GROUP_CATEGORIES.map((cat) => (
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
              onClick={() => setJoinedOnly((prev) => !prev)}
              className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                joinedOnly
                  ? 'border-[#55B8C9]/45 bg-[#55B8C9]/18 text-[#80D2E0]'
                  : 'border-slate-400/15 bg-[#101522] text-[#A3AEC2] hover:text-[#F1F3F8]'
              }`}
            >
              My Groups ({myGroupsCount})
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

      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-[#55B8C9]/35 bg-[#55B8C9]/10 px-4 py-3 text-xs text-[#A3AEC2]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#55B8C9]" />
          <span className="text-[#F1F3F8]">{successMessage}</span>
        </div>
      )}

      {loading ? (
        <Card className="flex items-center justify-center gap-2.5 p-10 text-sm text-[#A3AEC2]">
          <Loader2 className="h-4 w-4 animate-spin text-[#55B8C9]" />
          <span>Loading campus groups...</span>
        </Card>
      ) : groups.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-[#A3AEC2]">
            No campus groups have been created yet. Start the first study pod or
            student channel.
          </p>
          <Button
            variant="primary"
            size="sm"
            className="mt-4"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Create Group
          </Button>
        </Card>
      ) : showCuratedSections ? (
        <>
          {/* Popular Groups Section */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-[#D28BB9]" />
              <h2 className="font-display text-lg font-semibold text-[#F1F3F8]">
                Popular Groups
              </h2>
            </div>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {popularGroups.map((group) => (
                <GroupCard
                  key={`pop-${group.id}`}
                  group={group}
                  currentUserId={currentUser.id}
                  actionPending={actionPendingId === group.id}
                  onJoin={handleJoinGroup}
                  onLeave={handleLeaveGroup}
                />
              ))}
            </div>
          </section>

          {/* Recently Active Groups Section */}
          <section className="space-y-3 pt-2">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#55B8C9]" />
              <h2 className="font-display text-lg font-semibold text-[#F1F3F8]">
                Recently Active Groups
              </h2>
            </div>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {recentlyActiveGroups.map((group) => (
                <GroupCard
                  key={group.id}
                  group={group}
                  currentUserId={currentUser.id}
                  actionPending={actionPendingId === group.id}
                  onJoin={handleJoinGroup}
                  onLeave={handleLeaveGroup}
                />
              ))}
            </div>
          </section>
        </>
      ) : filteredGroups.length > 0 ? (
        <section className="space-y-3">
          <div className="text-xs text-[#A3AEC2]">
            Showing {filteredGroups.length} matching group
            {filteredGroups.length === 1 ? '' : 's'}
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {recentlyActiveGroups.map((group) => (
              <GroupCard
                key={group.id}
                group={group}
                currentUserId={currentUser.id}
                actionPending={actionPendingId === group.id}
                onJoin={handleJoinGroup}
                onLeave={handleLeaveGroup}
              />
            ))}
          </div>
        </section>
      ) : (
        <Card className="p-8 text-center">
          <p className="text-sm text-[#A3AEC2]">
            No campus groups match your current search or category filters.
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => {
              setQuery('')
              setCategory('All')
              setJoinedOnly(false)
            }}
          >
            Reset Filters
          </Button>
        </Card>
      )}

      <CreateGroupModal
        open={createOpen}
        submitting={creatingGroup}
        onClose={() => setCreateOpen(false)}
        onCreate={handleCreateGroup}
      />
    </div>
  )
}
