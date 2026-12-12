import { useEffect } from 'react'

type Props = {
  message: string
  actionLabel: string
  onAction: () => void
  onDismiss: () => void
}

const TOAST_MS = 6000

/** A short, self-dismissing confirmation with one undo action. */
export function UndoToast({ message, actionLabel, onAction, onDismiss }: Props) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, TOAST_MS)
    return () => window.clearTimeout(timer)
  }, [onDismiss])

  return (
    <div className="toast" role="status" aria-live="polite">
      <span className="toast-message">{message}</span>
      <button type="button" className="toast-action" onClick={onAction}>
        {actionLabel}
      </button>
    </div>
  )
}
