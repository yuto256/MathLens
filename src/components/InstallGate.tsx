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
      return ['ブラウザの共有ボタンをタップ', '「ホーム画面に追加」を選択']
    case 'android':
      return ['ブラウザのメニューを開く', '「アプリをインストール」を選択']
    case 'desktop':
      return ['アドレスバー右側のアイコンをクリック', '「インストール」を選択']
  }
}

/** First-run screen that nudges people to install the PWA (skippable). */
export function InstallGate({ platform, canPromptInstall, onInstall, onSkip }: Props) {
  return (
    <div className="gate">
      <div className="gate-intro">
        <img
          className="gate-icon"
          src={`${import.meta.env.BASE_URL}icons/icon-192.png`}
          alt=""
          width={88}
          height={88}
        />
        <div>
          <h1 className="wordmark gate-wordmark">
            Math<span className="wordmark-lens">Lens</span>
          </h1>
          <p className="gate-lead">
            カメラで数式を読み取ると、
            <br />
            コピーできるLaTeXコードに変換します。
          </p>
        </div>
      </div>

      {canPromptInstall ? (
        <div className="gate-install">
          <button type="button" className="button-primary" onClick={onInstall}>
            ホーム画面に追加
          </button>
          <p className="gate-note">次回から、カメラがすぐに開くアプリになります。</p>
        </div>
      ) : (
        <div className="gate-steps-block">
          <p className="gate-steps-title">ホーム画面に追加するには</p>
          <ol className="gate-steps">
            {manualSteps(platform).map((step, index) => (
              <li key={step}>
                <span className="gate-step-index">{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      )}

      <button type="button" className="button-quiet gate-skip" onClick={onSkip}>
        ブラウザのまま使う
      </button>
    </div>
  )
}
