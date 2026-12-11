import { useCallback, useRef, useState } from 'react'
import { describeError } from './errors'
import { recognize, RecognitionError } from './vision'

export type Recognition = {
  /** Base64 JPEG currently being recognised, or null when idle. */
  photo: string | null
  error: string | null
  /** Starts a request; resolves once it settles. */
  start: (photo: string, apiKey: string) => Promise<void>
  cancel: () => void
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
  const [error, setError] = useState<string | null>(null)
  const controllerRef = useRef<AbortController | null>(null)

  const cancel = useCallback(() => {
    controllerRef.current?.abort()
    controllerRef.current = null
    setPhoto(null)
  }, [])

  const start = useCallback(
    async (image: string, apiKey: string) => {
      const controller = new AbortController()
      controllerRef.current = controller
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
        // A newer request may already own the controller; only clear ours.
        if (controllerRef.current === controller) {
          controllerRef.current = null
          setPhoto(null)
        }
      }
    },
    [onSuccess, onAuthError]
  )

  const dismissError = useCallback(() => setError(null), [])

  return { photo, error, start, cancel, dismissError }
}
