import { useEffect, type RefObject } from 'react'
import { IconShutter, IconX } from './Icons'

type Props = {
  active: boolean
  videoRef: RefObject<HTMLVideoElement>
  onClose: () => void
  onCapture: () => void
}

export function CameraOverlay({ active, videoRef, onClose, onCapture }: Props) {
  useEffect(() => {
    if (!active) return
    let stream: MediaStream | null = null
    let cancelled = false

    navigator.mediaDevices
      .getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false
      })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop())
          return
        }
        stream = s
        const video = videoRef.current
        if (video) {
          video.srcObject = s
          video.play().catch(() => {})
        }
      })
      .catch(() => {})

    return () => {
      cancelled = true
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [active, videoRef])

  return (
    <div className="camera">
      <video ref={videoRef} className="camera-video" playsInline muted autoPlay />
      <div className="camera-frame" aria-hidden="true">
        <i /><i /><i /><i />
      </div>
      <button className="icon-button camera-close" onClick={onClose} aria-label="閉じる">
        <IconX />
      </button>
      <button className="shutter camera-shutter" onClick={onCapture} aria-label="撮影">
        <IconShutter />
      </button>
    </div>
  )
}
