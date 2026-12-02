# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Conversation Guidelines

- 常に日本語で会話する

## Development Philosophy

### Test-Driven Development (TDD)

- 原則としてテスト駆動開発（TDD）で進める
- 期待される入出力に基づき、まずテストを作成する
- 実装コードは書かず、テストのみを用意する
- テストを実行し、失敗を確認する
- テストが正しいことを確認できた段階でコミットする
- その後、テストをパスさせる実装を進める
- 実装中はテストを変更せず、コードを修正し続ける
- すべてのテストが通過するまで繰り返す

## Project Overview

Nuxt 4 ベースの統合ブログ＆ツールサイト（`mesa.ink`）。ポータル入口（`/`）から、IT用語解説セクション（`/tech`、記事URL `/article/...`・モーション `/motion/...`・検索 `/search/...` ほか）とラグナロクオンライン関連セクション（`/ro`、記事URL `/ro/blog/...`・ツール `/ro/tool/...`）へ分岐する。

## Essential Commands

```bash
# 開発
npm run dev:turbo        # 開発サーバー起動（推奨・最新50記事のみ）
npm run dev              # 開発サーバー起動（全記事読み込み・遅い）

# テスト・型チェック
npm run test:run         # テスト実行（単発）
npm run typecheck        # TypeScript型チェック（nuxi typecheck）
npm run check:content    # YAML / フロントマター検証

# ビルド
npm run build            # プロダクションビルド
npm run build:cf         # Cloudflare用ビルド（メモリ最適化）

# コンテンツメンテナンス
npm run fix-all          # BOM・YAML修正を一括実行
```

## Architecture

### 技術スタック
- **Framework**: Nuxt 4 + Vue 3
- **Styling**: Tailwind CSS
- **Testing**: Vitest + @vue/test-utils
- **Content**: @nuxt/content v3（Markdown処理）
- **Image**: Cloudinary（本番）/ Nuxt Image v2（開発）

### ディレクトリ構造
```
mesa-ink-web/
├── app/
│   ├── assets/          # CSS・SCSS
│   ├── components/      # Vueコンポーネント（ro/ 配下にRO固有UI）
│   ├── composables/     # Composition関数（use*）
│   ├── layouts/         # portal / default / game レイアウト
│   ├── middleware/      # ルートミドルウェア
│   ├── pages/           # / (ポータル), /tech, /ro, /article ほか
│   ├── plugins/         # Nuxtプラグイン
│   └── utils/           # ユーティリティ関数
├── content/
│   ├── article/         # IT用語・モーション解説Markdown記事
│   └── ro/blog/         # ROブログMarkdown記事
├── data/                # ツール・エンチャント・モンスター等の静的JSONデータ
├── types/               # TypeScript型定義
├── server/              # サーバーサイドAPI・サイトマップ生成
├── scripts/             # コンテンツ・ROデータメンテナンススクリプト
├── tests/               # Vitestテスト
├── draft/               # 記事の下書き
└── docs/                # 執筆ガイド・仕様書
```

### コード規約
- Composition API + `<script setup lang="ts">`
- Composablesは`use`プレフィックス
- 重いコンポーネントは`Lazy`プレフィックスで遅延読み込み
- Tailwind CSSクラスベース（`/ro` では専用スタイル・SCSSも利用）

## Testing

```bash
npm run test             # ウォッチモード
npm run test:run         # 単発実行
npx vitest run tests/components/ArticleList.test.ts  # 単一テスト実行
```

テストファイルは`tests/`配下に`components/`、`composables/`、`config/`、`content/`、`data/`、`integration/`、`pages/`、`scripts/`、`server/`、`styles/`、`utils/`、`mocks/`で分類。

## Content Guidelines

記事の執筆に関するドキュメントは以下を参照：

- **[docs/ARTICLE_WRITING_GUIDE.md](docs/ARTICLE_WRITING_GUIDE.md)** - 記事執筆ガイド（構成、キャラクター設定、文体ルール、チェックリスト）
- **[docs/FRONTMATTER_SPEC.md](docs/FRONTMATTER_SPEC.md)** - フロントマター仕様
- **[docs/COMPONENTS_GUIDE.md](docs/COMPONENTS_GUIDE.md)** - 記事内コンポーネントの使い方

### 注意事項
- ESLint/Prettierは未設定
- Windows環境での開発を前提（Markdownファイルは **UTF-8（BOMなし）** で保存すること。PowerShell等でBOMが付いた場合は `npm run fix-bom` で除去できる）
- コンテンツ変更時は `npm run fix-all` および `npm run check:content` を実行
