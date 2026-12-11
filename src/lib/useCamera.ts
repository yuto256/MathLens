import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'

const CONSTRAINTS: MediaStreamConstraints = {
  video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
  audio: false
}

export type CameraState = 'idle' | 'starting' | 'ready' | 'error'

export type Camera = {
  videoRef: RefObject<HTMLVideoElement>
  state: CameraState
  error: string | null
}

function describeCameraError(reason: unknown): string {
  const name = reason instanceof DOMException ? reason.name : ''
  switch (name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'カメラの使用が許可されていません。ブラウザの設定から許可してください'
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'カメラが見つかりません'
    case 'NotReadableError':
      return 'カメラが他のアプリで使用中です'
    default:
      return 'カメラを起動できませんでした'
  }
}

/**
 * Streams the rear camera into `videoRef` while `active` is true and releases
 * it otherwise. getUserMedia requires a secure context (HTTPS or localhost).
 */
export function useCamera(active: boolean): Camera {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [state, setState] = useState<CameraState>('idle')
  const [error, setError] = useState<string | null>(null)

  const stop = useCallback((stream: MediaStream | null) => {
    stream?.getTracks().forEach((track) => track.stop())
  }, [])

  useEffect(() => {
    if (!active) {
      setState('idle')
      setError(null)
      return
    }

    let cancelled = false
    let stream: MediaStream | null = null
    setState('starting')
    setError(null)

    navigator.mediaDevices
      .getUserMedia(CONSTRAINTS)
      .then((media) => {
        if (cancelled) {
          stop(media)
          return
        }
        stream = media
        const video = videoRef.current
        if (video) {
          video.srcObject = media
          video.play().catch(() => {
            /* autoplay may be refused; the stream still renders */
          })
        }
        setState('ready')
      })
      .catch((reason: unknown) => {
        if (cancelled) return
        setError(describeCameraError(reason))
        setState('error')
      })

    return () => {
      cancelled = true
      stop(stream)
    }
  }, [active, stop])

  return { videoRef, state, error }
}
