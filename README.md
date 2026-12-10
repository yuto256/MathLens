# MathLens

カメラで数式を撮影すると、Gemini API が LaTeX コードへ変換する PWA です。

## 概要

- 初回アクセス時に Gemini API キーを入力(ブラウザの localStorage に保存)
- シャッターボタンでカメラを起動・撮影(Web 経由のためシャッター音なし)
- 撮影画像をテキストプロンプトなしで API に送信し、構造化出力(`{ "latex": string }`)で LaTeX を取得
- 画面下部に LaTeX コード(コピー可)、上部に KaTeX によるプレビューをインライン表示
- 画面遷移は [Distortion Waves](https://libraries.dev/waves)、デザインは [unslop](https://github.com/heydamir/unslop)(by @heydamir, CC BY 4.0)の手法に基づく

## 技術スタック

Vite + React + TypeScript、`vite-plugin-pwa`(オフライン対応の Service Worker)、KaTeX、`distortion-waves`。

## 設定ファイル

`src/config/` 以下を編集して再デプロイします(アプリ利用者は変更できません)。

| ファイル | 内容 |
| --- | --- |
| `model.txt` | 使用するモデル(1 行) |
| `system-prompt.txt` | システムプロンプト |

## 開発

```bash
npm install
npm run dev      # 開発サーバー
npm run build    # 本番ビルド(dist/)
```

## デプロイ

`main` ブランチへの push で GitHub Actions(.github/workflows/deploy.yml)が GitHub Pages へ自動デプロイします。リポジトリ設定で Settings > Pages > Source を **GitHub Actions** にしてください。カメラ API は HTTPS 環境でのみ動作します。
