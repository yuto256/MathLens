import { useCallback, useRef, useState } from 'react'
import { ApiKeySheet } from './components/ApiKeySheet'
import { CameraOverlay } from './components/CameraOverlay'
import { Home } from './components/Home'
import { InstallGate } from './components/InstallGate'
import { Processing } from './components/Processing'
import { useInstallPrompt } from './hooks/useInstallPrompt'
import { DistortionWave } from 'distortion-waves'
import { clearApiKey, loadApiKey, saveApiKey } from './lib/apiKey'
import {
  detectPlatform,
  isStandalone,
  loadInstallDismissed,
  saveInstallDismissed
} from './lib/install'
import { captureFrame } from './lib/photo'
import { useCamera } from './lib/useCamera'
import { useHistory } from './lib/useHistory'
import { useMediaQuery } from './lib/useMediaQuery'
import { useRecognition } from './lib/useRecognition'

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

  const [cameraOpen, setCameraOpen] = useState(false)
  const camera = useCamera(cameraOpen)
  const waveSourceRef = useRef<HTMLButtonElement>(null)
  const isWide = useMediaQuery('(min-width: 768px)')
  const isDark = useMediaQuery('(prefers-color-scheme: dark)')

  const capture = useCallback(() => {
    if (!apiKey) {
      setApiKeySheet('first')
      return
    }
    const photo = captureFrame(camera.videoRef.current)
    if (!photo) return
    // Show the loading screen first, then release the camera behind it.
    void recognition.start(photo, apiKey)
    setCameraOpen(false)
  }, [apiKey, camera.videoRef, recognition])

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
      <DistortionWave
        className="app-wave"
        revealed={cameraOpen}
        source={waveSourceRef}
        type={isWide ? 'center' : 'vertical'}
        palette={isDark ? '#d8a35f' : '#8a5a22'}
        revealedContent={
          <CameraOverlay
            videoRef={camera.videoRef}
            state={camera.state}
            error={camera.error}
            onClose={() => setCameraOpen(false)}
            onCapture={capture}
          />
        }
        overlay={
          recognition.photo ? (
            <Processing photo={recognition.photo} onCancel={recognition.cancel} />
          ) : null
        }
      >
        <Home
          ref={waveSourceRef}
          latest={latest ?? null}
          history={older}
          error={recognition.error}
          onDismissError={recognition.dismissError}
          onRemove={history.remove}
          onRead={() => setCameraOpen(true)}
          onOpenApiKey={openApiKeySheet}
        />
      </DistortionWave>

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
