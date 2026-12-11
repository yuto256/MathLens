import { forwardRef } from 'react'
import { HistoryList } from './HistoryList'
import { IconKey, IconShutter } from './Icons'
import { LatestResult } from './LatestResult'
import type { HistoryEntry } from '../lib/history'

type Props = {
  latest: HistoryEntry | null
  history: HistoryEntry[]
  error: string | null
  onDismissError: () => void
  onRemove: (id: string) => void
  onRead: () => void
  onOpenApiKey: () => void
}

/**
 * The main screen. `readButtonRef` anchors the distortion wave so it opens
 * up from the read button.
 */
export const Home = forwardRef<HTMLButtonElement, Props>(function Home(
  { latest, history, error, onDismissError, onRemove, onRead, onOpenApiKey },
  readButtonRef
) {
  return (
    <div className="home">
      <header className="home-header">
        <h1 className="wordmark">
          Math<span className="wordmark-lens">Lens</span>
        </h1>
        <button
          type="button"
          className="icon-button"
          onClick={onOpenApiKey}
          aria-label="API キーを設定"
        >
          <IconKey size={18} />
        </button>
      </header>

      <main className="home-main">
        <LatestResult entry={latest} error={error} onDismissError={onDismissError} />
        <HistoryList entries={history} onRemove={onRemove} />
      </main>

      <footer className="home-footer">
        <button ref={readButtonRef} type="button" className="read-button" onClick={onRead}>
          <span className="read-button-mark">
            <IconShutter size={20} />
          </span>
          数式を読み取る
        </button>
      </footer>
    </div>
  )
})
