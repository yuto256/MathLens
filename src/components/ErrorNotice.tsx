import { IconAlert, IconX } from './Icons'

type Props = {
  message: string
  onDismiss: () => void
}

/** Inline error shown in place of the latest result. */
export function ErrorNotice({ message, onDismiss }: Props) {
  return (
    <div className="notice" role="alert">
      <span className="notice-icon" aria-hidden="true">
        <IconAlert size={16} />
      </span>
      <p>{message}</p>
      <button type="button" className="icon-button" onClick={onDismiss} aria-label="閉じる">
        <IconX size={15} />
      </button>
    </div>
  )
}
