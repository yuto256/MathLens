import { ErrorNotice } from './ErrorNotice'
import { Formula } from './Formula'
import { IconScan } from './Icons'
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
        <h2 id="latest-title">最新の読み取り</h2>
        {!error && entry && entry.expressions.length > 1 && (
          <span>{entry.expressions.length} 式</span>
        )}
      </header>
      <div className="panel-body scrollable">
        {error ? (
          <ErrorNotice message={error} onDismiss={onDismissError} />
        ) : entry ? (
          entry.expressions.map((latex) => <Formula key={latex} latex={latex} />)
        ) : (
          <div className="latest-empty">
            <IconScan size={40} />
            <p>下のボタンから数式を撮影してください</p>
          </div>
        )}
      </div>
    </section>
  )
}
