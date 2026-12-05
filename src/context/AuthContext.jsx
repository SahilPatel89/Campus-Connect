import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { PROFILE_COLUMNS } from '../lib/userDisplay'
import { AuthContext } from './authStore'

async function queryOwnProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', userId)
    .maybeSingle()

  if (error) {
    return { profile: null, error: error.message }
  }
  return { profile: data ?? null, error: null }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [sessionReady, setSessionReady] = useState(false)
  const [profileState, setProfileState] = useState({
    userId: null,
    profile: null,
    error: null,
  })

  const user = session?.user ?? null
  const userId = user?.id ?? null

  // Hydrate initial session and subscribe to auth state changes
  useEffect(() => {
    let isMounted = true

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!isMounted) return
        setSession(data?.session ?? null)
        setSessionReady(true)
      })
      .catch(() => {
        if (!isMounted) return
        setSession(null)
        setSessionReady(true)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return
      setSession(nextSession ?? null)
      setSessionReady(true)
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  // Fetch own profile whenever the authenticated user changes
  useEffect(() => {
    if (!userId) return undefined

    let isMounted = true
    queryOwnProfile(userId)
      .then(({ profile, error }) => {
        if (!isMounted) return
        setProfileState({ userId, profile, error })
      })
      .catch((err) => {
        if (!isMounted) return
        setProfileState({
          userId,
          profile: null,
          error: err?.message ?? 'Failed to load profile',
        })
      })

    return () => {
      isMounted = false
    }
  }, [userId])

  const signUp = useCallback(async ({ fullName, email, password, role }) => {
    return supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          requested_role: role,
        },
      },
    })
  }, [])

  const signIn = useCallback(async ({ email, password }) => {
    return supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
  }, [])

  const signOut = useCallback(async () => {
    const result = await supabase.auth.signOut()
    if (!result.error) {
      setSession(null)
      setProfileState({ userId: null, profile: null, error: null })
    }
    return result
  }, [])

  const refreshProfile = useCallback(async () => {
    if (!userId) {
      setProfileState({ userId: null, profile: null, error: null })
      return null
    }
    const { profile, error } = await queryOwnProfile(userId)
    setProfileState({ userId, profile, error })
    return profile
  }, [userId])

  const syncProfile = useCallback(
    (nextProfile) => {
      if (!userId || !nextProfile || nextProfile.id !== userId) return
      setProfileState({ userId, profile: nextProfile, error: null })
    },
    [userId],
  )

  const activeProfile =
    userId && profileState.userId === userId ? profileState.profile : null
  const activeProfileError =
    userId && profileState.userId === userId ? profileState.error : null
  const loading =
    !sessionReady || (Boolean(userId) && profileState.userId !== userId)

  const value = useMemo(
    () => ({
      session,
      user,
      profile: activeProfile,
      profileError: activeProfileError,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: activeProfile?.role === 'admin',
      signUp,
      signIn,
      signOut,
      refreshProfile,
      syncProfile,
    }),
    [
      session,
      user,
      activeProfile,
      activeProfileError,
      loading,
      signUp,
      signIn,
      signOut,
      refreshProfile,
      syncProfile,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
