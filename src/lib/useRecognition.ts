import { useCallback, useRef, useState } from 'react'
import { describeError } from './errors'
import { recognize, RecognitionError } from './vision'

export type Recognition = {
  /** Base64 JPEG currently being recognised (held through the exit transition), or null when idle. */
  photo: string | null
  /** True once the request has settled and the processing screen is leaving for Home. */
  leaving: boolean
  error: string | null
  /** Starts a request; resolves once it settles. */
  start: (photo: string, apiKey: string) => Promise<void>
  cancel: () => void
  /** Clears the held photo after the exit transition has played. */
  finishLeave: () => void
  dismissError: () => void
}

type Options = {
  /** Called with the expressions of a successful run. */
  onSuccess: (expressions: string[]) => void
  /** Called when the API key is rejected and should be asked for again. */
  onAuthError: () => void
}

export function useRecognition({ onSuccess, onAuthError }: Options): Recognition {
  const [photo, setPhoto] = useState<string | null>(null)
  const [leaving, setLeaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const controllerRef = useRef<AbortController | null>(null)
  const leavingRef = useRef(false)

  // Settling no longer unmounts the processing screen outright: the photo
  // stays mounted with `leaving` set while its exit transition plays, and
  // finishLeave (called by that transition) clears it for good.
  const beginLeave = useCallback(() => {
    leavingRef.current = true
    setLeaving(true)
  }, [])

  const cancel = useCallback(() => {
    if (!controllerRef.current) return
    controllerRef.current.abort()
    controllerRef.current = null
    beginLeave()
  }, [beginLeave])

  const finishLeave = useCallback(() => {
    if (!leavingRef.current) return
    leavingRef.current = false
    setLeaving(false)
    setPhoto(null)
  }, [])

  const start = useCallback(
    async (image: string, apiKey: string) => {
      const controller = new AbortController()
      controllerRef.current = controller
      leavingRef.current = false
      setLeaving(false)
      setError(null)
      setPhoto(image)

      try {
        const expressions = await recognize({ imageBase64: image, apiKey, signal: controller.signal })
        onSuccess(expressions)
      } catch (reason) {
        if (controller.signal.aborted) return
        if (reason instanceof RecognitionError && reason.kind === 'auth') {
          onAuthError()
          return
        }
        setError(describeError(reason))
      } finally {
        // A newer request may already own the controller; only settle ours.
        // (On cancel the controller is already cleared and beginLeave ran.)
        if (controllerRef.current === controller) {
          controllerRef.current = null
          beginLeave()
        }
      }
    },
    [onSuccess, onAuthError, beginLeave]
  )

  const dismissError = useCallback(() => setError(null), [])

  return { photo, leaving, error, start, cancel, finishLeave, dismissError }
}
