import {
  useEffect,
  useState,
  type CSSProperties,
  type FocusEvent,
  type FormEvent,
  type MouseEvent
} from 'react'
import { API_KEY_STUDIO_URL } from '../lib/apiKey'
import { useVisualViewport } from '../lib/useVisualViewport'
import { IconArrowRight, IconKey, IconLock, IconX } from './Icons'

type Props = {
  /** 'first' is shown when no key is stored; 'change' when editing an existing one. */
  mode: 'first' | 'change'
  /** The stored key, prefilled (and masked) when changing it. */
  initialKey?: string
  onSave: (key: string) => void
  /** Runs when the sheet is dismissed; a 'first' sheet reports this as a skip. */
  onClose: () => void
}

/** Asks for a Google AI Studio API key. The key never leaves the device except to Google. */
export function ApiKeySheet({ mode, initialKey = '', onSave, onClose }: Props) {
  const [value, setValue] = useState(initialKey)
  const key = value.trim()
  const viewport = useVisualViewport()

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (key) onSave(key)
  }

  // Show the whole masked key selected so typing replaces it in one go.
  const selectAll = (event: FocusEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    input.select()
    window.setTimeout(() => {
      if (document.activeElement === input) input.select()
    }, 0)
  }

  // A tap can land while the field is already focused (programmatic autofocus
  // often leaves the keyboard closed); keep the untouched key selected then too.
  const selectUntouched = (event: MouseEvent<HTMLInputElement>) => {
    if (event.currentTarget.value === initialKey) event.currentTarget.select()
  }

  const closeFromBackdrop = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) onClose()
  }

  return (
    <div
      className="modal-backdrop"
      style={
        {
          '--modal-top': `${viewport.top}px`,
          '--modal-height': `${viewport.height}px`
        } as CSSProperties
      }
      onMouseDown={closeFromBackdrop}
    >
      <form
        className="sheet"
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="api-key-title"
      >
        <button type="button" className="icon-button sheet-close" onClick={onClose} aria-label="閉じる">
          <IconX size={16} />
        </button>

        <div className="sheet-heading">
          <span className="sheet-icon" aria-hidden="true">
            <IconKey size={20} />
          </span>
          <h2 id="api-key-title" className="sheet-title">
            {mode === 'first' ? 'API キーを設定' : 'API キーを変更'}
          </h2>
        </div>

        <p className="sheet-text">
          読み取りには Google Gemini API のキーが必要です。
          <br />
          <a href={API_KEY_STUDIO_URL} target="_blank" rel="noreferrer">
            Google AI Studio
          </a>
          で無料で発行できます。
        </p>

        <div className="key-field">
          <IconKey size={16} className="key-field-icon" />
          <input
            type="password"
            placeholder="API Key"
            aria-label="API キー"
            autoFocus
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onFocus={selectAll}
            onClick={selectUntouched}
          />
          <button type="submit" className="key-submit" aria-label="保存" disabled={!key}>
            <IconArrowRight size={18} />
          </button>
        </div>

        <p className="sheet-note">
          <IconLock size={13} />
          キーは端末に保存され、Google 以外へ送信されません
        </p>

        {mode === 'first' && (
          <button type="button" className="sheet-skip" onClick={onClose}>
            あとで設定する
          </button>
        )}
      </form>
    </div>
  )
}
