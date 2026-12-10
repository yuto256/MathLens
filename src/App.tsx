import { useEffect, useRef, useState } from 'react'
import { DistortionWave } from 'distortion-waves'
import { Setup } from './components/Setup'
import { CameraView } from './components/CameraView'
import { ResultView } from './components/ResultView'
import { Shutter } from './components/Shutter'
import { captureFrame } from './lib/capture'
import { recognize, ApiKeyError } from './lib/gemini'
import { loadApiKey, saveApiKey, clearApiKey } from './lib/settings'

export default function App() {
  const [apiKey, setApiKey] = useState<string | null>(loadApiKey)
  const [revealed, setRevealed] = useState(false)
  const [cameraActive, setCameraActive] = useState(true)
  const [latex, setLatex] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const shutterRef = useRef<HTMLButtonElement>(null)

  // TODO(remove): temporary demo hook
  useEffect(() => {
    const demo = new URLSearchParams(location.search).get('demo')
    if (demo !== null) {
      setCameraActive(false)
      setRevealed(true)
      setLatex(demo || 'f(x) = \\int_{-\\infty}^{\\infty} e^{-x^2} \\, dx = \\sqrt{\\pi}')
    }
  }, [])

  if (!apiKey) {
    return (
      <Setup
        onDone={(key) => {
          saveApiKey(key)
          setApiKey(key)
        }}
      />
    )
  }

  const capture = async () => {
    if (revealed) {
      setLatex(null)
      setError(null)
      setRevealed(false)
      setCameraActive(true)
      return
    }

    const shot = captureFrame(videoRef.current)
    if (!shot) return
    setCameraActive(false)
    setLatex(null)
    setError(null)
    setRevealed(true)

    try {
      setLatex(await recognize(shot, apiKey))
    } catch (e) {
      if (e instanceof ApiKeyError) {
        clearApiKey()
        setApiKey(null)
        setRevealed(false)
        setCameraActive(true)
        return
      }
      setError((e as Error).message)
    }
  }

  return (
    <div className="app">
      <DistortionWave
        revealed={revealed}
        source={shutterRef}
        type="vertical"
        palette="#9a6b2f"
        revealedContent={<ResultView latex={latex} error={error} />}
        overlay={<Shutter ref={shutterRef} onCapture={capture} ready={!revealed} />}
        style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}
      >
        <CameraView active={cameraActive && !revealed} videoRef={videoRef} />
      </DistortionWave>
    </div>
  )
}
