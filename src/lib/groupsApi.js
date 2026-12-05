import { GROUP_CATEGORIES, GROUP_COVER_PRESETS } from '../data/groupsData'
import { deriveInitials } from './userDisplay'
import { supabase } from './supabaseClient'

const GROUP_COLUMNS =
  'id, name, description, category, visibility, image_url, cover_gradient, created_by, last_activity_at, last_message_preview, created_at, updated_at'

const GROUP_MEMBER_COLUMNS =
  'group_id, user_id, role, last_read_at, joined_at'

const MESSAGE_COLUMNS =
  'id, group_id, sender_id, content, attachment_url, attachment_type, attachment_name, created_at'

const VALID_GROUP_CATEGORIES = GROUP_CATEGORIES.filter((c) => c !== 'All')

export function formatRelativeActivity(value) {
  if (!value) return 'Just now'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Just now'

  const diffMs = Date.now() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? '' : 's'} ago`

  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
  })
}

export function formatJoinedDate(value) {
  if (!value) return 'Today'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Today'
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

export function validateGroupInput({
  name,
  description,
  category,
  visibility,
  imageUrl,
}) {
  const trimmedName = (name ?? '').trim()
  const trimmedDescription = (description ?? '').trim()
  const trimmedImageUrl = (imageUrl ?? '').trim()

  if (trimmedName.length < 3 || trimmedName.length > 80) {
    return 'Group name must be between 3 and 80 characters.'
  }
  if (trimmedDescription.length > 1000) {
    return 'Description must be 1000 characters or fewer.'
  }
  if (!VALID_GROUP_CATEGORIES.includes(category)) {
    return 'Please select a valid group category.'
  }
  if (visibility !== 'public' && visibility !== 'private') {
    return 'Visibility must be public or private.'
  }
  if (
    trimmedImageUrl &&
    !trimmedImageUrl.startsWith('blob:') &&
    !/^https?:\/\//i.test(trimmedImageUrl)
  ) {
    return 'Cover image URL must start with http:// or https://.'
  }
  return null
}

async function resolveMemberProfiles(userIds) {
  const uniqueIds = [...new Set(userIds.filter(Boolean))]
  if (uniqueIds.length === 0) return {}

  const { data, error } = await supabase
    .from('public_profiles')
    .select('id, full_name, avatar_initials, department')
    .in('id', uniqueIds)

  if (error || !Array.isArray(data)) {
    return {}
  }

  return data.reduce((acc, profile) => {
    if (profile.id) {
      acc[profile.id] = profile
    }
    return acc
  }, {})
}

export function mapGroupRow(row, members = []) {
  const activityTimestamp = row.last_activity_at || row.created_at
  const activityOrder = activityTimestamp
    ? new Date(activityTimestamp).getTime()
    : 0

  return {
    id: row.id,
    name: row.name,
    description: row.description || '',
    category: row.category,
    visibility: row.visibility,
    imageUrl: row.image_url || '',
    coverGradient: row.cover_gradient || GROUP_COVER_PRESETS[0].gradient,
    popularScore: members.length,
    recentActivityLabel: formatRelativeActivity(activityTimestamp),
    recentActivityOrder: Number.isNaN(activityOrder) ? 0 : activityOrder,
    lastMessagePreview: row.last_message_preview || '',
    unreadCount: 0,
    createdBy: row.created_by,
    createdAt: row.created_at,
    members,
  }
}

export async function fetchGroupsWithMembers(currentUser) {
  const { data: groupRows, error: groupsError } = await supabase
    .from('groups')
    .select(GROUP_COLUMNS)
    .order('last_activity_at', { ascending: false })

  if (groupsError) {
    return { data: null, error: groupsError }
  }

  const rows = groupRows ?? []
  if (rows.length === 0) {
    return { data: [], error: null }
  }

  const groupIds = rows.map((g) => g.id)
  const { data: memberRows, error: membersError } = await supabase
    .from('group_members')
    .select(GROUP_MEMBER_COLUMNS)
    .in('group_id', groupIds)
    .order('joined_at', { ascending: true })

  if (membersError) {
    return { data: null, error: membersError }
  }

  const allMemberRows = memberRows ?? []
  const profileMap = await resolveMemberProfiles(
    allMemberRows.map((m) => m.user_id),
  )

  const membersByGroup = allMemberRows.reduce((acc, member) => {
    const isSelf = currentUser?.id && member.user_id === currentUser.id
    const publicProfile = profileMap[member.user_id]
    const name = isSelf
      ? currentUser.name
      : publicProfile?.full_name || 'Campus Member'
    const initials = isSelf
      ? currentUser.initials
      : publicProfile?.avatar_initials || deriveInitials(name, '')
    const department = isSelf
      ? currentUser.department
      : publicProfile?.department || 'Campus'

    const mapped = {
      userId: member.user_id,
      name,
      initials,
      department,
      role: member.role,
      joinedAt: formatJoinedDate(member.joined_at),
    }

    if (!acc[member.group_id]) {
      acc[member.group_id] = []
    }
    acc[member.group_id].push(mapped)
    return acc
  }, {})

  return {
    data: rows.map((row) => mapGroupRow(row, membersByGroup[row.id] ?? [])),
    error: null,
  }
}

export async function createGroupInSupabase({
  name,
  description,
  category,
  visibility,
  imageUrl,
  coverGradient,
}) {
  const trimmedUrl = (imageUrl ?? '').trim()
  const safeImageUrl =
    trimmedUrl && !trimmedUrl.startsWith('blob:') ? trimmedUrl : null

  return supabase.rpc('create_group', {
    p_name: name.trim(),
    p_description: (description ?? '').trim(),
    p_category: category,
    p_visibility: visibility,
    p_image_url: safeImageUrl,
    p_cover_gradient: coverGradient || GROUP_COVER_PRESETS[0].gradient,
  })
}

export async function joinPublicGroupInSupabase(groupId, userId) {
  return supabase
    .from('group_members')
    .insert({
      group_id: groupId,
      user_id: userId,
      role: 'member',
    })
    .select(GROUP_MEMBER_COLUMNS)
    .single()
}

export async function leaveGroupInSupabase(groupId, userId) {
  return supabase
    .from('group_members')
    .delete()
    .eq('group_id', groupId)
    .eq('user_id', userId)
}

export function formatMessageTimestamp(value) {
  if (!value) return 'Just now'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Just now'

  const now = new Date()
  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()

  const timeStr = date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })

  if (isSameDay) return timeStr

  const dateStr = date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
  })
  return `${dateStr} · ${timeStr}`
}

export function mapMessageRow(row, senderInfo) {
  const senderName = senderInfo?.name || 'Group Member'
  const senderInitials =
    senderInfo?.initials || deriveInitials(senderName, '')

  return {
    id: row.id,
    groupId: row.group_id,
    senderId: row.sender_id,
    senderName,
    senderInitials,
    content: row.content || '',
    timestamp: formatMessageTimestamp(row.created_at),
    createdAt: row.created_at,
    attachment: row.attachment_name ? { name: row.attachment_name } : null,
  }
}

export async function resolveSingleSenderProfile(
  senderId,
  memberMap = {},
  currentUser = null,
) {
  if (!senderId) return { name: 'Group Member', initials: 'GM' }
  if (currentUser?.id && senderId === currentUser.id) {
    return { name: currentUser.name, initials: currentUser.initials }
  }
  if (memberMap[senderId]) {
    return {
      name: memberMap[senderId].name,
      initials: memberMap[senderId].initials,
    }
  }

  const { data } = await supabase
    .from('public_profiles')
    .select('id, full_name, avatar_initials')
    .eq('id', senderId)
    .maybeSingle()

  if (data?.full_name) {
    return {
      name: data.full_name,
      initials: data.avatar_initials || deriveInitials(data.full_name, ''),
    }
  }

  return { name: 'Group Member', initials: 'GM' }
}

export async function fetchGroupMessages(
  groupId,
  memberMap = {},
  currentUser = null,
) {
  const { data, error } = await supabase
    .from('messages')
    .select(MESSAGE_COLUMNS)
    .eq('group_id', groupId)
    .order('created_at', { ascending: true })

  if (error) {
    return { data: null, error }
  }

  const rows = data ?? []
  const missingSenderIds = [
    ...new Set(
      rows
        .map((r) => r.sender_id)
        .filter(
          (id) =>
            id &&
            id !== currentUser?.id &&
            !memberMap[id],
        ),
    ),
  ]

  const extraProfiles =
    missingSenderIds.length > 0
      ? await resolveMemberProfiles(missingSenderIds)
      : {}

  const messages = rows.map((row) => {
    let senderInfo = null
    if (currentUser?.id && row.sender_id === currentUser.id) {
      senderInfo = { name: currentUser.name, initials: currentUser.initials }
    } else if (memberMap[row.sender_id]) {
      senderInfo = {
        name: memberMap[row.sender_id].name,
        initials: memberMap[row.sender_id].initials,
      }
    } else if (extraProfiles[row.sender_id]?.full_name) {
      const prof = extraProfiles[row.sender_id]
      senderInfo = {
        name: prof.full_name,
        initials: prof.avatar_initials || deriveInitials(prof.full_name, ''),
      }
    }
    return mapMessageRow(row, senderInfo)
  })

  return { data: messages, error: null }
}

export async function sendGroupMessage({ groupId, senderId, content }) {
  const trimmed = (content ?? '').trim()
  if (!trimmed) {
    return { data: null, error: { message: 'Message cannot be empty.' } }
  }
  if (trimmed.length > 4000) {
    return {
      data: null,
      error: { message: 'Message must be 4000 characters or fewer.' },
    }
  }

  return supabase
    .from('messages')
    .insert({
      group_id: groupId,
      sender_id: senderId,
      content: trimmed,
    })
    .select(MESSAGE_COLUMNS)
    .single()
}
