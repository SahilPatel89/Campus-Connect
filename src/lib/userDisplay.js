export const PROFILE_COLUMNS =
  'id, student_id, full_name, email, avatar_initials, avatar_url, department, academic_year, advisor_name, bio, role, status'

/**
 * Derive 1-2 character uppercase initials from a user's full name,
 * falling back to their email address if no name is available.
 */
export function deriveInitials(name, email) {
  const trimmedName = typeof name === 'string' ? name.trim() : ''
  if (trimmedName) {
    const parts = trimmedName.split(/\s+/).filter(Boolean)
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    }
    return parts[0].slice(0, 2).toUpperCase()
  }

  const trimmedEmail = typeof email === 'string' ? email.trim() : ''
  if (trimmedEmail) {
    const localPart = trimmedEmail.split('@')[0] || trimmedEmail
    return localPart.slice(0, 2).toUpperCase()
  }

  return 'CC'
}

/**
 * Resolve consistent display fields for the authenticated user from
 * Supabase `profiles` first, falling back to authenticated email.
 */
export function getUserDisplayInfo({
  user,
  profile,
  fallbackName = 'Campus Member',
} = {}) {
  const email = profile?.email || user?.email || ''
  const profileName = profile?.full_name?.trim() || ''
  const fullName = profileName || email || fallbackName
  const firstName = profileName
    ? profileName.split(/\s+/)[0]
    : email || fallbackName

  const initials = deriveInitials(profileName, email)
  const department = profile?.department || 'General'
  const academicYear = profile?.academic_year || 'Year 1'
  const role = profile?.role || 'student'
  const status = profile?.status || 'active'
  const studentId = profile?.student_id || ''
  const advisorName = profile?.advisor_name || ''
  const bio = profile?.bio || ''

  return {
    fullName,
    firstName,
    email,
    initials,
    department,
    academicYear,
    role,
    status,
    studentId,
    advisorName,
    bio,
  }
}
