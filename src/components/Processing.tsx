import { PHASES } from '../lib/processingPhases'
import { toJpegDataUrl } from '../lib/photo'
import { useProcessingPhase } from '../lib/useProcessingPhase'
import { IconX } from './Icons'

type Props = {
  /** Base64 JPEG of the captured frame, shown dimmed behind the status. */
  photo: string
  onCancel: () => void
}

/**
 * Loading screen shown while the recognition request is in flight.
 * Unmounted by the caller the moment the response arrives or is cancelled,
 * which is what interrupts the phase sequence.
 */
export function Processing({ photo, onCancel }: Props) {
  const phaseIndex = useProcessingPhase()

  return (
    <div className="processing" role="status" aria-live="polite">
      <img className="processing-photo" src={toJpegDataUrl(photo)} alt="" />
      <div className="processing-shade" aria-hidden="true" />

      <button
        type="button"
        className="icon-button processing-cancel"
        onClick={onCancel}
        aria-label="キャンセル"
      >
        <IconX size={20} />
      </button>

      <div className="processing-status">
        <div className="phase-viewport">
          {PHASES.map((label, index) => (
            <div
              key={label}
              className="phase-line"
              data-state={index < phaseIndex ? 'finished' : index === phaseIndex ? 'in' : 'pending'}
              aria-hidden={index !== phaseIndex}
            >
              {label}
            </div>
          ))}
        </div>
        <div className="phase-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
      </div>
    </div>
  )
}
