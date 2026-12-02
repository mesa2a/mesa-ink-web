# フロントマター仕様書

このドキュメントは、記事のMarkdownファイル（`content/article/**/*.md`）で使用されるフロントマター（YAMLメタデータ）の仕様を定義します。

**重要**: この仕様は、実装されたコードベース（ページ、Composable、型定義）から導き出されたものであり、実際にシステムで使用されているフィールドのみを記載しています。

---

## 📋 必須フィールド

以下のフィールドは、**すべての記事に必須**です。

| フィールド | 型 | 説明 | 例 |
|-----------|-----|------|-----|
| `title` | `string` | 記事タイトル | `"<!DOCTYPE html>って何？"` |
| `blog_tags` | `string[]` | 記事のタグ（配列形式） | `["HTML"]` |
| `created_at` | `string` | 作成日（YYYY-MM-DD形式） | `"2025-01-21"` |
| `difficulty` | `'beginner' \| 'intermediate' \| 'advanced'` | 難易度 | `"beginner"` |
| `eyecatch` | `string` (URL) | アイキャッチ画像のURL | `"https://res.cloudinary.com/..."` |

### 使用箇所
- **記事詳細ページ**: タイトル、アイキャッチ、タグ、作成日、難易度の表示
- **記事一覧**: タイトル、アイキャッチ、タグ、作成日
- **関連記事**: `blog_tags`, `difficulty`, `article_number`で類似度計算
- **検索・フィルタリング**: `blog_tags`, `difficulty`
- **SEO**: `title`, `created_at`, `blog_tags`

---

## 🔶 重要フィールド

以下のフィールドは、**主要機能で使用されるため強く推奨**します。

| フィールド | 型 | 説明 | 例 |
|-----------|-----|------|-----|
| `description` | `string` | 記事の説明文（SEO、OGP用） | `"HTMLファイルの骨組みとなる..."` |
| `updated_at` | `string` | 更新日（YYYY-MM-DD形式、更新がない場合は空文字列） | `""` または `"2025-02-01"` |
| `chara` | `string` (URL) | キャラクター画像のURL | `"https://res.cloudinary.com/..."` |
| `isArchived` | `boolean` | アーカイブ状態（本番環境では非表示） | `false` |

### 使用箇所
- **description**: SEO（metaタグ）、OGP、Twitter Card
- **updated_at**: 記事詳細ページの更新日表示、SEO
- **chara**: 記事詳細ページのキャラクター画像
- **isArchived**: 全ページでフィルタリング（`false`の記事のみ表示）

---

## 🟢 任意フィールド

以下のフィールドは、**一部機能で使用されます**。

| フィールド | 型 | 説明 | 例 |
|-----------|-----|------|-----|
| `ogp_image` | `string` (URL) | OGP専用画像URL（SNSシェア時に表示） | `"https://mesa.ink/ogp.webp"` |

### 使用箇所
- **ogp_image**: OGP画像（`og:image`、`twitter:image`）。指定がない場合は`eyecatch`、それもない場合はフォールバック画像が使われる

---

## 📝 フロントマターテンプレート

新しい記事を作成する際は、以下のテンプレートを使用してください。

```yaml
---
# ========== 必須フィールド ==========
title: "記事タイトル"
blog_tags:
  - HTML
  - 初心者向け
created_at: 2025-01-21
article_number: 3.01
difficulty: beginner  # beginner | intermediate | advanced
eyecatch: https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp

# ========== 重要フィールド ==========
description: 記事の説明文（SEO、OGP用）
updated_at: ''  # 更新がない場合は空文字列
chara: https://res.cloudinary.com/dqlzsiigv/image/upload/v1716737358/blog/chara/yui_stand.webp
isArchived: false

# ========== 任意フィールド ==========
ogp_image: https://mesa.ink/ogp.webp  # OGP専用画像（省略時はeyecatchを使用）
---
```

---

## ⚠️ 重要な注意点

### 1. 型の厳密性

#### difficulty
**必ず**以下のいずれかを指定してください：
- `'beginner'` - 初心者向け
- `'intermediate'` - 中級者向け
- `'advanced'` - 上級者向け

```yaml
# ✅ 正しい
difficulty: beginner

# ❌ 間違い
difficulty: "初心者"
difficulty: easy
```

#### blog_tags
**配列形式**で指定してください（文字列ではありません）：

```yaml
# ✅ 正しい
blog_tags:
  - HTML
  - 初心者向け
  - 基礎知識

# ❌ 間違い
blog_tags: "HTML, 初心者向け"
```

#### article_number
**数値型**で指定してください（文字列ではありません）：

```yaml
# ✅ 正しい
article_number: 3.01
article_number: 1.02

# ❌ 間違い
article_number: "3.01"
```

#### created_at / updated_at
**YYYY-MM-DD形式の文字列**で指定してください：

```yaml
# ✅ 正しい
created_at: 2025-01-21
updated_at: ''  # 更新がない場合

# ❌ 間違い
created_at: 2025/01/21
created_at: January 21, 2025
```

### 2. Nuxt Content自動生成フィールド

以下のフィールドは、Nuxt Contentが自動生成するため、**フロントマターで指定不要**です：

- `_path` - ファイルパスから自動生成（例: `/article/html/3-01-html`）
- `body` - 本文コンテンツ（TOC含む）

### 3. カテゴリの取得方法

`category`フィールドは、フロントマターで指定せず、ファイルパス（`_path`）から自動抽出されます：

```
ファイルパス: content/article/html/3-01-html.md
↓
_path: /article/html/3-01-html
↓
type: article
category: html
slug: 3-01-html
```

### 4. ogp_imageフィールド

`ogp_image`はOGP（Open Graph Protocol）専用の画像URLです。`eyecatch`はぼかし加工された背景画像のため、SNSシェア時の画像としては不適切です。`ogp_image`を指定すると、`og:image`と`twitter:image`にこの値が使用されます。

```yaml
# ✅ ogp_imageを指定（SNSシェア時にこの画像が表示される）
ogp_image: https://mesa.ink/ogp.webp
eyecatch: https://res.cloudinary.com/dqlzsiigv/image/upload/e_blur:100/v1715956556/blog/eyecatch/heya_blue_ytiasy.webp

# ogp_imageを省略した場合はeyecatchがOGP画像として使用される
```

---

## 🚫 廃止済みフィールド

以下のフィールドは**廃止済み**です。新しい記事では使用しないでください。

| フィールド | 代替 | 理由 |
|-----------|------|------|
| `article_title` | なし | 廃止済み |
| `keyword` | なし | 廃止済み |
| `head` (`head.meta`, `head.link`, `head.image`) | `ogp_image` | メタタグは`useHead`で自動設定。OGP画像は`ogp_image`フィールドに移行 |

---

## 🛠️ メタデータ自動生成スクリプト

`difficulty`、`estimatedReadTime`、`hasQuiz`、`goals`フィールドは、以下のスクリプトで自動生成できます：

```bash
# プレビュー（変更なし）
node scripts/add-article-metadata.js --dry-run

# 実行（ファイル更新）
node scripts/add-article-metadata.js
```

---

## 📚 参考情報

### 型定義
- [types/article.ts](../types/article.ts) - 記事の型定義

### 使用箇所
- **記事詳細ページ**: [pages/[type]/[category]/[slug].vue](../pages/[type]/[category]/[slug].vue)
- **記事一覧**: [pages/index.vue](../pages/index.vue)
- **関連記事**: [composables/useRelatedArticles.ts](../composables/useRelatedArticles.ts)
- **今日の一本**: [composables/useTodaysPick.ts](../composables/useTodaysPick.ts)
- **検索**: [composables/useAdvancedSearch.ts](../composables/useAdvancedSearch.ts)

### メンテナンススクリプト
- `scripts/add-article-metadata.js` - メタデータ自動追加
- `scripts/fix-missing-frontmatter.js` - フロントマター自動追加
- `scripts/fix-all-yaml.js` - YAML修正一括実行

---

## 🔄 更新履歴

- **2026-03-06**: 初版作成（コードベースから仕様を抽出）
