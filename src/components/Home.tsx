import { HistoryList } from './HistoryList'
import { IconCamera, IconKey } from './Icons'
import { LatestResult } from './LatestResult'
import type { HistoryEntry } from '../lib/history'

type Props = {
  latest: HistoryEntry | null
  history: HistoryEntry[]
  error: string | null
  apiKeySet: boolean
  onDismissError: () => void
  onRemove: (id: string) => void
  onRead: () => void
  onOpenApiKey: () => void
}

/** The main screen: header, latest result, history and the read button. */
export function Home({
  latest,
  history,
  error,
  apiKeySet,
  onDismissError,
  onRemove,
  onRead,
  onOpenApiKey
}: Props) {
  const keyLabel = apiKeySet ? 'API キーを変更' : 'API キーを設定'

  return (
    <div className="home">
      <header className="home-header">
        <div className="brand">
          <h1 className="wordmark" aria-label="MathLens v1.1">
            Math<span className="wordmark-lens">Lens</span>
            <span className="wordmark-version" aria-hidden="true">
              v1.1
            </span>
          </h1>
        </div>
        <button
          type="button"
          className="settings-button"
          onClick={onOpenApiKey}
          aria-label={keyLabel}
        >
          <IconKey size={16} />
          <span>API キー</span>
        </button>
      </header>

      <main className="home-main">
        <LatestResult entry={latest} error={error} onDismissError={onDismissError} />
        <HistoryList entries={history} onRemove={onRemove} />
      </main>

      <footer className="home-footer">
        <button type="button" className="read-button" onClick={onRead}>
          <span className="read-button-mark">
            <IconCamera size={20} />
          </span>
          <span>数式を読み取る</span>
        </button>
      </footer>
    </div>
  )
}
