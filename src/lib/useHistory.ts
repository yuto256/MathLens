import { useCallback, useState } from 'react'
import {
  HISTORY_LIMIT,
  loadHistory,
  newHistoryEntry,
  saveHistory,
  type HistoryEntry
} from './history'

export type History = {
  entries: HistoryEntry[]
  add: (expressions: string[]) => void
  remove: (id: string) => void
  restore: (entry: HistoryEntry) => void
  clear: () => void
}

/**
 * The recent recognitions, newest first, persisted to localStorage.
 * State updates are functional so rapid captures never overwrite each other.
 */
export function useHistory(): History {
  const [entries, setEntries] = useState<HistoryEntry[]>(loadHistory)

  const commit = useCallback((update: (current: HistoryEntry[]) => HistoryEntry[]) => {
    setEntries((current) => {
      const next = update(current).slice(0, HISTORY_LIMIT)
      saveHistory(next)
      return next
    })
  }, [])

  const add = useCallback(
    (expressions: string[]) => commit((current) => [newHistoryEntry(expressions), ...current]),
    [commit]
  )

  const remove = useCallback(
    (id: string) => commit((current) => current.filter((entry) => entry.id !== id)),
    [commit]
  )

  const restore = useCallback(
    (entry: HistoryEntry) =>
      commit((current) => {
        if (current.some((item) => item.id === entry.id)) return current
        return [...current, entry].sort((a, b) => b.createdAt - a.createdAt)
      }),
    [commit]
  )

  const clear = useCallback(() => commit(() => []), [commit])

  return { entries, add, remove, restore, clear }
}
