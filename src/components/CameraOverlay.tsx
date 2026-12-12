import { useEffect, type RefObject } from 'react'
import { IconAlert, IconX } from './Icons'
import type { CameraState } from '../lib/useCamera'

type Props = {
  videoRef: RefObject<HTMLVideoElement>
  shutterRef: RefObject<HTMLButtonElement>
  state: CameraState
  error: string | null
  /** True while the close animation plays; the shutter is already inert. */
  leaving?: boolean
  onClose: () => void
  onCapture: () => void
}

/** Live camera preview and shutter. */
export function CameraOverlay({
  videoRef,
  shutterRef,
  state,
  error,
  leaving = false,
  onClose,
  onCapture
}: Props) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div className="camera" data-leaving={leaving || undefined}>
      {/* Hidden until the stream is actually playing (data-ready): before
          that, Safari paints the first frames small in the centre. */}
      <video
        ref={videoRef}
        className="camera-video"
        data-ready={state === 'ready' || undefined}
        playsInline
        muted
        autoPlay
      />

      <div className="camera-top">
        <button type="button" className="icon-button camera-close" onClick={onClose} aria-label="閉じる">
          <IconX size={19} />
        </button>
      </div>

      {state === 'error' ? (
        <div className="camera-notice" role="alert">
          <span className="camera-notice-icon" aria-hidden="true">
            <IconAlert size={22} />
          </span>
          <p>{error}</p>
          <button type="button" className="button-quiet camera-back" onClick={onClose}>
            戻る
          </button>
        </div>
      ) : (
        <button
          ref={shutterRef}
          type="button"
          className="camera-shutter"
          onClick={onCapture}
          disabled={state !== 'ready' || leaving}
          aria-label="撮影する"
        >
          <span className="camera-shutter-inner" />
        </button>
      )}

      {state === 'starting' && (
        <div className="camera-notice camera-starting" aria-hidden="true">
          <span className="spinner" />
          <p>カメラを準備しています</p>
        </div>
      )}
    </div>
  )
}
