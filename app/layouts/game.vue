<!-- layouts/game.vue -->
<template>
  <div class="wrapper game-wrapper">
    <a href="#main-content" class="skip-nav">メインコンテンツへスキップ</a>
    <div class="flex min-h-screen flex-col">
      <header class="header game-header z-10 relative">
        <GameHeader />
      </header>
      <main id="main-content" class="flex-1 fade" tabindex="-1">
        <slot />
      </main>
      <footer class="footer">
        <GameFooter />
      </footer>
      <ScrollTopButton />
    </div>
    <RoMobileFixedMenu :gameMode="true" :latest-article-path="latestArticlePath" />
  </div>
</template>

<script setup>
import { serializeJsonLd } from '~/utils/jsonLd'

// モバイルメニューの新着記事リンク用
const { data: latestArticleData } = await useAsyncData(
  'ro-blog-latest-article-path',
  () => queryCollection('roBlog')
    .select('path', 'created_at', 'article_number')
    .where('isArchived', '=', false)
    .order('created_at', 'DESC')
    .order('article_number', 'DESC')
    .limit(1)
    .all(),
  { server: true, lazy: false }
)

const latestArticlePath = computed(() => latestArticleData.value?.[0]?.path || '/ro')

// ゲームセクション用の構造化データ（定数なのでcomputedは不要、オブジェクトをそのまま使用）
const gameOrganizationStructuredData = serializeJsonLd({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'めされよ！ーらぐなろくー',
  url: 'https://mesa.ink/ro',
  description: 'ラグナロクオンラインのプレイ日記、攻略情報を綴るブログサイト。',
})

useHead({
  htmlAttrs:{
    lang: 'ja'
  },
  script: [
    {
      type: 'application/ld+json',
      innerHTML: gameOrganizationStructuredData
    }
  ]
});
</script>

<style lang="scss">
/* スキップナビゲーション */
.skip-nav {
  position: absolute;
  top: -100%;
  left: 50%;
  transform: translateX(-50%);
  z-index: var(--z-skip-nav);
  padding: 0.75rem 1.5rem;
  background: #cb312f;
  color: white;
  border-radius: 0 0 8px 8px;
  font-weight: 600;
  text-decoration: none;
  transition: top 0.2s ease;

  &:focus {
    top: 0;
  }
}

#main-content:focus {
  outline: none !important;
}

/* ローズ（赤）系カラー変数 - tech-blogと同じカラーテーマ */
.game-wrapper {
  --color-primary: #b94466;
  --color-secondary: #ef83a0;
  --color-accent: #ffd9e2;
  --color-heading-background: #ffd9e2;
  --color-background: #fff2f5;
  --color-background-light: #fff8f1;
  --color-text: #5a4750;
  --color-text-light: #7a6670;
  --color-text-muted: #7a6670;
  --color-border: #ffd9e2;
  --color-border-light: #fff0f4;
  --color-link: #b94466;

  --game-color-primary: #b94466;
  --game-color-secondary: #d96b86;
  --game-color-accent: #f6a8c0;
  --game-color-heading-background: #fff2f5;
  --game-color-background: #fff2f5;
  --game-color-background-light: #fff6ef;

  background-color: #fff8f1;
  background-image: radial-gradient(rgba(247, 155, 180, 0.12) 2px, transparent 2px);
  background-size: 22px 22px;
  min-height: 100vh;
  min-height: 100dvh;
  font-size: 0.9375rem;
}

.game-header {
  background-color: var(--game-color-background-light, #fff6ef);
}

/* 記事エリアの背景を透明に（ページ背景と統一） */
.game-wrapper main .article {
  background-color: transparent;
}

/* 記事本文エリアの背景も透明に */
.game-wrapper main .content_doc {
  background-color: transparent;
}

/* 記事カードのタグ */
.game-wrapper .article-tag {
  background-color: var(--color-primary) !important;
}

/* 読了関連UIを非表示（日記なので不要） */
.game-wrapper .read-badge,
.game-wrapper .read-check-component,
.game-wrapper .progress-bar-container,
.game-wrapper [data-testid="read-filter-buttons"] {
  display: none !important;
}

/* 記事カードのスタイル（ポラロイド風：写真の白フチ＋わずかな傾き） */
.game-wrapper .masonry-grid {
  grid-gap: 30px 26px;
}

.game-wrapper .postlistmode {
  background: #ffffff !important;
  background-color: #ffffff !important;
  border: 1px solid #ffffff !important;
  border-radius: 4px !important;
  /* ポラロイド：左右と上は細フチ、写真下〜本文側に厚い白フチ。
     上部にテープを貼る余白を確保 */
  padding: 18px 14px 0 !important;
  box-shadow:
    0 1px 0 rgba(0, 0, 0, 0.03),
    0 10px 22px rgba(176, 135, 148, 0.22),
    0 2px 6px rgba(176, 135, 148, 0.12) !important;
  position: relative;
  overflow: visible !important; /* テープがカード外にはみ出せるように */
}

/* マスキングテープ（カード上辺中央に半透明で貼る） */
.game-wrapper .postlistmode::before {
  content: "";
  position: absolute;
  top: -0.45rem;
  left: 50%;
  width: 4.8rem;
  height: 0.95rem;
  transform: translateX(-50%) rotate(-2.4deg);
  background:
    linear-gradient(90deg, rgba(255, 255, 255, 0.18), transparent 24% 76%, rgba(255, 255, 255, 0.16)),
    rgba(246, 168, 192, 0.38);
  border-left: 1px dashed rgba(255, 255, 255, 0.54);
  border-right: 1px dashed rgba(255, 255, 255, 0.54);
  box-shadow: 0 2px 4px rgba(116, 95, 104, 0.08);
  z-index: 3;
  pointer-events: none;
}

/* 写真：白フチの中のプリント。下に厚めの余白を作りポラロイドらしく */
.game-wrapper .postlistmode .vt-hero {
  border-radius: 2px;
  border: 1px solid #efe2e6;
  /* プリントのマット感（内側のごく薄い影） */
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.6),
              inset 0 -1px 3px rgba(120, 90, 100, 0.08);
}

/* 写真の下＝ポラロイドの厚い余白。本文(.p-6)を余白の中のキャプション扱いに（左寄せ） */
.game-wrapper .postlistmode .p-6 {
  background: #ffffff !important;
  padding: 14px 8px 18px !important;
}

/* キャプションを手書き風フォントに */
.game-wrapper .postlistmode .article-title {
  font-family: 'Yusei Magic', 'M PLUS Rounded 1c', sans-serif;
  letter-spacing: 0.02em;
}
.game-wrapper .postlistmode .p-6 > span:first-child {
  font-family: 'Yusei Magic', 'M PLUS Rounded 1c', sans-serif;
}

/* カードごとにわずかに傾ける（散らした写真の雰囲気） */
.game-wrapper .masonry-item:nth-child(3n+1) .postlistmode { transform: rotate(-0.5deg); }
.game-wrapper .masonry-item:nth-child(3n+2) .postlistmode { transform: rotate(0.3deg); }
.game-wrapper .masonry-item:nth-child(3n)   .postlistmode { transform: rotate(0.6deg); }

/* ホバー：傾きを戻して少し持ち上げる（拾い上げた写真の感じ） */
.game-wrapper .postlistmode:hover {
  transform: rotate(0deg) translateY(-3px);
  box-shadow:
    0 1px 0 rgba(0, 0, 0, 0.03),
    0 20px 38px rgba(176, 135, 148, 0.3),
    0 4px 10px rgba(176, 135, 148, 0.16) !important;
  z-index: 2;
}

/* フィルターボタン（有効時） */
.game-wrapper .filter-btn.bg-rose-500,
.game-wrapper .filter-btn.active {
  background-color: var(--color-primary) !important;
}

/* タグボタン選択時 */
.game-wrapper .tag-btn.bg-rose-500,
.game-wrapper .tag.bg-rose-500,
.game-wrapper .tag-btn.active {
  background-color: var(--color-primary) !important;
  color: white !important;
}

/* 未選択タグも淡ピンクに（スロウスタート風） */
.game-wrapper .tag.bg-gray-200 {
  background-color: #fff2f5 !important;
  color: #6f5963 !important;
}
.game-wrapper .tag.bg-gray-200:hover {
  background-color: #ffe5ec !important;
  color: var(--color-primary) !important;
}

/* 検索入力フォーカス */
.game-wrapper input:focus {
  border-color: #e06d8a !important;
  box-shadow: 0 0 0 3px rgba(224, 109, 138, 0.1) !important;
  outline: none;
}

/* アコーディオンヘッダー */
.game-wrapper .accordion-header:hover {
  color: #e06d8a;
}

/* タグアコーディオン内のタグ */
.game-wrapper .tag-filter .tag.selected,
.game-wrapper .filter-tags .tag.selected {
  background-color: var(--color-primary) !important;
  color: white !important;
}

/* ページ見出し */
.game-wrapper .section-heading {
  color: var(--color-primary);
}

/* スクロールトップボタン */
.game-wrapper .scroll-top-btn {
  background-color: var(--color-primary);

  &:hover {
    background-color: #a83d5d;
  }
}

/* ========================================
   記事詳細ページ用スタイル
   ======================================== */

/* テロップ型タイトル（game-wrapperでは背景上書き不要） */
.game-wrapper #triangle {
  display: none;
}

/* タグリスト */
.game-wrapper .tag-list .tag,
.game-wrapper .meta-tags .tag {
  background-color: var(--color-primary) !important;
  color: white !important;
}

/* 記事メタ情報の背景 */
.game-wrapper .article-meta {
  background: rgba(255, 228, 230, 0.8) !important;
  border-color: rgba(224, 109, 138, 0.2) !important;

  &::before {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='25' height='25' viewBox='0 0 20 20'%3E%3Cg fill-opacity='0.1'%3E%3Cpolygon fill='%23f6a8c0' points='20 10 10 0 0 0 20 20'/%3E%3Cpolygon fill='%23f6a8c0' points='0 10 0 20 10 20'/%3E%3C/g%3E%3C/svg%3E") !important;
  }
}

/* タイトルパネルの背景（article-metaと統一）- 記事詳細ページのみ */
.game-wrapper #eyecatch .article-title {
  background: rgba(255, 228, 230, 0.8) !important;
  border-color: rgba(224, 109, 138, 0.2) !important;
  color: #a23c5c !important;
  font-size: 1.75rem !important;

  &::before {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='25' height='25' viewBox='0 0 20 20'%3E%3Cg fill-opacity='0.1'%3E%3Cpolygon fill='%23f6a8c0' points='20 10 10 0 0 0 20 20'/%3E%3Cpolygon fill='%23f6a8c0' points='0 10 0 20 10 20'/%3E%3C/g%3E%3C/svg%3E") !important;
  }

  @media (max-width: 768px) {
    font-size: 1.375rem !important;
  }

  @media (max-width: 520px) {
    font-size: 1.2rem !important;
  }
}

/* メタカード（日付・コピーボタン） */
.game-wrapper .meta-card {
  &:hover {
    background-color: #fff6ef;
  }
}

.game-wrapper .meta-copy-card.copied {
  background-color: var(--color-primary);
  color: white;
}

/* いいねボタン */
.game-wrapper .like-button {
  &:hover {
    background-color: #fff6ef;
  }

  &.liked {
    color: var(--color-primary);
  }
}

/* 前後記事ナビゲーション */
.game-wrapper .article-pagination {
  .prev-link,
  .next-link {
    &:hover {
      background-color: #fff6ef;
      border-color: #e06d8a;
    }
  }

  .pagination-arrow {
    color: var(--color-primary);
  }
}

/* カテゴリトップに戻るボタンを非表示（ゲームログでは不要） */
.game-wrapper .category-back {
  display: none !important;
}

/* 関連記事セクション */
.game-wrapper .related-articles {
  .related-article-card {
    &:hover {
      border-color: #e06d8a;
    }
  }

  .section-title {
    color: var(--color-primary);
  }
}

/* サイドバー目次 */
.game-wrapper .sidetoc {
  a {
    &:hover {
      color: var(--color-primary);
    }

    &.active {
      color: var(--color-primary);
      border-left-color: var(--color-primary);
    }
  }
}

/* 見出しスタイル（h2, h3） */
.game-wrapper .content_doc {
  h2 {
    border-left-color: #e06d8a !important;
    background-color: var(--color-heading-background) !important;
  }

  h3 {
    border-bottom-color: #e06d8a !important;
  }

  /* リンク */
  a {
    color: #c44e6e;

    &:hover {
      color: #a23c5c;
    }
  }

  /* コードブロックのハイライト */
  code {
    background-color: #fff6ef;
  }

  /* 引用 */
  blockquote {
    border-left-color: #e06d8a;
    background-color: #fff8f1;
  }

  /* リストマーカー */
  ul > li::marker {
    color: #e06d8a;
  }

  ol > li::marker {
    color: #e06d8a;
  }
}

/* アイキャッチ画像の装飾 */
.game-wrapper #eyecatch {
  &::before {
    background: linear-gradient(135deg, #e06d8a 0%, #d96b86 100%);
  }
}

/* キャラクター情報 - 背景は透明に */
.game-wrapper #chara-info {
  background: transparent;
}

/* ページネーション */
.game-wrapper .pagination {
  .page-link {
    &:hover {
      background-color: #fff6ef;
      color: var(--color-primary);
    }

    &.active {
      background-color: var(--color-primary);
      color: white;
    }
  }
}

/* パンくずリストのリンク */
.game-wrapper .breadcrumb-link {
  &:hover {
    color: var(--color-primary) !important;
    background-color: rgba(224, 109, 138, 0.1) !important;
  }
}

/* メタタグの区切り線 */
.game-wrapper .meta-tags {
  border-bottom-color: rgba(224, 109, 138, 0.15) !important;
}

/* メタカードのフォーカス時 */
.game-wrapper .meta-card {
  &:focus {
    outline-color: #d96b86 !important;
  }

  &:focus-visible {
    outline-color: #d96b86 !important;
    box-shadow: 0 0 0 4px rgba(224, 109, 138, 0.2) !important;
  }
}

/* テーブル */
.game-wrapper table {
  th {
    background-color: #f6a8c0 !important;
    border-bottom-color: #e06d8a !important;
  }

  tr:nth-child(even) td {
    background-color: #fff6ef !important;
  }

  tr:hover td {
    background-color: rgba(224, 109, 138, 0.1) !important;
  }
}

/* リストのマーカー */
.game-wrapper .content_doc ul li::before {
  color: #f6a8c0 !important;
}

.game-wrapper .content_doc ul ul li::before {
  color: #d96b86 !important;
}

.game-wrapper .content_doc ol li::before {
  color: #f6a8c0 !important;
}

.game-wrapper .content_doc ol ol li::before {
  color: #d96b86 !important;
}

/* サイドバー目次のアクセント */
.game-wrapper .sidetoc > ul > li::before {
  background-color: #f6a8c0 !important;
}

.game-wrapper .sidetoc > ul > li:has(a.active)::before {
  background-color: #d96b86 !important;
}

.game-wrapper .sidetoc ul > li ul > li::before {
  color: #f6a8c0 !important;
}

.game-wrapper .sidetoc ul > li:has(a.active) ul > li::before {
  color: #d96b86 !important;
}

/* ========================================
   いいねボタン（ArticleLikes）
   ======================================== */

.game-wrapper .article-likes {
  background: rgba(255, 228, 230, 0.8) !important;
  border-color: rgba(224, 109, 138, 0.2) !important;

  &::before {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='25' height='25' viewBox='0 0 20 20'%3E%3Cg fill-opacity='0.05'%3E%3Cpolygon fill='%23f6a8c0' points='20 10 10 0 0 0 20 20'/%3E%3Cpolygon fill='%23f6a8c0' points='0 10 0 20 10 20'/%3E%3C/g%3E%3C/svg%3E") !important;
  }
}

.game-wrapper .like-button {
  &:hover {
    border-color: #e06d8a !important;
    background: #fff6ef !important;
    color: var(--color-primary) !important;
    box-shadow: 0 8px 25px rgba(224, 109, 138, 0.2) !important;
  }

  &.liked {
    background: linear-gradient(45deg, #f6a8c0, #e06d8a) !important;
    border-color: #e06d8a !important;
    color: white !important;
    box-shadow: 0 4px 15px rgba(224, 109, 138, 0.3) !important;

    &:hover {
      background: linear-gradient(45deg, #e06d8a, #c95a78) !important;
      border-color: #c95a78 !important;
      box-shadow: 0 6px 20px rgba(224, 109, 138, 0.4) !important;
    }
  }
}

.game-wrapper .like-stats .like-count {
  color: var(--color-primary) !important;
}

.game-wrapper .like-stats.count-changed .like-count {
  animation: gameCountScale 0.3s ease-out !important;
}

@keyframes gameCountScale {
  0%   { transform: scale(1);   color: var(--color-primary); }
  50%  { transform: scale(1.2); color: #a83d5d; }
  100% { transform: scale(1);   color: var(--color-primary); }
}
</style>

<style src="~/assets/css/game-polish.css"></style>
