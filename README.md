# MathLens

> カメラで数式を写すと、LaTeX コードを返す PWA。

手書き・印刷物・黒板の数式をスマートフォンのカメラで撮影すると、Google Gemini API が数式を読み取り、KaTeX で組版した結果とコピー可能な LaTeX ソースを返します。ブラウザのままでも使えますが、ホーム画面に追加するとカメラアプリに近い使い勝手になります。

---

## 使い方

1. **API キーを発行する** — [Google AI Studio](https://aistudio.google.com/apikey) で無料の Gemini API キーを取得します。
2. **アプリを開く** — 初回は「ホーム画面に追加」の案内 → API キーの入力画面が続きます。入力したキーは端末の localStorage に保存され、アプリが独自のサーバーへ送ることはありません(詳細は[セキュリティと設計上の注意](#セキュリティと設計上の注意)を参照)。
3. **数式を読み取る** — 画面下の「数式を読み取る」でカメラが開き、シャッターを切ると読み取りが始まります。
4. **結果をコピーする** — 結果の数式をタップするとその LaTeX ソースがクリップボードに入ります。

### 画面上の構成

| 領域 | 内容 |
| --- | --- |
| ヘッダー | ロゴ(左)、API キーの変更(右) |
| 最新の読み取り | 直近の結果。1 枚の写真に複数の数式があれば式ごとに個別にコピーできる |
| 履歴 | 直近 6 件の保存結果(最新分は上のパネルに表示)。ゴミ箱アイコンで削除 |
| フッター | 読み取りボタン。タップするとカメラ画面へ画面遷移する |

画面レイアウトはヘッダー・本文(最新の読み取り / 履歴)・フッターの 3 段グリッドです。スマートフォンでは、本文のスクロール領域だけが縮み、ページ全体がはみ出すことはありません。画面幅 768px 以上では余白・文字サイズが広がり、本文が画面の高さに収まるように固定されます。

### 読み取り中の表示

読み取りリクエスト中は、撮影画像を暗く敷いた画面の上に、状態が 3 段階で切り替わります。各行は下から上へスライドして入れ替わります。

| 経過時間 | 表示 |
| --- | --- |
| 0 〜 2 秒 | 数式を検出しています |
| 2 〜 7 秒 | LaTeXのコードを生成中です |
| 7 秒以降 | もう少しで完了します |

いずれかの段階でレスポンスが届く(またはキャンセルする)と、その時点で表示は即座に終了します。タイミングの定義は [`src/lib/processingPhases.ts`](src/lib/processingPhases.ts)、表示側は [`src/components/Processing.tsx`](src/components/Processing.tsx) にあります。

---

## 技術スタック

| 種類 | 採用技術 |
| --- | --- |
| ビルド | Vite 5 + React 18 + TypeScript(strict) |
| 数式組版 | KaTeX |
| 画面遷移 | [`distortion-waves`](https://libraries.dev/waves)(WebGL 2 によるディストーション波の遷移。WebGL 2 非対応環境やモーション低減設定ではクロスフェード) |
| PWA | `vite-plugin-pwa`(Service Worker、オフラインでの表示、インストール導線) |
| 推論 | Google Gemini API(`generateContent`、構造化 JSON 出力) |
| テスト | Vitest + happy-dom |

## アーキテクチャ

```
src/
├── App.tsx                 … 全体の組み立て(画面遷移・状態の所有)
├── main.tsx                … エントリポイント
├── components/             … 表示のみを担う React コンポーネント
│   ├── Home.tsx            … メイン画面(パネルと読み取りボタンの配置)
│   ├── LatestResult.tsx    … 最新結果パネル / エラー表示
│   ├── HistoryList.tsx     … 履歴パネル
│   ├── Formula.tsx         … KaTeX 描画 + タップでコピー
│   ├── CameraOverlay.tsx   … カメラプレビューとシャッター
│   ├── Processing.tsx      … 読み取り中の 3 段階ステータス
│   ├── ApiKeySheet.tsx     … API キー入力
│   ├── InstallGate.tsx     … 初回のホーム画面追加案内
│   ├── ErrorNotice.tsx     … インラインエラー
│   └── Icons.tsx           … 共通アイコン
├── hooks/
│   └── useInstallPrompt.ts … beforeinstallprompt の取得
├── lib/                    … 副作用とロジック(React 非依存のものが中心)
│   ├── vision.ts           … Gemini API クライアント(エラー分類つき)
│   ├── photo.ts            … カメラ画素 → 縮小 JPEG の取得
│   ├── useCamera.ts        … カメラストリームのライフサイクル管理
│   ├── useRecognition.ts   … 読み取りリクエスト(中断・エラー・認証失効)
│   ├── useHistory.ts       … 履歴の状態と localStorage 永続化
│   ├── processingPhases.ts … 読み取り中ステータスの時刻定義
│   ├── storage.ts          … localStorage の安全なラッパー
│   └── …                   … apiKey / history / install / format / errors
├── styles/                 … スタイルシート(トークン・画面ごとに分割)
└── config/                 … モデル名とシステムプロンプト(ビルド時に埋め込み)
```

### 処理の流れ

1. 「数式を読み取る」→ `DistortionWave` がカメラ画面へ遷移し、`useCamera` が背面カメラを開く。
2. シャッター → `photo.ts` が映像フレームを長辺 1600px の JPEG に変換。
3. `useRecognition` が `vision.ts` 経由で Gemini に送信し、同時に `Processing` が 3 段階のステータスを表示(`DistortionWave` の `overlay` に表示するため、遷移アニメーション中も途切れない)。
4. 成功 → 履歴の先頭に追加して localStorage へ保存。表示は自動で最新結果パネルへ切り替わる。
5. 失敗 → エラーの種類に応じてメッセージを表示。API キーが無効だった場合はキーを破棄し、入力画面を再度開く。

`AbortController` によってキャンセル可能で、リクエストが途中で破棄された場合の結果は無視されます。

### セキュリティと設計上の注意

サーバーを持たない SPA のため、**利用者の API キーを使ってブラウザから直接 Gemini API を呼び出します**。キーは localStorage に平文で保存されるので、共有端末では使わないでください。キーが漏れた場合は AI Studio 側で取り消してください。キーを利用者に配らせない構成にするには、キーをサーバー側に隠すプロキシ API を別途用意する必要があります。

---

## 開発

前提: Node.js 20 以上(Vite の要求に合わせています。CI では Node 22 を使用)。

```bash
npm install
npm run dev        # 開発サーバー
npm run typecheck  # 型チェック
npm test           # ユニットテスト(Vitest)
npm run build      # 型チェック + 本番ビルド(tsc -b && vite build)→ dist/
npm run preview    # ビルド成果物の確認
```

開発サーバーは HTTPS ではありませんが、ブラウザでは `localhost` がセキュアコンテキストとして扱われるため、カメラもそのまま動作します。スマートフォン実機から LAN 経由で確認する場合は HTTPS が必要です。

`npm run build` では型チェックと Vite のビルドが連続して実行されます。ビルド生成物(`dist/`)には `vite-plugin-pwa` が生成する Service Worker と `manifest.webmanifest`、アプリアイコンが含まれます。

### 設定ファイル

`src/config/` の内容はビルド時にバンドルへ埋め込まれるため、変更後は再デプロイが必要です(アプリ利用者側からの変更はできません)。

| ファイル | 内容 |
| --- | --- |
| [`model.txt`](src/config/model.txt) | 使用する Gemini モデル名(1 行) |
| [`system-prompt.txt`](src/config/system-prompt.txt) | システムプロンプト。複数の数式をどう分割するか、どの命令を使うかなどの出力ルールを含む |

### テスト

`src/**/*.test.{ts,tsx}` を Vitest(happy-dom 環境)で実行します。外部 API は呼び出さず、`fetch` を差し替えて検証しています。

| ファイル | 対象 |
| --- | --- |
| `processingPhases.test.ts` | 2 秒 / 5 秒 / それ以降のフェーズ境界 |
| `Processing.test.tsx` | ステータス表示が時間どおりに入れ替わること、アンマウントで止まること |
| `vision.test.ts` | JSON 出力の解釈、コードフェンス除去、HTTP ステータスの分類、中断の伝播 |
| `history.test.ts` | 履歴の永続化、上限、壊れたデータの除外 |

## デプロイ

GitHub Pages に公開する想定です。`main` ブランチへの push で [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) が `npm ci` → `npm run build` → Pages 公開を実行します。

初回のみ、リポジトリの **Settings → Pages → Source** を **GitHub Actions** に設定してください。

カメラ API(`getUserMedia`)とクリップボード API は HTTPS(または localhost)でのみ動作します。GitHub Pages は HTTPS で配信されるため、本番では問題ありません。

## 制限事項

- 読み取りにはネットワーク接続と有効な API キーが必要です。オフラインでは、保存済みの履歴を表示するだけになります。
- API の利用量上限・課金は Google 側のアカウント設定に依存します。
- 読み取り精度はカメラの露出・ピント・紙面の歪みに左右されます。結果は必ず目視で確認してください。

## クレジット

- 画面遷移の演出: [Distortion Waves](https://libraries.dev/waves)([MIT](https://github.com/Jakubantalik/Libraries.dev))
- キーフォーカスの表現の着想: [unslop](https://github.com/heydamir/unslop)(by @heydamir, CC BY 4.0)

アプリ本体のライセンスは未設定です。
