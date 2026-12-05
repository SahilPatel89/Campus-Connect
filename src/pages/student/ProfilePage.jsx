import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, Loader2, Save } from 'lucide-react'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { Card } from '../../components/common/Card'
import { PageHeader } from '../../components/common/PageHeader'
import { useAuth } from '../../context/useAuth'
import { INITIAL_COMMUNITIES } from '../../data/workspaceData'
import { supabase } from '../../lib/supabaseClient'
import {
  deriveInitials,
  getUserDisplayInfo,
  PROFILE_COLUMNS,
} from '../../lib/userDisplay'

export function ProfilePage() {
  const { user, profile, profileError, syncProfile } = useAuth()
  const {
    fullName,
    email,
    initials,
    department,
    academicYear,
    role,
    status,
    studentId,
    advisorName,
    bio,
  } = getUserDisplayInfo({
    user,
    profile,
    fallbackName: 'Campus Student',
  })

  const [formState, setFormState] = useState(() => ({
    fullName: profile?.full_name ?? '',
    department: profile?.department ?? 'General',
    academicYear: profile?.academic_year ?? 'Year 1',
    bio: profile?.bio ?? '',
  }))
  const [fetchedForUserId, setFetchedForUserId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const fetchingProfile = Boolean(user?.id) && fetchedForUserId !== user.id
  const joinedClubs = INITIAL_COMMUNITIES.filter((c) => c.joined)
  const isSuspended = status === 'suspended'

  // Fetch the authenticated student's own profile row from Supabase
  useEffect(() => {
    if (!user?.id) return undefined

    let isMounted = true
    const targetUserId = user.id

    supabase
      .from('profiles')
      .select(PROFILE_COLUMNS)
      .eq('id', targetUserId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!isMounted) return
        if (error) {
          setErrorMessage(error.message || 'Unable to load profile from Supabase.')
          return
        }
        setErrorMessage('')
        if (data) {
          syncProfile(data)
          setFormState({
            fullName: data.full_name ?? '',
            department: data.department ?? 'General',
            academicYear: data.academic_year ?? 'Year 1',
            bio: data.bio ?? '',
          })
        }
      })
      .catch((err) => {
        if (!isMounted) return
        setErrorMessage(err?.message || 'Unexpected error while loading profile.')
      })
      .finally(() => {
        if (isMounted) setFetchedForUserId(targetUserId)
      })

    return () => {
      isMounted = false
    }
  }, [user?.id, syncProfile])

  function handleReset() {
    setFormState({
      fullName: profile?.full_name ?? '',
      department: profile?.department ?? 'General',
      academicYear: profile?.academic_year ?? 'Year 1',
      bio: profile?.bio ?? '',
    })
    setErrorMessage('')
    setSuccessMessage('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    if (!user?.id) {
      setErrorMessage('You must be signed in to update your profile.')
      return
    }
    if (isSuspended) {
      setErrorMessage('Suspended accounts cannot modify profile data.')
      return
    }

    const trimmedName = formState.fullName.trim()
    const trimmedDepartment = formState.department.trim()
    const trimmedAcademicYear = formState.academicYear.trim()
    const trimmedBio = formState.bio.trim()

    if (!trimmedName || trimmedName.length > 120) {
      setErrorMessage('Full name must be between 1 and 120 characters.')
      return
    }
    if (!trimmedDepartment || trimmedDepartment.length > 80) {
      setErrorMessage('Course / Department must be between 1 and 80 characters.')
      return
    }
    if (!trimmedAcademicYear || trimmedAcademicYear.length > 40) {
      setErrorMessage('Year / Semester must be between 1 and 40 characters.')
      return
    }
    if (trimmedBio.length > 500) {
      setErrorMessage('Bio must be 500 characters or fewer.')
      return
    }

    const nextInitials = deriveInitials(trimmedName, email)

    setSaving(true)
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          full_name: trimmedName,
          avatar_initials: nextInitials,
          department: trimmedDepartment,
          academic_year: trimmedAcademicYear,
          bio: trimmedBio,
        })
        .eq('id', user.id)
        .select(PROFILE_COLUMNS)
        .single()

      if (error) {
        setErrorMessage(error.message || 'Unable to save profile updates.')
        return
      }

      syncProfile(data)
      setFormState({
        fullName: data.full_name ?? trimmedName,
        department: data.department ?? trimmedDepartment,
        academicYear: data.academic_year ?? trimmedAcademicYear,
        bio: data.bio ?? trimmedBio,
      })
      setSuccessMessage('Profile updated and synced with Supabase.')
    } catch (err) {
      setErrorMessage(err?.message || 'Unexpected error while saving profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Student Identity · Supabase"
        title="My Profile"
        description="View and update your campus identity, academic track, and bio."
        action={
          <Button variant="secondary" size="sm" to="/dashboard/settings">
            Manage Preferences
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-5">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#8B7CF6]/40 bg-[#8B7CF6]/18 font-mono text-xl font-bold text-[#BEB5FA]">
              {initials}
            </span>
            <div className="min-w-0">
              <h2 className="truncate font-display text-xl font-bold text-[#F1F3F8]">
                {fullName}
              </h2>
              <p className="truncate text-xs text-[#A3AEC2]">
                {email || 'No email on file'}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge tone="violet">{department}</Badge>
                <Badge tone="cyan">{academicYear}</Badge>
              </div>
            </div>
          </div>

          {bio && (
            <p className="mt-4 rounded-xl border border-slate-400/12 bg-[#141C2B] p-3.5 text-xs leading-relaxed text-[#A3AEC2]">
              {bio}
            </p>
          )}

          <div className="mt-6 space-y-3 border-t border-slate-400/12 pt-5 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-[#76839B]">Student ID</span>
              <span className="font-mono text-[#F1F3F8]">
                {studentId || 'Not assigned'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#76839B]">Academic Advisor</span>
              <span className="text-[#F1F3F8]">
                {advisorName || 'Not assigned'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#76839B]">Role</span>
              <span className="font-mono text-[#F1F3F8] capitalize">{role}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#76839B]">Account Status</span>
              <span className="font-mono text-[#F1F3F8] capitalize">
                {status}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#76839B]">Auth Sync</span>
              <span className="font-mono text-[#55B8C9]">
                {fetchingProfile
                  ? 'Syncing...'
                  : profileError
                    ? 'Sync Issue'
                    : 'Supabase Connected'}
              </span>
            </div>
          </div>
        </Card>

        <div className="space-y-6 lg:col-span-7">
          <Card className="p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
                  Edit Profile Details
                </h2>
                <p className="mt-1 text-xs text-[#A3AEC2]">
                  Changes are saved directly to your profile record under row-level security.
                </p>
              </div>
              {fetchingProfile && (
                <Loader2 className="h-4 w-4 animate-spin text-[#55B8C9]" />
              )}
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="profile-full-name"
                  className="mb-1.5 block text-xs font-medium text-[#A3AEC2]"
                >
                  Full Name
                </label>
                <input
                  id="profile-full-name"
                  type="text"
                  required
                  maxLength={120}
                  disabled={fetchingProfile || saving || isSuspended}
                  value={formState.fullName}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, fullName: e.target.value }))
                  }
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2.5 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none disabled:opacity-60"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-department"
                    className="mb-1.5 block text-xs font-medium text-[#A3AEC2]"
                  >
                    Course / Department
                  </label>
                  <input
                    id="profile-department"
                    type="text"
                    required
                    maxLength={80}
                    disabled={fetchingProfile || saving || isSuspended}
                    value={formState.department}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        department: e.target.value,
                      }))
                    }
                    placeholder="e.g. B.Tech CSE"
                    className="w-full rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2.5 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none disabled:opacity-60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-academic-year"
                    className="mb-1.5 block text-xs font-medium text-[#A3AEC2]"
                  >
                    Year / Semester
                  </label>
                  <input
                    id="profile-academic-year"
                    type="text"
                    required
                    maxLength={40}
                    disabled={fetchingProfile || saving || isSuspended}
                    value={formState.academicYear}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        academicYear: e.target.value,
                      }))
                    }
                    placeholder="e.g. Year 3 · Sem 5"
                    className="w-full rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2.5 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="profile-bio"
                    className="block text-xs font-medium text-[#A3AEC2]"
                  >
                    Bio
                  </label>
                  <span className="font-mono text-[11px] text-[#76839B]">
                    {formState.bio.length}/500
                  </span>
                </div>
                <textarea
                  id="profile-bio"
                  rows={3}
                  maxLength={500}
                  disabled={fetchingProfile || saving || isSuspended}
                  value={formState.bio}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, bio: e.target.value }))
                  }
                  placeholder="Share your academic interests, projects, or campus societies..."
                  className="w-full rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2.5 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none disabled:opacity-60"
                />
              </div>

              {(errorMessage || profileError || isSuspended) && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-[#F87171]/35 bg-[#F87171]/10 px-3.5 py-2.5 text-xs text-[#FCA5A5]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    {errorMessage ||
                      profileError ||
                      'Suspended accounts cannot modify profile data.'}
                  </span>
                </div>
              )}

              {successMessage && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-xl border border-[#55B8C9]/35 bg-[#55B8C9]/10 px-3.5 py-2.5 text-xs text-[#A3AEC2]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#55B8C9]" />
                  <span className="text-[#F1F3F8]">{successMessage}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={fetchingProfile || saving}
                  onClick={handleReset}
                >
                  Reset
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={fetchingProfile || saving || isSuspended}
                >
                  <Save className="h-3.5 w-3.5" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </Card>

          <Card className="p-6">
            <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
              Active Club Memberships
            </h2>
            <p className="mt-1 text-xs text-[#A3AEC2]">
              Societies synchronized with your campus feed and event calendar
            </p>

            <div className="mt-4 space-y-3">
              {joinedClubs.map((club) => (
                <div
                  key={club.id}
                  className="flex items-center justify-between rounded-xl border border-slate-400/12 bg-[#141C2B] p-4"
                >
                  <div>
                    <div className="text-sm font-medium text-[#F1F3F8]">
                      {club.name}
                    </div>
                    <div className="text-xs text-[#A3AEC2]">{club.category}</div>
                  </div>
                  <Badge tone="cyan">{club.nextMeet}</Badge>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-xl border border-slate-400/12 bg-[#141C2B] p-4 text-xs text-[#A3AEC2]">
              Club memberships above reflect sample preview data until live
              Postgres community tables are connected.
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
