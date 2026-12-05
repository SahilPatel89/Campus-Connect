import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  fetchGroupMessages,
  mapMessageRow,
  resolveSingleSenderProfile,
  sendGroupMessage,
} from './groupsApi'
import { supabase } from './supabaseClient'

export function useGroupChat({
  group,
  isMember,
  currentUser,
  onGroupActivity,
}) {
  const [messagesState, setMessagesState] = useState({
    key: null,
    items: [],
    error: '',
  })
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const [realtimeStatus, setRealtimeStatus] = useState('IDLE')

  const groupId = group?.id || null
  const currentUserId = currentUser?.id || null

  const memberMap = useMemo(() => {
    const members = group?.members ?? []
    return members.reduce((acc, member) => {
      acc[member.userId] = member
      return acc
    }, {})
  }, [group?.members])

  const memberMapRef = useRef(memberMap)
  const currentUserRef = useRef(currentUser)
  const onGroupActivityRef = useRef(onGroupActivity)

  useEffect(() => {
    memberMapRef.current = memberMap
  }, [memberMap])

  useEffect(() => {
    currentUserRef.current = currentUser
  }, [currentUser])

  useEffect(() => {
    onGroupActivityRef.current = onGroupActivity
  }, [onGroupActivity])

  const targetKey =
    groupId && isMember && currentUserId ? `${groupId}:${currentUserId}` : null

  useEffect(() => {
    if (!targetKey || !groupId) return undefined

    let isMounted = true

    fetchGroupMessages(groupId, memberMapRef.current, currentUserRef.current)
      .then(({ data, error }) => {
        if (!isMounted) return
        if (error) {
          setMessagesState({
            key: targetKey,
            items: [],
            error: error.message || 'Unable to load group messages.',
          })
          return
        }
        setMessagesState({
          key: targetKey,
          items: data ?? [],
          error: '',
        })
      })
      .catch((err) => {
        if (!isMounted) return
        setMessagesState({
          key: targetKey,
          items: [],
          error: err?.message || 'Unexpected error while loading messages.',
        })
      })

    const channel = supabase
      .channel(`group-messages:${groupId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `group_id=eq.${groupId}`,
        },
        async (payload) => {
          const row = payload.new
          if (!row?.id || !isMounted) return

          const sender = await resolveSingleSenderProfile(
            row.sender_id,
            memberMapRef.current,
            currentUserRef.current,
          )
          if (!isMounted) return

          const mapped = mapMessageRow(row, sender)
          setMessagesState((prev) => {
            if (prev.key !== targetKey) return prev
            if (prev.items.some((m) => m.id === mapped.id)) return prev
            return {
              ...prev,
              items: [...prev.items, mapped],
            }
          })
          onGroupActivityRef.current?.(groupId, mapped)
        },
      )
      .subscribe((status) => {
        if (!isMounted) return
        setRealtimeStatus(status)
      })

    return () => {
      isMounted = false
      supabase.removeChannel(channel)
    }
  }, [targetKey, groupId])

  const sendMessage = useCallback(
    async (content) => {
      if (!groupId || !currentUserId || !isMember) {
        const msg = 'You must be an active member of this group to send messages.'
        setSendError(msg)
        return { error: { message: msg } }
      }

      setSending(true)
      setSendError('')
      try {
        const { data, error } = await sendGroupMessage({
          groupId,
          senderId: currentUserId,
          content,
        })

        if (error) {
          setSendError(error.message || 'Unable to send message.')
          return { error }
        }

        const mapped = mapMessageRow(data, {
          name: currentUserRef.current?.name,
          initials: currentUserRef.current?.initials,
        })

        setMessagesState((prev) => {
          const existingItems = prev.key === targetKey ? prev.items : []
          if (existingItems.some((m) => m.id === mapped.id)) {
            return prev
          }
          return {
            key: targetKey,
            items: [...existingItems, mapped],
            error: prev.key === targetKey ? prev.error : '',
          }
        })
        onGroupActivityRef.current?.(groupId, mapped)
        return { error: null }
      } catch (err) {
        const message = err?.message || 'Unexpected error while sending message.'
        setSendError(message)
        return { error: { message } }
      } finally {
        setSending(false)
      }
    },
    [groupId, currentUserId, isMember, targetKey],
  )

  const loading = Boolean(targetKey) && messagesState.key !== targetKey
  const messages = targetKey && messagesState.key === targetKey ? messagesState.items : []
  const loadError = targetKey && messagesState.key === targetKey ? messagesState.error : ''

  return {
    messages,
    loading,
    sending,
    errorMessage: sendError || loadError,
    realtimeStatus: targetKey ? realtimeStatus : 'IDLE',
    sendMessage,
  }
}
