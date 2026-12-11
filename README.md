# MathLens

カメラで数式を撮影すると、Gemini API が LaTeX コードへ変換する PWA です。

## 概要

- 初回起動時にホーム画面への追加(PWA化)を案内し、その後 API キーの入力を求める(localStorage に保存。変更はホーム画面のキーボタンから)
- ホーム画面(スクロールなし):
  - 上部 25%: 直近の読み取り結果(タップでコピー、横長の数式は枠内を自由にスクロール可)
  - 中央 55%: 過去の読み取り履歴 5 件(各行タップでコピー、×で削除)
  - 下部 20%: 読み取りボタン(タップでカメラ起動)。タブレットでは 2 カラム布局に自動切替
- 撮影は Web 経由のためシャッター音なし。読み取りはキャンセル可能(処理中は撮影画像のスキャンアニメを表示)
- 複数の独立した数式は個別の要素として検出され、それぞれ別々にコピーできる(つながりのある導出は 1 要素にまとめる)
- デザインは [Distortion Waves](https://libraries.dev/waves) の画面遷移と、[unslop](https://github.com/heydamir/unslop)(by @heydamir, CC BY 4.0)の手法に基づく

## 技術スタック

Vite + React + TypeScript、`vite-plugin-pwa`(オフライン対応の Service Worker)、KaTeX、`distortion-waves`。

## 設定ファイル

`src/config/` 以下を編集して再デプロイします(アプリ利用者は変更できません)。

| ファイル | 内容 |
| --- | --- |
| `model.txt` | 使用するモデル(1 行) |
| `system-prompt.txt` | システムプロンプト(複数数式の分割規則を含む) |

## 開発

```bash
npm install
npm run dev      # 開発サーバー
npm run build    # 本番ビルド(dist/)
```

## デプロイ

GitHub Pages(Settings → Pages → Source を **GitHub Actions** に設定)を使用し、`main` ブランチへの push で .github/workflows/deploy.yml が自動デプロイします。カメラ API は HTTPS 環境でのみ動作します。
