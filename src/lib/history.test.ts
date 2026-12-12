import { beforeEach, describe, expect, it } from 'vitest'
import { HISTORY_LIMIT, loadHistory, newHistoryEntry, saveHistory } from './history'
import { STORAGE_KEYS } from './storage'

const valid = { id: 'a', createdAt: 1, expressions: ['x'] }

beforeEach(() => localStorage.clear())

describe('history storage', () => {
  it('round-trips entries, newest first', () => {
    const first = newHistoryEntry(['x'])
    const second = newHistoryEntry(['y'])
    expect(second.id).not.toBe(first.id)
    saveHistory([second, first])
    expect(loadHistory().map((entry) => entry.id)).toEqual([second.id, first.id])
  })

  it('caps what is written to HISTORY_LIMIT (latest + 5 shown in history)', () => {
    expect(HISTORY_LIMIT).toBe(6)
    saveHistory(Array.from({ length: HISTORY_LIMIT + 3 }, (_, index) => ({ ...valid, id: String(index) })))
    expect(loadHistory()).toHaveLength(HISTORY_LIMIT)
  })

  it('discards malformed entries and corrupt JSON', () => {
    localStorage.setItem(
      STORAGE_KEYS.history,
      JSON.stringify([valid, { id: 'b' }, null, { ...valid, expressions: [1] }])
    )
    expect(loadHistory()).toEqual([valid])

    localStorage.setItem(STORAGE_KEYS.history, '{not json')
    expect(loadHistory()).toEqual([])

    localStorage.setItem(STORAGE_KEYS.history, '{"entries":[]}')
    expect(loadHistory()).toEqual([])
  })

  it('makes every entry id unique within the same millisecond', () => {
    const ids = new Set(Array.from({ length: 200 }, () => newHistoryEntry(['x']).id))
    expect(ids.size).toBe(200)
  })
})
