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
        <IconX size={19} />
      </button>

      <div className="processing-status">
        <p className="processing-kicker">
          <span className="processing-live" aria-hidden="true" />
          数式を読み取り中
        </p>
        <ol className="phase-list">
          {PHASES.map((label, index) => (
            <li
              key={label}
              className="phase-line"
              data-state={index < phaseIndex ? 'finished' : index === phaseIndex ? 'in' : 'pending'}
              aria-hidden={index !== phaseIndex}
            >
              <span className="phase-marker" aria-hidden="true" />
              <span className="phase-label">{label}</span>
            </li>
          ))}
        </ol>
        <div className="phase-progress" aria-hidden="true">
          {PHASES.map((label, index) => (
            <i
              key={label}
              data-state={index < phaseIndex ? 'finished' : index === phaseIndex ? 'in' : 'pending'}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
