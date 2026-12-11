/**
 * Thin, failure-tolerant wrapper over localStorage.
 * Private browsing and quota errors simply make reads fall back and writes no-ops.
 */

export const STORAGE_KEYS = {
  apiKey: 'mathlens.apiKey',
  history: 'mathlens.history',
  installDismissed: 'mathlens.installDismissed'
} as const

export function readString(key: string): string | null {
  try {
    return localStorage.getItem(key) || null
  } catch {
    return null
  }
}

export function writeString(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* storage unavailable */
  }
}

export function remove(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    /* storage unavailable */
  }
}

export function readJson<T>(key: string, fallback: T): T {
  const raw = readString(key)
  if (raw === null) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable */
  }
}
