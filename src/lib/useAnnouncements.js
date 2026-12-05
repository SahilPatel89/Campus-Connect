import { useCallback, useEffect, useState } from 'react'
import { fetchAnnouncements } from './announcementsApi'

export function useAnnouncements({ userId, includeUnpublished = false }) {
  const [announcements, setAnnouncements] = useState([])
  const [loadedKey, setLoadedKey] = useState(null)
  const [refreshing, setRefreshing] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const targetKey = userId ? `${userId}:${includeUnpublished}` : null
  const loading = Boolean(targetKey) && (loadedKey !== targetKey || refreshing)

  useEffect(() => {
    if (!targetKey) return undefined

    let isMounted = true
    fetchAnnouncements({ includeUnpublished })
      .then(({ data, error }) => {
        if (!isMounted) return
        if (error) {
          setErrorMessage(
            error.message || 'Unable to load announcements from Supabase.',
          )
          return
        }
        setErrorMessage('')
        setAnnouncements(data ?? [])
      })
      .catch((err) => {
        if (!isMounted) return
        setErrorMessage(
          err?.message || 'Unexpected error while loading announcements.',
        )
      })
      .finally(() => {
        if (isMounted) setLoadedKey(targetKey)
      })

    return () => {
      isMounted = false
    }
  }, [targetKey, includeUnpublished])

  const refresh = useCallback(async () => {
    setRefreshing(true)
    setErrorMessage('')
    try {
      const { data, error } = await fetchAnnouncements({ includeUnpublished })
      if (error) {
        setErrorMessage(
          error.message || 'Unable to load announcements from Supabase.',
        )
        return
      }
      setAnnouncements(data ?? [])
    } catch (err) {
      setErrorMessage(
        err?.message || 'Unexpected error while loading announcements.',
      )
    } finally {
      setRefreshing(false)
    }
  }, [includeUnpublished])

  return {
    announcements,
    setAnnouncements,
    loading,
    errorMessage,
    setErrorMessage,
    refresh,
  }
}
