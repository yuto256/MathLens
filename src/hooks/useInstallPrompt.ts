import { useCallback, useEffect, useRef, useState } from 'react'

export type InstallPrompt = {
  /** A native install prompt is available to trigger. */
  canPrompt: boolean
  /** Opens the native prompt; resolves once it is closed. */
  prompt: () => Promise<void>
  /** Registers a callback for a completed installation. */
  onInstalled: (callback: () => void) => () => void
}

/** Captures the browser's `beforeinstallprompt` event so it can be triggered later. */
export function useInstallPrompt(): InstallPrompt {
  const deferredRef = useRef<BeforeInstallPromptEvent | null>(null)
  const [canPrompt, setCanPrompt] = useState(false)

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault()
      deferredRef.current = event as BeforeInstallPromptEvent
      setCanPrompt(true)
    }
    const onInstalled = () => {
      deferredRef.current = null
      setCanPrompt(false)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const prompt = useCallback(async () => {
    const deferred = deferredRef.current
    if (!deferred) return
    deferredRef.current = null
    setCanPrompt(false)
    await deferred.prompt().catch(() => {})
  }, [])

  const onInstalled = useCallback((callback: () => void) => {
    window.addEventListener('appinstalled', callback, { once: true })
    return () => window.removeEventListener('appinstalled', callback)
  }, [])

  return { canPrompt, prompt, onInstalled }
}
