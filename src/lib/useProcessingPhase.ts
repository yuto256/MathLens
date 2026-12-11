import { useEffect, useState } from 'react'
import { LAST_PHASE_INDEX, phaseIndexAt } from './processingPhases'

/**
 * Index of the loading phase, rebound to wall-clock time so a throttled or
 * backgrounded tab still lands on the right phase when it comes back.
 */
export function useProcessingPhase(): number {
  const [startedAt] = useState(() => Date.now())
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = phaseIndexAt(Date.now() - startedAt)
      setIndex(next)
      if (next === LAST_PHASE_INDEX) window.clearInterval(timer)
    }, 100)
    return () => window.clearInterval(timer)
  }, [startedAt])

  return index
}
