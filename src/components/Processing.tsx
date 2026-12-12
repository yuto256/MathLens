import { toJpegDataUrl } from '../lib/photo'
import { IconX } from './Icons'

type Props = {
  /** Base64 JPEG of the captured frame, shown dimmed behind the bar. */
  photo: string
  onCancel: () => void
  /** True while the exit transition runs; the request has already settled. */
  leaving?: boolean
}

/**
 * Loading screen shown while the recognition request is in flight.
 * The API answers far faster than the old three-phase status sequence
 * assumed, so the wait is a single blurred segment sweeping back and
 * forth along a bar at the centre of the screen. Pure CSS: nothing to
 * advance by timer, and nothing to interrupt when the response lands.
 * Unmounted by the caller once the exit transition finishes.
 */
export function Processing({ photo, onCancel, leaving = false }: Props) {
  return (
    <div className="processing" role="status" aria-live="polite">
      <img className="processing-photo" src={toJpegDataUrl(photo)} alt="" />
      <div className="processing-shade" aria-hidden="true" />

      <button
        type="button"
        className="icon-button processing-cancel"
        onClick={onCancel}
        disabled={leaving}
        aria-label="キャンセル"
      >
        <IconX size={19} />
      </button>

      <div className="processing-center" aria-hidden={leaving || undefined}>
        <div className="processing-bar" aria-hidden="true">
          <span className="processing-sweep" />
        </div>
        <p className="processing-label">数式を読み取り中</p>
      </div>
    </div>
  )
}
