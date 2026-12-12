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

/**
 * How long to wait for the `playing` event before treating the camera as
 * ready anyway (e.g. a paused first frame after a refused play()).
 */
const READY_FALLBACK_MS = 3000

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
    let teardown: (() => void) | null = null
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
        if (!video) {
          setState('ready')
          return
        }

        // Not ready yet: assigning srcObject is not a picture. Safari in
        // particular paints the first frames at the video's natural size
        // in the middle of the screen until playback actually starts, so
        // 'ready' (which drops the starting overlay and shows the video)
        // waits for the `playing` event, with a timed fallback.
        let settled = false
        let fallback: number | null = null
        const markReady = () => {
          if (settled || cancelled) return
          settled = true
          if (fallback !== null) window.clearTimeout(fallback)
          video.removeEventListener('playing', markReady)
          setState('ready')
        }
        fallback = window.setTimeout(markReady, READY_FALLBACK_MS)
        teardown = () => {
          if (fallback !== null) window.clearTimeout(fallback)
          video.removeEventListener('playing', markReady)
        }
        video.addEventListener('playing', markReady)
        video.srcObject = media
        video
          .play()
          .then(() => {
            // readyState >= HAVE_FUTURE_DATA: frames are flowing.
            if (video.readyState >= 3) markReady()
          })
          .catch(() => {
            /* autoplay may be refused; the fallback still marks ready */
          })
      })
      .catch((reason: unknown) => {
        if (cancelled) return
        setError(describeCameraError(reason))
        setState('error')
      })

    return () => {
      cancelled = true
      teardown?.()
      stop(stream)
    }
  }, [active, stop])

  return { videoRef, state, error }
}
