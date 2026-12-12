import { Formula } from './Formula'
import { IconHistory, IconTrash } from './Icons'
import { ScrollArea } from './ScrollArea'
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
        <div className="panel-heading">
          <span className="panel-dot" aria-hidden="true" />
          <h2 id="history-title">履歴</h2>
        </div>
        {entries.length > 0 && <span className="count-pill">{entries.length} 件</span>}
      </header>
      <ScrollArea className="panel-body history-body">
        {entries.length === 0 ? (
          <div className="history-empty">
            <span className="history-empty-mark" aria-hidden="true">
              <IconHistory size={19} />
            </span>
            <div>
              <p className="empty-title">まだ履歴はありません</p>
              <p className="empty-text">この端末に最新 5 件まで残ります</p>
            </div>
          </div>
        ) : (
          <ol className="history-list">
            {entries.map((entry) => (
              <li key={entry.id} className="history-item">
                <div className="history-item-head">
                  <div className="history-item-meta">
                    <time dateTime={new Date(entry.createdAt).toISOString()}>
                      {formatTimestamp(entry.createdAt)}
                    </time>
                    {entry.expressions.length > 1 && (
                      <span className="count-pill">{entry.expressions.length} 式</span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="icon-button history-item-remove"
                    onClick={() => onRemove(entry.id)}
                    aria-label={`${formatTimestamp(entry.createdAt)} の履歴を削除`}
                  >
                    <IconTrash size={15} />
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
      </ScrollArea>
    </section>
  )
}
