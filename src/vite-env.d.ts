/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

declare module '*.txt?raw' {
  const content: string
  export default content
}

/** `beforeinstallprompt`: Chromium-only, not in the standard DOM types. */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
}
