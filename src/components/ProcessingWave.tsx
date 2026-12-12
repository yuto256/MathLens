import { useEffect, useMemo, useState } from 'react'
import { DistortionWave } from 'distortion-waves'
import { toJpegDataUrl } from '../lib/photo'
import { Processing } from './Processing'

export type WaveSource = { x: number; y: number; w: number; h: number }

type Props = {
  photo: string
  /** The shutter button rect, so the wave starts where the person tapped. */
  source: WaveSource | null
  type: 'center' | 'vertical'
  palette: string
  onCancel: () => void
}

/**
 * Carries the frozen camera frame into the processing screen. The still is the
 * first view and the status card is the second, so the wave leaves the live
 * camera looking frozen while the request runs.
 */
export function ProcessingWave({ photo, source, type, palette, onCancel }: Props) {
  const still = useMemo(() => toJpegDataUrl(photo), [photo])
  const [imageReady, setImageReady] = useState(false)
  const [revealed, setRevealed] = useState(false)

  // The wave pictures its first view before it runs; wait for the frame to decode.
  useEffect(() => {
    let cancelled = false
    setImageReady(false)
    const image = new Image()
    image.src = still
    const done = () => {
      if (!cancelled) setImageReady(true)
    }
    if (typeof image.decode === 'function') {
      image.decode().then(done, done)
    } else {
      image.onload = done
      image.onerror = done
    }
    return () => {
      cancelled = true
    }
  }, [still])

  useEffect(() => {
    if (!imageReady) return
    const frame = requestAnimationFrame(() => setRevealed(true))
    return () => cancelAnimationFrame(frame)
  }, [imageReady])

  return (
    <DistortionWave
      className="processing-wave"
      revealed={revealed}
      source={source ?? undefined}
      type={type}
      palette={palette}
      revealedContent={<Processing photo={photo} onCancel={onCancel} />}
    >
      <div className="processing-still" aria-hidden="true">
        <img src={still} alt="" />
      </div>
    </DistortionWave>
  )
}
