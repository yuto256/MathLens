import type { RefObject } from 'react'
import { IconShutter, IconX } from './Icons'
import type { CameraState } from '../lib/useCamera'

type Props = {
  videoRef: RefObject<HTMLVideoElement>
  state: CameraState
  error: string | null
  onClose: () => void
  onCapture: () => void
}

/** The revealed view of the wave: live camera preview and shutter. */
export function CameraOverlay({ videoRef, state, error, onClose, onCapture }: Props) {
  return (
    <div className="camera">
      <video ref={videoRef} className="camera-video" playsInline muted autoPlay />

      <div className="camera-guide" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <p className="camera-hint">数式を枠に収めてください</p>

      <button type="button" className="icon-button camera-close" onClick={onClose} aria-label="閉じる">
        <IconX size={20} />
      </button>

      {state === 'error' ? (
        <div className="camera-notice" role="alert">
          <p>{error}</p>
          <button type="button" className="button-quiet" onClick={onClose}>
            戻る
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="camera-shutter"
          onClick={onCapture}
          disabled={state !== 'ready'}
          aria-label="撮影する"
        >
          <IconShutter size={34} />
        </button>
      )}

      {state === 'starting' && (
        <div className="camera-notice" aria-hidden="true">
          <span className="spinner" />
        </div>
      )}
    </div>
  )
}
