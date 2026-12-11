import { readString, remove, STORAGE_KEYS, writeString } from './storage'

export const API_KEY_STUDIO_URL = 'https://aistudio.google.com/apikey'

export function loadApiKey(): string | null {
  return readString(STORAGE_KEYS.apiKey)
}

export function saveApiKey(key: string): void {
  writeString(STORAGE_KEYS.apiKey, key)
}

export function clearApiKey(): void {
  remove(STORAGE_KEYS.apiKey)
}
