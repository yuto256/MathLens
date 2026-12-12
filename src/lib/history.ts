import { readJson, STORAGE_KEYS, writeJson } from './storage'

/** One recognition result: one photo, one or more LaTeX expressions. */
export type HistoryEntry = {
  id: string
  createdAt: number
  expressions: string[]
}

/**
 * How many results are kept (newest first): the newest is shown on its own,
 * so the history panel below it lists at most HISTORY_LIMIT - 1 = 5 entries.
 */
export const HISTORY_LIMIT = 6

let idCounter = 0

export function newHistoryEntry(expressions: string[]): HistoryEntry {
  idCounter += 1
  return {
    id: `${Date.now().toString(36)}-${idCounter.toString(36)}`,
    createdAt: Date.now(),
    expressions
  }
}

function isEntry(value: unknown): value is HistoryEntry {
  const entry = value as Partial<HistoryEntry> | null
  return (
    !!entry &&
    typeof entry.id === 'string' &&
    typeof entry.createdAt === 'number' &&
    Array.isArray(entry.expressions) &&
    entry.expressions.every((expression) => typeof expression === 'string')
  )
}

export function loadHistory(): HistoryEntry[] {
  const stored = readJson<unknown>(STORAGE_KEYS.history, [])
  if (!Array.isArray(stored)) return []
  return stored.filter(isEntry).slice(0, HISTORY_LIMIT)
}

export function saveHistory(entries: HistoryEntry[]): void {
  writeJson(STORAGE_KEYS.history, entries.slice(0, HISTORY_LIMIT))
}
