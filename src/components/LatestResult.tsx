import { ErrorNotice } from './ErrorNotice'
import { Formula } from './Formula'
import { ScrollArea } from './ScrollArea'
import { formatTimestamp } from '../lib/format'
import type { HistoryEntry } from '../lib/history'

type Props = {
  entry: HistoryEntry | null
  error: string | null
  onDismissError: () => void
}

/** Top panel: the most recent recognition, tappable to copy. Errors replace its body. */
export function LatestResult({ entry, error, onDismissError }: Props) {
  return (
    <section className="panel latest" aria-labelledby="latest-title">
      <header className="panel-header">
        <div className="panel-heading">
          <span className="panel-dot" aria-hidden="true" />
          <h2 id="latest-title">最新の読み取り</h2>
        </div>
        {!error && entry && (
          <div className="panel-meta">
            <time dateTime={new Date(entry.createdAt).toISOString()}>
              {formatTimestamp(entry.createdAt)}
            </time>
            {entry.expressions.length > 1 && (
              <span className="count-pill">{entry.expressions.length} 式</span>
            )}
          </div>
        )}
      </header>
      <ScrollArea
        className="panel-body latest-body"
        dataState={error ? 'error' : entry ? 'filled' : 'empty'}
      >
        {error ? (
          <ErrorNotice message={error} onDismiss={onDismissError} />
        ) : entry ? (
          entry.expressions.map((latex) => <Formula key={latex} latex={latex} />)
        ) : (
          <div className="latest-empty">
            <div className="scan-figure" aria-hidden="true">
              <i className="scan-corner" />
              <i className="scan-corner" />
              <i className="scan-corner" />
              <i className="scan-corner" />
              <span className="scan-glyphs">∫ √ π</span>
              <span className="scan-beam" />
            </div>
            <div>
              <p className="empty-title">ここに数式が組版されます</p>
              <p className="empty-text">カメラで読み取った式を、式ごとにコピーできます</p>
            </div>
          </div>
        )}
      </ScrollArea>
    </section>
  )
}
