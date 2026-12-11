import { readString, STORAGE_KEYS, writeString } from './storage'

const DISMISSED = '1'

export type Platform = 'ios' | 'android' | 'desktop'

export function loadInstallDismissed(): boolean {
  return readString(STORAGE_KEYS.installDismissed) === DISMISSED
}

export function saveInstallDismissed(): void {
  writeString(STORAGE_KEYS.installDismissed, DISMISSED)
}

/** True when the app already runs from the home screen (installed PWA). */
export function isStandalone(): boolean {
  const navigatorWithStandalone = navigator as Navigator & { standalone?: boolean }
  return (
    matchMedia('(display-mode: standalone)').matches || navigatorWithStandalone.standalone === true
  )
}

export function detectPlatform(): Platform {
  const ua = navigator.userAgent
  if (/iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) {
    return 'ios'
  }
  if (/Android/.test(ua)) return 'android'
  return 'desktop'
}
