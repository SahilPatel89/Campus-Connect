import { useContext } from 'react'
import { GroupsContext } from './groupsStore'

export function useGroups() {
  const ctx = useContext(GroupsContext)
  if (!ctx) {
    throw new Error('useGroups must be used within a GroupsProvider')
  }
  return ctx
}
