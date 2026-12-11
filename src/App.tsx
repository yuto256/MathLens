import { useEffect, useRef, useState } from 'react'
import { DistortionWave } from 'distortion-waves'
import { InstallGate } from './components/InstallGate'
import { ApiKeyModal } from './components/ApiKeyModal'
import { Home } from './components/Home'
import { CameraOverlay } from './components/CameraOverlay'
import { Processing } from './components/Processing'
import { FormulaChip } from './components/Formula'
import { IconAperture, IconX } from './components/Icons'
import { captureFrame } from './lib/capture'
import { recognize, ApiKeyError } from './lib/gemini'
import {
  clearApiKey,
  loadApiKey,
  loadHistory,
  loadInstallDismissed,
  MAX_HISTORY,
  saveApiKey,
  saveHistory,
  saveInstallDismissed,
  type HistoryEntry
} from './lib/settings'

function isStandalone(): boolean {
  return (
    matchMedia('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true
  )
}

function isIOS(): boolean {
  return (
    /iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  )
}

function needsInstallGate(): boolean {
  return !isStandalone() && !loadInstallDismissed()
}

type Pending = { photo: string; controller: AbortController }

export default function App() {
  const [installGate, setInstallGate] = useState(needsInstallGate)
  const [canInstall, setCanInstall] = useState(false)
  const installPromptRef = useRef<{ prompt: () => Promise<void> } | null>(null)

  const [apiKey, setApiKey] = useState<string | null>(loadApiKey)
  const [keyModal, setKeyModal] = useState<'change' | null>(null)

  const [cameraVisible, setCameraVisible] = useState(false)
  const [pending, setPending] = useState<Pending | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>(loadHistory)

  const [waveType, setWaveType] = useState<'vertical' | 'center'>(
    matchMedia('(min-width: 768px)').matches ? 'center' : 'vertical'
  )

  const videoRef = useRef<HTMLVideoElement>(null)
  const readRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault()
      installPromptRef.current = e as unknown as { prompt: () => Promise<void> }
      setCanInstall(true)
    }
    const onInstalled = () => {
      saveInstallDismissed()
      setInstallGate(false)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  useEffect(() => {
    const mq = matchMedia('(min-width: 768px)')
    const apply = () => setWaveType(mq.matches ? 'center' : 'vertical')
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [])

  const closeInstallGate = () => {
    saveInstallDismissed()
    setInstallGate(false)
  }

  const capture = async () => {
    const shot = captureFrame(videoRef.current)
    if (!shot) return
    setCameraVisible(false)
    const controller = new AbortController()
    setPending({ photo: shot, controller })
    try {
      const expressions = await recognize(shot, apiKey!, controller.signal)
      const entry: HistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        ts: Date.now(),
        expressions
      }
      const next = [entry, ...history].slice(0, MAX_HISTORY)
      setHistory(next)
      saveHistory(next)
      setPending(null)
    } catch (e) {
      setPending(null)
      if (controller.signal.aborted) return
      if (e instanceof ApiKeyError) {
        clearApiKey()
        setApiKey(null)
        setKeyModal(null)
        return
      }
      setError((e as Error).message)
    }
  }

  const cancelPending = () => {
    pending?.controller.abort()
    setPending(null)
  }

  const removeEntry = (id: string) => {
    const next = history.filter((h) => h.id !== id)
    setHistory(next)
    saveHistory(next)
  }

  if (installGate) {
    return (
      <InstallGate
        canInstall={canInstall}
        isIOS={isIOS()}
        onInstall={() => {
          installPromptRef.current?.prompt().catch(() => {})
          closeInstallGate()
        }}
        onSkip={closeInstallGate}
      />
    )
  }

  const latest = history[0] ?? null
  const rest = history.slice(1, 6)

  const top = pending ? (
    <Processing photo={pending.photo} onCancel={cancelPending} />
  ) : error ? (
    <div className="top-error">
      <p>{error}</p>
      <button className="icon-button" onClick={() => setError(null)} aria-label="閉じる">
        <IconX />
      </button>
    </div>
  ) : latest ? (
    latest.expressions.map((latex, i) => <FormulaChip key={i} latex={latex} />)
  ) : (
    <div className="top-empty">
      <IconAperture />
    </div>
  )

  return (
    <div className="app">
      <DistortionWave
        revealed={cameraVisible}
        source={readRef}
        type={waveType}
        palette="#9a6b2f"
        revealedContent={
          <CameraOverlay
            active={cameraVisible}
            videoRef={videoRef}
            onClose={() => setCameraVisible(false)}
            onCapture={capture}
          />
        }
        style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}
      >
        <Home
          top={top}
          history={rest}
          onRemove={removeEntry}
          onRead={() => {
            if (apiKey) setCameraVisible(true)
          }}
          onKey={() => setKeyModal('change')}
          readRef={readRef}
        />
      </DistortionWave>
      {(!apiKey || keyModal === 'change') && (
        <ApiKeyModal
          mode={apiKey ? 'change' : 'register'}
          onClose={() => setKeyModal(null)}
          onSave={(key) => {
            saveApiKey(key)
            setApiKey(key)
            setKeyModal(null)
          }}
        />
      )}
    </div>
  )
}
