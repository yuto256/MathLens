import { Formula } from './Formula'
import { IconTrash } from './Icons'
import { formatTimestamp } from '../lib/format'
import type { HistoryEntry } from '../lib/history'

type Props = {
  /** Older results, newest first. The most recent one is shown in LatestResult. */
  entries: HistoryEntry[]
  onRemove: (id: string) => void
}

/** Middle panel: past recognitions, each removable. */
export function HistoryList({ entries, onRemove }: Props) {
  return (
    <section className="panel history" aria-labelledby="history-title">
      <header className="panel-header">
        <h2 id="history-title">履歴</h2>
        {entries.length > 0 && <span>{entries.length} 件</span>}
      </header>
      <div className="panel-body scrollable">
        {entries.length === 0 ? (
          <p className="history-empty">まだ履歴はありません</p>
        ) : (
          <ol className="history-list">
            {entries.map((entry) => (
              <li key={entry.id} className="history-item">
                <div className="history-item-head">
                  <time dateTime={new Date(entry.createdAt).toISOString()}>
                    {formatTimestamp(entry.createdAt)}
                  </time>
                  <button
                    type="button"
                    className="icon-button history-item-remove"
                    onClick={() => onRemove(entry.id)}
                    aria-label={`${formatTimestamp(entry.createdAt)} の履歴を削除`}
                  >
                    <IconTrash size={16} />
                  </button>
                </div>
                <div className="history-item-body">
                  {entry.expressions.map((latex) => (
                    <Formula key={latex} latex={latex} />
                  ))}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  )
}
