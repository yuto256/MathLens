import { useState } from 'react'
import { IconArrowRight } from './Icons'

export function Setup({ onDone }: { onDone: (key: string) => void }) {
  const [value, setValue] = useState('')

  return (
    <div className="setup">
      <h1 className="wordmark">MathLens</h1>
      <form
        className="key-form"
        onSubmit={(e) => {
          e.preventDefault()
          const key = value.trim()
          if (key) onDone(key)
        }}
      >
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
      </form>
    </div>
  )
}
