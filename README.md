# MathLens

カメラで数式を写すと、KaTeX で組版した結果とコピーできる LaTeX を返す PWA です。

手書きのノート、教科書、黒板の数式をスマートフォンで撮影すると、Google Gemini API が数式を読み取ります。1 枚の写真に複数の式が含まれていても、式ごとに分けてコピーできます。ブラウザのままでも動きますが、ホーム画面に追加するとカメラアプリに近い使い勝手になります。

[![Deploy to GitHub Pages](https://github.com/yuto256/MathLens/actions/workflows/deploy.yml/badge.svg)](https://github.com/yuto256/MathLens/actions/workflows/deploy.yml)
[![PWA](https://img.shields.io/badge/PWA-installable-5a0fc8)](https://yuto256.github.io/MathLens/)
[![KaTeX](https://img.shields.io/badge/rendering-KaTeX-329994)](https://katex.org/)

**デモ:** https://yuto256.github.io/MathLens/

## できること

- **カメラから数式を読み取る** — 撮影した画像を Gemini に送り、LaTeX の配列として受け取ります。
- **その場で組版を確認する** — 結果は KaTeX で表示され、タップすると LaTeX ソースをコピーできます。
- **複数の式をまとめて扱う** — 1 枚の写真にある式を読み取り順に分割し、式ごとにコピーできます。
- **履歴を残す** — 直近 6 件の結果を端末に保存します。オフラインでも履歴の表示は可能です。削除した直後は「元に戻す」で復元できます。
- **PWA としてインストール** — ホーム画面に追加でき、スタンドアロン表示で起動します。ライト / ダークテーマに追従します。

## Install: クイックスタート

必要なもの:

- Node.js 20 以上
- カメラとクリップボードが使えるモダンブラウザ（HTTPS または `localhost`）
- [Google AI Studio](https://aistudio.google.com/apikey) で発行した Gemini API キー

```bash
git clone https://github.com/yuto256/MathLens.git
cd MathLens
npm install
npm run dev
```

表示された URL（通常は `http://localhost:5173/`）を開き、API キーを入力すれば使えます。`localhost` はセキュアコンテキストとして扱われるため、開発サーバーが HTTPS でなくてもカメラは動作します。

> スマートフォンの実機から LAN 経由で開く場合は HTTPS が必要です。

## Usage: 使い方

1. **API キーを用意する** — [Google AI Studio](https://aistudio.google.com/apikey) でキーを発行します。
2. **アプリを開く** — 初回はホーム画面への追加案内が表示されます。スキップするか、インストールしてから API キーを入力します。
3. **数式を読み取る** — 画面下の「数式を読み取る」でカメラが開きます。シャッターを切ると読み取りが始まります。
4. **結果を使う** — 組版された数式をタップすると、LaTeX ソースがクリップボードに入ります。

API キーは初回のシートで設定するか、「あとで設定する」でいったん閉じられます。あとからヘッダーの「API キー」ボタンで設定できます。

入力した API キーは端末の `localStorage` に保存されます。アプリが独自のサーバーへキーを送ることはありません。詳しくは[セキュリティ](#セキュリティ)を参照してください。

### 画面の構成

| 領域 | 内容 |
| --- | --- |
| ヘッダー | ロゴと API キーの設定ボタン |
| 最新の読み取り | 直近の結果。複数の式は式ごとにコピーできる |
| 履歴 | 保存済みの直近 6 件のうち、最新以外の結果。ゴミ箱アイコンで削除 |
| フッター | 「数式を読み取る」ボタン。カメラ画面へ遷移する |

読み取り中は、撮影画像の上に 3 段階のステータスが表示されます（「数式を検出しています」→「LaTeX に変換しています」→「まもなく完了します」）。最初の 2 つはそれぞれ 4 秒・7 秒表示され、最後はレスポンスが届くまで残ります。レスポンスが届くかキャンセルすると、その時点で表示は終了します。

## 設定

ビルド時に埋め込まれる設定は `src/config/` にあります。変更した場合は再ビルドと再デプロイが必要です。アプリ利用者が画面から変更できる項目はありません。

| ファイル | 内容 |
| --- | --- |
| [`src/config/model.txt`](src/config/model.txt) | 使用する Gemini モデル名（1 行） |
| [`src/config/system-prompt.txt`](src/config/system-prompt.txt) | システムプロンプト。式の分割方法や出力形式のルールを含む |

環境変数は使いません。API キーは実行時に画面から入力します。

## 技術スタック

| 種類 | 採用技術 |
| --- | --- |
| ビルド | Vite 5 + React 18 + TypeScript（strict） |
| 数式組版 | KaTeX |
| シャッター演出 | [`distortion-waves`](https://libraries.dev/waves)（WebGL 2。非対応環境やモーション低減設定ではクロスフェード） |
| PWA | `vite-plugin-pwa`（Service Worker、オフライン表示、インストール導線） |
| 推論 | Google Gemini API（`generateContent`、構造化 JSON 出力） |
| テスト | Vitest + happy-dom |

## アーキテクチャ

```text
src/
├── App.tsx                 … 画面遷移と状態の組み立て
├── main.tsx                … エントリポイント
├── components/             … 表示を担う React コンポーネント
│   ├── Home.tsx            … メイン画面
│   ├── LatestResult.tsx    … 最新結果パネルとエラー表示
│   ├── HistoryList.tsx     … 履歴パネル
│   ├── Formula.tsx         … KaTeX 描画とコピー
│   ├── CameraOverlay.tsx   … カメラプレビューとシャッター
│   ├── ProcessingWave.tsx  … 撮影フレームから読み取り画面への遷移
│   ├── Processing.tsx      … 読み取り中のステータス表示
│   ├── ScrollArea.tsx      … 端のフェード付きスクロール領域
│   ├── UndoToast.tsx       … 履歴削除の取り消し
│   ├── ApiKeySheet.tsx     … API キー入力
│   ├── InstallGate.tsx     … 初回のホーム画面追加案内
│   ├── ErrorNotice.tsx     … インラインエラー
│   └── Icons.tsx           … 共通アイコン
├── hooks/
│   └── useInstallPrompt.ts … beforeinstallprompt の取得
├── lib/                    … 副作用とロジック
│   ├── vision.ts           … Gemini API クライアント（エラー分類つき）
│   ├── photo.ts            … 映像フレームから縮小 JPEG を生成
│   ├── useCamera.ts        … カメラストリームのライフサイクル
│   ├── useRecognition.ts   … 読み取りリクエスト（中断・エラー・認証失効）
│   ├── useHistory.ts       … 履歴の状態と localStorage 永続化
│   ├── processingPhases.ts … 読み取り中ステータスの時刻定義
│   ├── storage.ts          … localStorage の安全なラッパー
│   └── …                   … apiKey / history / install / format / errors
├── styles/                 … 画面ごとのスタイルシート
└── config/                 … モデル名とシステムプロンプト
```

### 処理の流れ

1. 「数式を読み取る」を押すと、通常のフェードでカメラ画面が開き、背面カメラを起動します。
2. シャッターを切ると、映像フレームを長辺 1600px の JPEG に変換します。そのフレームを起点に、シャッター位置から読み取り画面へ波の演出で遷移します。
3. `useRecognition` が `vision.ts` 経由で Gemini に送信し、同時に 3 段階のステータスを表示します。
4. 成功すると履歴の先頭に追加して `localStorage` へ保存し、最新結果パネルに表示します。
5. 失敗すると種類に応じたメッセージを表示します。API キーが無効だった場合はキーを破棄し、入力画面を開き直します。

リクエストは `AbortController` でキャンセルでき、中断された結果は無視されます。

## セキュリティ

サーバーを持たない SPA のため、**利用者の API キーでブラウザから直接 Gemini API を呼び出します**。

- キーは `localStorage` に平文で保存されます。共有端末では使わないでください。
- キーが漏れた場合は、Google AI Studio 側で取り消してください。
- キーを利用者に配らせない構成にするには、キーをサーバー側に隠すプロキシ API を別途用意する必要があります。

## 開発

```bash
npm install
npm run dev        # 開発サーバー
npm run typecheck  # 型チェック
npm test           # ユニットテスト（Vitest）
npm run build      # 型チェック + 本番ビルド → dist/
npm run preview    # ビルド成果物の確認
```

`npm run build` は `tsc -b && vite build` を実行します。生成物には Service Worker、`manifest.webmanifest`、アプリアイコンが含まれます。

### テスト

`src/**/*.test.{ts,tsx}` を Vitest（happy-dom 環境）で実行します。外部 API は呼ばず、`fetch` を差し替えて検証しています。

| ファイル | 対象 |
| --- | --- |
| `processingPhases.test.ts` | ステータスのフェーズ境界 |
| `Processing.test.tsx` | 表示の切り替わりとアンマウント時の停止 |
| `vision.test.ts` | JSON の解釈、コードフェンス除去、HTTP ステータス分類、中断の伝播 |
| `history.test.ts` | 履歴の永続化、上限、壊れたデータの除外 |
| `ApiKeySheet.test.tsx` | API キー入力の検証と保存 |

## デプロイ

GitHub Pages への公開を想定しています。`main` ブランチへ push すると [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) が `npm ci` → `npm run build` → Pages 公開を実行します。

初回のみ、リポジトリの **Settings → Pages → Source** を **GitHub Actions** に設定してください。

カメラ API（`getUserMedia`）とクリップボード API は HTTPS（または `localhost`）でのみ動作します。GitHub Pages は HTTPS で配信されるため、本番では問題ありません。

## 制限事項

- 読み取りにはネットワーク接続と有効な API キーが必要です。オフラインでは保存済みの履歴を表示するだけになります。
- API の利用量上限と課金は Google アカウントの設定に依存します。
- 読み取り精度はカメラの露出、ピント、紙面の歪みに左右されます。結果は必ず目視で確認してください。

## コントリビュート

Issue と Pull Request を歓迎します。変更を送る前に、次の 2 つが通ることを確認してください。

```bash
npm run typecheck
npm test
```

## クレジット

- 画面遷移の演出: [Distortion Waves](https://libraries.dev/waves)（[MIT](https://github.com/Jakubantalik/Libraries.dev)）
- キーフォーカスの表現の着想: [unslop](https://github.com/heydamir/unslop)（by @heydamir, CC BY 4.0）

## License: ライセンス

アプリ本体のライセンスは未設定です。利用条件はリポジトリの所有者に確認してください。
