import { useEffect, useState } from 'react'
import { IconX } from './Icons'

const SYMBOLS = ['∫', '∑', 'π', '√', '∂', '∞', '≈', 'θ', 'λ', 'Δ']

export function Processing({ photo, onCancel }: { photo: string; onCancel: () => void }) {
  const [i, setI] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % SYMBOLS.length), 900)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="processing">
      <img className="proc-photo" src={`data:image/jpeg;base64,${photo}`} alt="" />
      <div className="proc-overlay" aria-hidden="true">
        <span className="proc-symbol">{SYMBOLS[i]}</span>
      </div>
      <div className="proc-scan" aria-hidden="true" />
      <button className="icon-button proc-cancel" onClick={onCancel} aria-label="キャンセル">
        <IconX />
      </button>
    </div>
  )
}
