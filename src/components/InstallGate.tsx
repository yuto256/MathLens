type Props = {
  canInstall: boolean
  isIOS: boolean
  onInstall: () => void
  onSkip: () => void
}

export function InstallGate({ canInstall, isIOS, onInstall, onSkip }: Props) {
  return (
    <div className="gate">
      <h1 className="wordmark">MathLens</h1>
      <p className="gate-text">ホーム画面に追加してアプリとして使えます</p>
      {canInstall ? (
        <button className="gate-button" onClick={onInstall}>
          ホーム画面に追加
        </button>
      ) : isIOS ? (
        <ol className="gate-steps">
          <li>Safari のシェアボタンをタップ</li>
          <li>「ホーム画面に追加」をタップ</li>
        </ol>
      ) : (
        <ol className="gate-steps">
          <li>ブラウザのメニューを開く</li>
          <li>「アプリをインストール」を選択</li>
        </ol>
      )}
      <button className="gate-skip" onClick={onSkip}>
        スキップ
      </button>
    </div>
  )
}
