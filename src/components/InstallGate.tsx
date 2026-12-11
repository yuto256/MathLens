import type { Platform } from '../lib/install'

type Props = {
  platform: Platform
  /** The browser offered an install prompt we can trigger directly. */
  canPromptInstall: boolean
  onInstall: () => void
  onSkip: () => void
}

function manualSteps(platform: Platform): string[] {
  switch (platform) {
    case 'ios':
      return ['Safari の共有ボタンをタップ', '「ホーム画面に追加」を選択']
    case 'android':
      return ['ブラウザのメニューを開く', '「アプリをインストール」を選択']
    case 'desktop':
      return ['アドレスバー右側のインストールアイコンをクリック', '「インストール」を選択']
  }
}

/** First-run screen that nudges people to install the PWA (skippable). */
export function InstallGate({ platform, canPromptInstall, onInstall, onSkip }: Props) {
  return (
    <div className="gate">
      <h1 className="wordmark">
        Math<span className="wordmark-lens">Lens</span>
      </h1>
      <p className="gate-lead">カメラで数式を撮るだけで、LaTeX に変換します。ホーム画面に追加するとアプリとして使えます。</p>

      {canPromptInstall ? (
        <button type="button" className="button-primary" onClick={onInstall}>
          ホーム画面に追加
        </button>
      ) : (
        <ol className="gate-steps">
          {manualSteps(platform).map((step, index) => (
            <li key={step}>
              <span className="gate-step-index">{index + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      )}

      <button type="button" className="button-quiet" onClick={onSkip}>
        ブラウザのまま使う
      </button>
    </div>
  )
}
