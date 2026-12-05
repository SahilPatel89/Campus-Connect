import { supabase } from './supabaseClient'

export const ANNOUNCEMENT_CATEGORIES = [
  'Academic',
  'Exams',
  'Campus Ops',
  'Clubs',
  'General',
]

const ANNOUNCEMENT_COLUMNS =
  'id, title, summary, content, department, category, is_pinned, published_at, expires_at, created_by, created_at, updated_at'

export function formatAnnouncementDate(value) {
  if (!value) return 'Unscheduled'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Unscheduled'
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

export function validateAnnouncementInput({
  title,
  summary,
  department,
  category,
}) {
  const trimmedTitle = (title ?? '').trim()
  const trimmedSummary = (summary ?? '').trim()
  const trimmedDepartment = (department ?? '').trim()

  if (trimmedTitle.length < 3 || trimmedTitle.length > 200) {
    return 'Title must be between 3 and 200 characters.'
  }
  if (!trimmedDepartment) {
    return 'Issuing department is required.'
  }
  if (!trimmedSummary) {
    return 'Announcement summary is required.'
  }
  if (!ANNOUNCEMENT_CATEGORIES.includes(category)) {
    return 'Please select a valid category.'
  }
  return null
}

async function resolveAuthorNames(rows) {
  const creatorIds = [
    ...new Set(rows.map((row) => row.created_by).filter(Boolean)),
  ]
  if (creatorIds.length === 0) return {}

  const { data, error } = await supabase
    .from('public_profiles')
    .select('id, full_name')
    .in('id', creatorIds)

  if (error || !Array.isArray(data)) {
    return {}
  }

  return data.reduce((acc, profile) => {
    if (profile.id && profile.full_name) {
      acc[profile.id] = profile.full_name
    }
    return acc
  }, {})
}

function enrichAnnouncement(row, authorMap = {}) {
  return {
    ...row,
    authorName:
      authorMap[row.created_by] || row.department || 'Campus Administration',
    formattedDate: formatAnnouncementDate(row.published_at),
  }
}

export async function fetchAnnouncements({ includeUnpublished = false } = {}) {
  let query = supabase
    .from('announcements')
    .select(ANNOUNCEMENT_COLUMNS)
    .order('is_pinned', { ascending: false })
    .order('published_at', { ascending: false })

  if (!includeUnpublished) {
    const nowIso = new Date().toISOString()
    query = query
      .lte('published_at', nowIso)
      .or(`expires_at.is.null,expires_at.gt.${nowIso}`)
  }

  const { data, error } = await query
  if (error) {
    return { data: null, error }
  }

  const rows = data ?? []
  const authorMap = await resolveAuthorNames(rows)
  return {
    data: rows.map((row) => enrichAnnouncement(row, authorMap)),
    error: null,
  }
}

export async function createAnnouncement({
  title,
  summary,
  content,
  department,
  category,
  isPinned = false,
  publishedAt,
  createdBy,
  authorFallbackName,
}) {
  const trimmedSummary = summary.trim()
  const trimmedContent = (content ?? '').trim()

  const payload = {
    title: title.trim(),
    summary: trimmedSummary,
    content: trimmedContent || trimmedSummary,
    department: department.trim(),
    category,
    is_pinned: Boolean(isPinned),
    created_by: createdBy || null,
  }

  if (publishedAt) {
    payload.published_at = publishedAt
  }

  const { data, error } = await supabase
    .from('announcements')
    .insert(payload)
    .select(ANNOUNCEMENT_COLUMNS)
    .single()

  if (error) {
    return { data: null, error }
  }

  const authorMap = await resolveAuthorNames([data])
  if (data.created_by && !authorMap[data.created_by] && authorFallbackName) {
    authorMap[data.created_by] = authorFallbackName
  }

  return { data: enrichAnnouncement(data, authorMap), error: null }
}

export async function updateAnnouncement(
  id,
  { title, summary, content, department, category, isPinned, publishedAt },
  authorFallbackName,
) {
  const payload = {}
  if (title !== undefined) payload.title = title.trim()
  if (summary !== undefined) payload.summary = summary.trim()
  if (content !== undefined) payload.content = content.trim()
  if (department !== undefined) payload.department = department.trim()
  if (category !== undefined) payload.category = category
  if (isPinned !== undefined) payload.is_pinned = Boolean(isPinned)
  if (publishedAt !== undefined) payload.published_at = publishedAt

  const { data, error } = await supabase
    .from('announcements')
    .update(payload)
    .eq('id', id)
    .select(ANNOUNCEMENT_COLUMNS)
    .single()

  if (error) {
    return { data: null, error }
  }

  const authorMap = await resolveAuthorNames([data])
  if (data.created_by && !authorMap[data.created_by] && authorFallbackName) {
    authorMap[data.created_by] = authorFallbackName
  }

  return { data: enrichAnnouncement(data, authorMap), error: null }
}

export async function deleteAnnouncement(id) {
  return supabase.from('announcements').delete().eq('id', id)
}
