import { useState } from 'react'
import { IconArrowRight, IconX } from './Icons'

type Props = {
  mode: 'register' | 'change'
  onClose: () => void
  onSave: (key: string) => void
}

export function ApiKeyModal({ mode, onClose, onSave }: Props) {
  const [value, setValue] = useState('')

  return (
    <div className="modal-backdrop">
      <form
        className="modal"
        onSubmit={(e) => {
          e.preventDefault()
          const key = value.trim()
          if (key) onSave(key)
        }}
      >
        {mode === 'change' && (
          <button type="button" className="icon-button modal-close" onClick={onClose} aria-label="閉じる">
            <IconX />
          </button>
        )}
        <div className="key-form">
          <input
            className="key-input"
            type="password"
            placeholder="API key"
            autoFocus
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <button className="key-submit" type="submit" aria-label="保存" disabled={!value.trim()}>
            <IconArrowRight />
          </button>
        </div>
        <p className="modal-hint">
          無料のキーは{' '}
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
            Google AI Studio
          </a>{' '}
          で発行できます。入力したキーは端末内にのみ保存されます。
        </p>
      </form>
    </div>
  )
}
