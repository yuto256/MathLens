const KEY = 'mathlens.apiKey'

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
