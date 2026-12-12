import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiKeySheet } from './components/ApiKeySheet'
import { CameraOverlay } from './components/CameraOverlay'
import { Home } from './components/Home'
import { InstallGate } from './components/InstallGate'
import { ProcessingWave, type WaveSource } from './components/ProcessingWave'
import { UndoToast } from './components/UndoToast'
import { useInstallPrompt } from './hooks/useInstallPrompt'
import { clearApiKey, loadApiKey, saveApiKey } from './lib/apiKey'
import {
  detectPlatform,
  isStandalone,
  loadInstallDismissed,
  saveInstallDismissed
} from './lib/install'
import { captureFrame } from './lib/photo'
import { useCamera } from './lib/useCamera'
import type { HistoryEntry } from './lib/history'
import { useHistory } from './lib/useHistory'
import { useMediaQuery } from './lib/useMediaQuery'
import { useRecognition } from './lib/useRecognition'

/** Matches the .camera[data-leaving] exit animation in camera.css. */
const CAMERA_EXIT_MS = 240

function initialApiKey(): string | null {
  try {
    return loadApiKey()
  } catch {
    return null
  }
}

export default function App() {
  const [showInstallGate, setShowInstallGate] = useState(
    () => !isStandalone() && !loadInstallDismissed()
  )

  const [apiKey, setApiKey] = useState<string | null>(initialApiKey)
  // The key is required, so a missing one opens the sheet as soon as the gate is passed.
  // Dismissing that sheet leaves the sheet closed (the person chose to just look first).
  const [apiKeySheet, setApiKeySheet] = useState<'first' | 'change' | null>(
    () => (initialApiKey() ? null : 'first')
  )
  const prompt = useInstallPrompt()

  const openApiKeySheet = useCallback(() => {
    setApiKeySheet(apiKey ? 'change' : 'first')
  }, [apiKey])

  const history = useHistory()
  const recognition = useRecognition({
    onSuccess: history.add,
    onAuthError: () => {
      clearApiKey()
      setApiKey(null)
      setApiKeySheet('first')
    }
  })

  const [undoEntry, setUndoEntry] = useState<HistoryEntry | null>(null)

  const removeEntry = useCallback(
    (id: string) => {
      const entry = history.entries.find((item) => item.id === id)
      if (!entry) return
      history.remove(id)
      setUndoEntry(entry)
    },
    [history]
  )

  const dismissUndo = useCallback(() => setUndoEntry(null), [])

  const undoRemove = useCallback(() => {
    if (!undoEntry) return
    history.restore(undoEntry)
    setUndoEntry(null)
  }, [history, undoEntry])

  // The camera closes through a short fade: 'closing' keeps it mounted
  // (and the stream alive) until the exit animation has played, while a
  // capture skips straight to 'closed' because the wave takes over.
  const [cameraPhase, setCameraPhase] = useState<'closed' | 'open' | 'closing'>('closed')
  const cameraPhaseRef = useRef(cameraPhase)
  const cameraCloseTimer = useRef<number | null>(null)
  const setCameraPhaseBoth = useCallback((phase: typeof cameraPhase) => {
    cameraPhaseRef.current = phase
    setCameraPhase(phase)
  }, [])
  const clearCameraCloseTimer = useCallback(() => {
    if (cameraCloseTimer.current !== null) {
      window.clearTimeout(cameraCloseTimer.current)
      cameraCloseTimer.current = null
    }
  }, [])
  const openCamera = useCallback(() => {
    clearCameraCloseTimer()
    setCameraPhaseBoth('open')
  }, [clearCameraCloseTimer, setCameraPhaseBoth])
  const closeCamera = useCallback(() => {
    if (cameraPhaseRef.current !== 'open') return
    setCameraPhaseBoth('closing')
    clearCameraCloseTimer()
    cameraCloseTimer.current = window.setTimeout(() => setCameraPhaseBoth('closed'), CAMERA_EXIT_MS)
  }, [clearCameraCloseTimer, setCameraPhaseBoth])
  useEffect(() => clearCameraCloseTimer, [clearCameraCloseTimer])
  const camera = useCamera(cameraPhase !== 'closed')
  const shutterRef = useRef<HTMLButtonElement>(null)
  const [waveSource, setWaveSource] = useState<WaveSource | null>(null)
  const isWide = useMediaQuery('(min-width: 768px)')
  const isDark = useMediaQuery('(prefers-color-scheme: dark)')

  const capture = useCallback(() => {
    if (!apiKey) {
      setApiKeySheet('first')
      return
    }
    const photo = captureFrame(camera.videoRef.current)
    if (!photo) return

    const rect = shutterRef.current?.getBoundingClientRect()
    setWaveSource(
      rect ? { x: rect.left, y: rect.top, w: rect.width, h: rect.height } : null
    )
    // The captured frame becomes the first view of the shutter-to-processing wave.
    void recognition.start(photo, apiKey)
    clearCameraCloseTimer()
    setCameraPhaseBoth('closed')
  }, [apiKey, camera.videoRef, recognition, clearCameraCloseTimer, setCameraPhaseBoth])

  if (showInstallGate) {
    const skip = () => {
      saveInstallDismissed()
      setShowInstallGate(false)
    }
    return (
      <InstallGate
        platform={detectPlatform()}
        canPromptInstall={prompt.canPrompt}
        onInstall={() => {
          saveInstallDismissed()
          void prompt.prompt()
          setShowInstallGate(false)
        }}
        onSkip={skip}
      />
    )
  }

  const [latest, ...older] = history.entries

  return (
    <div className="app">
      <Home
        latest={latest ?? null}
        history={older}
        error={recognition.error}
        apiKeySet={!!apiKey}
        onDismissError={recognition.dismissError}
        onRemove={removeEntry}
        onRead={() => {
          if (!apiKey) {
            setApiKeySheet('first')
            return
          }
          openCamera()
        }}
        onOpenApiKey={openApiKeySheet}
      />

      {cameraPhase !== 'closed' && (
        <CameraOverlay
          videoRef={camera.videoRef}
          shutterRef={shutterRef}
          state={camera.state}
          error={camera.error}
          leaving={cameraPhase === 'closing'}
          onClose={closeCamera}
          onCapture={capture}
        />
      )}

      {recognition.photo && (
        <ProcessingWave
          photo={recognition.photo}
          source={waveSource}
          type={isWide ? 'center' : 'vertical'}
          palette={isDark ? '#e58a51' : '#b14a22'}
          onCancel={recognition.cancel}
          leaving={recognition.leaving}
          onLeft={recognition.finishLeave}
        />
      )}

      {undoEntry && (
        <UndoToast
          key={undoEntry.id}
          message="履歴を削除しました"
          actionLabel="元に戻す"
          onAction={undoRemove}
          onDismiss={dismissUndo}
        />
      )}

      {apiKeySheet && (
        <ApiKeySheet
          mode={apiKeySheet}
          initialKey={apiKey ?? ''}
          onSave={(key) => {
            saveApiKey(key)
            setApiKey(key)
            setApiKeySheet(null)
          }}
          onClose={() => setApiKeySheet(null)}
        />
      )}
    </div>
  )
}
