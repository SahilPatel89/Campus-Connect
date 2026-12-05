import { useCallback, useEffect, useMemo, useState } from 'react'
import { GroupsContext } from './groupsStore'
import { useAuth } from './useAuth'
import { getUserDisplayInfo } from '../lib/userDisplay'
import {
  createGroupInSupabase,
  fetchGroupsWithMembers,
  formatJoinedDate,
  joinPublicGroupInSupabase,
  leaveGroupInSupabase,
  mapGroupRow,
} from '../lib/groupsApi'

export function GroupsProvider({ children }) {
  const { user, profile } = useAuth()
  const { fullName, initials, department } = getUserDisplayInfo({
    user,
    profile,
    fallbackName: 'Campus Student',
  })

  const currentUser = useMemo(
    () => ({
      id: user?.id || '',
      name: fullName,
      initials,
      department,
    }),
    [user?.id, fullName, initials, department],
  )

  const [groups, setGroups] = useState([])
  const [loadedUserId, setLoadedUserId] = useState(null)
  const [refreshing, setRefreshing] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [creatingGroup, setCreatingGroup] = useState(false)
  const [actionPendingId, setActionPendingId] = useState(null)

  const loading = Boolean(user?.id) && (loadedUserId !== user.id || refreshing)

  useEffect(() => {
    if (!user?.id) return undefined

    let isMounted = true
    const targetUserId = user.id

    fetchGroupsWithMembers({
      id: targetUserId,
      name: fullName,
      initials,
      department,
    })
      .then(({ data, error }) => {
        if (!isMounted) return
        if (error) {
          setErrorMessage(
            error.message || 'Unable to load campus groups from Supabase.',
          )
          return
        }
        setErrorMessage('')
        setGroups(data ?? [])
      })
      .catch((err) => {
        if (!isMounted) return
        setErrorMessage(
          err?.message || 'Unexpected error while loading campus groups.',
        )
      })
      .finally(() => {
        if (isMounted) setLoadedUserId(targetUserId)
      })

    return () => {
      isMounted = false
    }
  }, [user?.id, fullName, initials, department])

  const refreshGroups = useCallback(async () => {
    if (!currentUser.id) return
    setRefreshing(true)
    setErrorMessage('')
    try {
      const { data, error } = await fetchGroupsWithMembers(currentUser)
      if (error) {
        setErrorMessage(
          error.message || 'Unable to load campus groups from Supabase.',
        )
        return
      }
      setGroups(data ?? [])
    } catch (err) {
      setErrorMessage(
        err?.message || 'Unexpected error while loading campus groups.',
      )
    } finally {
      setRefreshing(false)
    }
  }, [currentUser])

  const createGroup = useCallback(
    async (payload) => {
      if (!currentUser.id) {
        return { data: null, error: { message: 'Authentication required.' } }
      }

      setCreatingGroup(true)
      setErrorMessage('')
      try {
        const { data, error } = await createGroupInSupabase(payload)
        if (error) {
          return { data: null, error }
        }

        const initialAdminMember = {
          userId: currentUser.id,
          name: currentUser.name,
          initials: currentUser.initials,
          department: currentUser.department,
          role: 'admin',
          joinedAt: 'Today',
        }

        const created = mapGroupRow(data, [initialAdminMember])
        setGroups((prev) => [created, ...prev])
        return { data: created, error: null }
      } catch (err) {
        return {
          data: null,
          error: { message: err?.message || 'Unable to create group.' },
        }
      } finally {
        setCreatingGroup(false)
      }
    },
    [currentUser],
  )

  const joinGroup = useCallback(
    async (groupId) => {
      if (!currentUser.id) {
        return { error: { message: 'Authentication required.' } }
      }

      setActionPendingId(groupId)
      setErrorMessage('')
      try {
        const { data, error } = await joinPublicGroupInSupabase(
          groupId,
          currentUser.id,
        )
        if (error) {
          setErrorMessage(error.message || 'Unable to join group.')
          return { error }
        }

        const { data: refreshed } = await fetchGroupsWithMembers(currentUser)
        if (refreshed) {
          setGroups(refreshed)
        } else {
          setGroups((prev) =>
            prev.map((group) => {
              if (group.id !== groupId) return group
              const alreadyMember = group.members.some(
                (m) => m.userId === currentUser.id,
              )
              if (alreadyMember) return group

              const nextMembers = [
                ...group.members,
                {
                  userId: currentUser.id,
                  name: currentUser.name,
                  initials: currentUser.initials,
                  department: currentUser.department,
                  role: data?.role || 'member',
                  joinedAt: formatJoinedDate(data?.joined_at),
                },
              ]
              return {
                ...group,
                popularScore: nextMembers.length,
                members: nextMembers,
              }
            }),
          )
        }
        return { error: null }
      } catch (err) {
        const message = err?.message || 'Unexpected error while joining group.'
        setErrorMessage(message)
        return { error: { message } }
      } finally {
        setActionPendingId(null)
      }
    },
    [currentUser],
  )

  const leaveGroup = useCallback(
    async (groupId) => {
      if (!currentUser.id) {
        return { error: { message: 'Authentication required.' } }
      }

      setActionPendingId(groupId)
      setErrorMessage('')
      try {
        const { error } = await leaveGroupInSupabase(groupId, currentUser.id)
        if (error) {
          setErrorMessage(error.message || 'Unable to leave group.')
          return { error }
        }

        setGroups((prev) =>
          prev.map((group) => {
            if (group.id !== groupId) return group
            const nextMembers = group.members.filter(
              (m) => m.userId !== currentUser.id,
            )
            return {
              ...group,
              popularScore: nextMembers.length,
              members: nextMembers,
            }
          }),
        )
        return { error: null }
      } catch (err) {
        const message = err?.message || 'Unexpected error while leaving group.'
        setErrorMessage(message)
        return { error: { message } }
      } finally {
        setActionPendingId(null)
      }
    },
    [currentUser.id],
  )

  const recordGroupActivity = useCallback((groupId, message) => {
    if (!groupId || !message) return
    const preview = `${message.senderName}: ${message.content}`.slice(0, 140)
    const timestampMs = message.createdAt
      ? new Date(message.createdAt).getTime()
      : Date.now()

    setGroups((prev) =>
      prev.map((group) =>
        group.id === groupId
          ? {
              ...group,
              recentActivityLabel: 'Just now',
              recentActivityOrder: Number.isNaN(timestampMs)
                ? Date.now()
                : timestampMs,
              lastMessagePreview: preview,
            }
          : group,
      ),
    )
  }, [])

  const value = useMemo(
    () => ({
      currentUser,
      groups,
      messagesByGroup: {},
      totalUnreadMessages: 0,
      loading,
      creatingGroup,
      actionPendingId,
      errorMessage,
      setErrorMessage,
      isSupabaseConnected: true,
      refreshGroups,
      createGroup,
      joinGroup,
      leaveGroup,
      recordGroupActivity,
      markGroupRead: () => {},
      sendMessage: () => {},
      updateGroupDetails: () => {},
      updateMemberRole: () => {},
      removeMember: () => {},
    }),
    [
      currentUser,
      groups,
      loading,
      creatingGroup,
      actionPendingId,
      errorMessage,
      refreshGroups,
      createGroup,
      joinGroup,
      leaveGroup,
      recordGroupActivity,
    ],
  )

  return (
    <GroupsContext.Provider value={value}>{children}</GroupsContext.Provider>
  )
}
