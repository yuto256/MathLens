import { useEffect, useMemo, useRef, useState } from 'react'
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
  /** True once the request settled (or was cancelled): run the wave back and fade out. */
  leaving?: boolean
  /** Called after the exit transition, so the caller can unmount this screen. */
  onLeft?: () => void
}

/** Matches the .processing-wave.is-leaving animation in processing.css. */
const EXIT_FADE_MS = 320
/**
 * Safety net for the reverse wave: onFinish(false) normally ends the fade-in
 * of the exit, but a wave turned around before it got going may never call
 * it. Never sit on the processing screen waiting for a wave that is done.
 */
const REVERSE_FALLBACK_MS = 1500

/**
 * The entrance is tuned well under the library's defaults (about 1s instead
 * of roughly 4s): the API now answers before a slow wave would finish
 * revealing the processing screen, which used to cut the wave off mid-way.
 * returnSpeed makes the way back brisker than the way in.
 */
const WAVE_STYLE = {
  anticipation: 0.15,
  travel: 1.15,
  linger: -0.1,
  rimFade: 0.8,
  hairlineLinger: 0.2,
  hairlineFade: 0.65,
  particleLife: 0.8,
  returnSpeed: 2.1
}

/**
 * Carries the frozen camera frame into the processing screen, and back out
 * to Home when the request settles. The still is the first view and the
 * status screen the second: the wave in leaves the live camera looking
 * frozen, and the wave back (followed by a short fade) hands over smoothly
 * instead of snapping away when a fast response lands.
 */
export function ProcessingWave({ photo, source, type, palette, onCancel, leaving = false, onLeft }: Props) {
  const still = useMemo(() => toJpegDataUrl(photo), [photo])
  const [imageReady, setImageReady] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [fading, setFading] = useState(false)

  const enteredRef = useRef(false)
  const leavingRef = useRef(leaving)
  leavingRef.current = leaving
  const onLeftRef = useRef(onLeft)
  onLeftRef.current = onLeft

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
    if (!imageReady || leavingRef.current) return
    const frame = requestAnimationFrame(() => {
      // A response that settles before the frame decoded skips the entrance.
      if (leavingRef.current) return
      enteredRef.current = true
      setRevealed(true)
    })
    return () => cancelAnimationFrame(frame)
  }, [imageReady])

  // Leaving: reverse the wave back to the still. If the entrance never
  // played (a response faster than the frame decode), go straight to fade.
  useEffect(() => {
    if (!leaving) return
    if (!enteredRef.current) {
      setFading(true)
      return
    }
    setRevealed(false)
    const fallback = window.setTimeout(() => setFading(true), REVERSE_FALLBACK_MS)
    return () => window.clearTimeout(fallback)
    // Runs once, when leaving flips; `revealed` changing must not restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaving])

  // The fade is the last step; only then hand control back to unmount us.
  useEffect(() => {
    if (!fading) return
    const timer = window.setTimeout(() => onLeftRef.current?.(), EXIT_FADE_MS)
    return () => window.clearTimeout(timer)
  }, [fading])

  return (
    <DistortionWave
      className={`processing-wave${fading ? ' is-leaving' : ''}`}
      data-leaving={leaving || undefined}
      revealed={revealed}
      source={source ?? undefined}
      type={type}
      palette={palette}
      waveStyle={WAVE_STYLE}
      onFinish={(isRevealed) => {
        if (!isRevealed && leavingRef.current) setFading(true)
      }}
      revealedContent={<Processing photo={photo} onCancel={onCancel} leaving={leaving} />}
    >
      <div className="processing-still" aria-hidden="true">
        <img src={still} alt="" />
      </div>
    </DistortionWave>
  )
}
