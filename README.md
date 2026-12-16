# mesa-ink-web（めされよ！統合サイト：`mesa.ink` + `/ro/`）

プログラミングやWebの知識がない初心者向けのIT用語解説ブログ（`mesa.ink`）と、ラグナロクオンライン（RO）のプレイ日記・攻略ツール集（`mesa.ink/ro`）を1つの Nuxt 4 プロジェクトへ統合したリポジトリです。

## サイト構成

- **総合ポータル（`portal` レイアウト）**
  - `/` — 総合入口ページ（ITブログ `/tech` と ROサイト `/ro` の選択、新着記事・公開ツール案内）
- **ITブログ（`default` レイアウト）**
  - `/tech` — ITブログトップページ（連載案内・新着記事）
  - `/article/...` — 記事一覧・詳細（既存URLを維持）
  - `/motion/...` — CSSアニメ図鑑
  - `/search/...` — 記事検索
  - `/about`, `/privacy` — サイト情報・プライバシーポリシー
- **ROセクション（`game` レイアウト）**
  - `/ro` — ROトップ・攻略ツール紹介・記事一覧
  - `/ro/blog/[slug]` — ROブログ記事（`content/ro/blog/*.md`）
  - `/ro/tool/...` — エンチャント支援ツール・モンスター検索等（`data/tool-catalog.json` で管理）
  - `/ro/about` — 非公式ファンサイト案内

### RO記事ごとのルーズリーフ設定

開発サーバーを起動し、ローカルの「記事作成アシスタント」(`/ro/tool/article-writer`) を開きます。公開ページには選択欄は表示されません。

- **既存記事の用紙**で公開中・非公開の記事を選び、プレビューを確認して「用紙を保存」を押します。`content/ro/blog` の対象ファイルの `paper_condition` だけが更新されます。公開状態・更新日・本文と、新規記事の下書きはそのままです。
- **新規記事・下書き**では「記事の基本情報」で選択します。プレビューと下書きに反映され、Markdownのコピーとダウンロードにも設定が含まれます。

別のエディターで変更した場合は「再読込」で最新の内容を確認してから選び直してください。保存はローカルファイルへの反映までです。本番への反映は通常の公開手順で行います。

| 設定値 | 紙の状態 |
| --- | --- |
| `fresh` | 新品。よれやインクのかすれがない紙 |
| `worn` | 使い込み。紙のよれと文字のかすれがある紙。未指定時の標準 |
| `tears` | 涙の跡。使い込んだ紙に乾いた涙の輪とインクのにじみを追加 |

## 技術スタック

- **Framework**: Nuxt 4 (`^4.0.0`, `app/` ディレクトリ構成) + Vue 3 (Composition API + `<script setup lang="ts">`)
- **Content**: `@nuxt/content` (`^3.15.2`) — `article`（`content/article/**/*.md`）と `roBlog`（`content/ro/blog/*.md`）の2コレクション
- **Styling**: Tailwind CSS + SCSS（IT側・RO側のテーマをレイアウトで出し分け）
- **Image**: `@nuxt/image` (`^2.0.0`)
- **Testing**: Vitest + `@vue/test-utils`
- **Deploy**: Cloudflare Workers (`cloudflare_module` preset + Wrangler)

## セットアップ

```bash
npm install
```

## 開発

```bash
# 開発サーバー起動（推奨・IT記事は最新50件のみ読み込み）
npm run dev:turbo

# 開発サーバー起動（全記事読み込み）
npm run dev
```

開発サーバーは `http://127.0.0.1:3000` で起動します。

## テスト・型チェック

```bash
npm run test             # ウォッチモード
npm run test:run         # 単発実行
npm run typecheck        # TypeScript型チェック
```

## ビルド・デプロイ

```bash
npm run build:cf         # Cloudflare向け本番ビルド（prebuildでROツール用データも自動生成）
npm run generate:cf      # 完全静的生成
npm run preview          # ビルド結果のローカルプレビュー
npx wrangler deploy      # Cloudflare Workers へデプロイ
```

### 旧ドメイン（`ro.mesa.ink`）からの移行設定

`ro.mesa.ink` を `mesa.ink/ro` へ統合して公開を切り替える際は、Cloudflare の Redirect Rule（Single Redirect）で以下を設定してください。

- **Match**: Hostname equals `ro.mesa.ink`
- **Redirect URL**: `concat("https://mesa.ink/ro", http.request.uri.path)`（トップのクエリも含める場合は動的リダイレクト）
- **Status Code**: `301`（Permanent Redirect）、Preserve query string: 有効

## コンテンツ・ツールデータのメンテナンス

```bash
npm run fix-all                      # 記事YAMLフロントマター修正一括実行
npm run check:content                # YAML・フロントマター検証
npm run import:motion                # motiongrafからモーション図鑑JSONを取り込む
npm run generate:enchant-client-data # エンチャント支援ツール用軽量JSONを生成
```
