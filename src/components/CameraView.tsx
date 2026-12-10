import { useEffect, type RefObject } from 'react'

export function CameraView({ active, videoRef }: { active: boolean; videoRef: RefObject<HTMLVideoElement> }) {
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
  }, [active])

  return (
    <div className="camera">
      <video ref={videoRef} className="camera-video" playsInline muted autoPlay />
      <div className="camera-frame" aria-hidden="true">
        <i /><i /><i /><i />
      </div>
    </div>
  )
}
