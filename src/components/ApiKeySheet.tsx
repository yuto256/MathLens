import { useState, type FormEvent } from 'react'
import { API_KEY_STUDIO_URL } from '../lib/apiKey'
import { IconArrowRight, IconX } from './Icons'

type Props = {
  /** 'first' is shown when no key is stored; 'change' when editing an existing one. */
  mode: 'first' | 'change'
  onSave: (key: string) => void
  /** Runs when the sheet is dismissed; a 'first' sheet reports this as a skip. */
  onClose: () => void
}

/** Asks for a Google AI Studio API key. The key never leaves the device except to Google. */
export function ApiKeySheet({ mode, onSave, onClose }: Props) {
  const [value, setValue] = useState('')
  const key = value.trim()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (key) onSave(key)
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-key-title"
    >
      <form className="sheet" onSubmit={submit}>
        <button type="button" className="icon-button sheet-close" onClick={onClose} aria-label="閉じる">
          <IconX size={16} />
        </button>
        <h2 id="api-key-title" className="sheet-title">
          {mode === 'first' ? 'API キーを設定' : 'API キーを変更'}
        </h2>
        <p className="sheet-text">
          数式の読み取りには Google Gemini API のキーが必要です。
          <a href={API_KEY_STUDIO_URL} target="_blank" rel="noreferrer">
            Google AI Studio
          </a>
          で無料で発行できます。キーはこの端末の中にのみ保存されます。
        </p>
        <div className="key-field">
          <input
            type="password"
            placeholder="AIza..."
            aria-label="API キー"
            autoFocus
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
          <button type="submit" className="key-submit" aria-label="保存" disabled={!key}>
            <IconArrowRight size={18} />
          </button>
        </div>
      </form>
    </div>
  )
}
