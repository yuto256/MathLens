const KEY = 'mathlens.apiKey'
const HISTORY = 'mathlens.history'
const INSTALL_DISMISSED = 'mathlens.installDismissed'

export type HistoryEntry = {
  id: string
  ts: number
  expressions: string[]
}

export const MAX_HISTORY = 6

function read<T>(name: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(name)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(name: string, value: unknown): void {
  try {
    localStorage.setItem(name, JSON.stringify(value))
  } catch {
    /* storage unavailable */
  }
}

export function loadApiKey(): string | null {
  try {
    return localStorage.getItem(KEY) || null
  } catch {
    return null
  }
}

export function saveApiKey(key: string): void {
  try {
    localStorage.setItem(KEY, key)
  } catch {
    /* storage unavailable */
  }
}

export function clearApiKey(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* storage unavailable */
  }
}

export function loadHistory(): HistoryEntry[] {
  const list = read<HistoryEntry[]>(HISTORY, [])
  return Array.isArray(list) ? list.filter((e) => e && Array.isArray(e.expressions)) : []
}

export function saveHistory(entries: HistoryEntry[]): void {
  write(HISTORY, entries.slice(0, MAX_HISTORY))
}

export function loadInstallDismissed(): boolean {
  try {
    return localStorage.getItem(INSTALL_DISMISSED) === '1'
  } catch {
    return false
  }
}

export function saveInstallDismissed(): void {
  try {
    localStorage.setItem(INSTALL_DISMISSED, '1')
  } catch {
    /* storage unavailable */
  }
}
