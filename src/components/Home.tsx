import type { RefObject, ReactNode } from 'react'
import { IconKey, IconShutter, IconX } from './Icons'
import { FormulaChip } from './Formula'
import type { HistoryEntry } from '../lib/settings'

type Props = {
  top: ReactNode
  history: HistoryEntry[]
  onRemove: (id: string) => void
  onRead: () => void
  onKey: () => void
  readRef: RefObject<HTMLButtonElement>
}

export function Home({ top, history, onRemove, onRead, onKey, readRef }: Props) {
  return (
    <div className="home">
      <div className="home-main">
        <div className="home-top frame scrollable">
          {top}
          <button className="icon-button home-key" onClick={onKey} aria-label="API キー">
            <IconKey />
          </button>
        </div>
        <div className="home-middle frame scrollable">
          {history.length ? (
            history.map((entry) => (
              <div className="history-row" key={entry.id}>
                <div className="history-chips scrollable">
                  {entry.expressions.map((latex, i) => (
                    <FormulaChip key={i} latex={latex} />
                  ))}
                </div>
                <button className="icon-button row-delete" onClick={() => onRemove(entry.id)} aria-label="削除">
                  <IconX />
                </button>
              </div>
            ))
          ) : (
            <p className="home-hint">まだ履歴はありません</p>
          )}
        </div>
      </div>
      <div className="home-bottom">
        <button ref={readRef} className="shutter" onClick={onRead} aria-label="読み取り">
          <IconShutter />
        </button>
      </div>
    </div>
  )
}
