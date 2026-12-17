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

/* ローズ（赤）系カラー変数 + 実物の机・紙マテリアル基盤 */
.game-wrapper {
  --paper-grain: url('~/assets/css/ro-paper-grain.svg');
  --color-primary: #9e3b57;
  --color-secondary: #c96b82;
  --color-accent: #e8d5c4;
  --color-heading-background: #f5e5dc;
  --color-background: #f3ece1;
  --color-background-light: #f6f0e6;
  --color-text: #4d3e3a;
  --color-text-light: #6e5d56;
  --color-text-muted: #76655e;
  --color-border: #d8c8b6;
  --color-border-light: #ebe2d5;
  --color-link: #8f3550;

  --game-color-primary: #9e3b57;
  --game-color-secondary: #b95a72;
  --game-color-accent: #e5c4cc;
  --game-color-heading-background: #f3eae0;
  --game-color-background: #f3ece1;
  --game-color-background-light: #f7f1e7;

  background-color: #f3ece1;
  background-image:
    var(--paper-grain),
    radial-gradient(ellipse 75% 55% at 14% 8%, rgba(255, 252, 245, 0.72), transparent 68%),
    radial-gradient(ellipse 68% 60% at 88% 92%, rgba(164, 134, 102, 0.14), transparent 70%),
    repeating-linear-gradient(
      90deg,
      rgba(132, 108, 82, 0.018) 0 1px,
      transparent 1px 18px
    ),
    linear-gradient(165deg, #f6f0e6 0%, #f1e9dc 52%, #ebe1d2 100%);
  background-size: 256px 256px, auto, auto, auto, auto;
  min-height: 100vh;
  min-height: 100dvh;
  font-size: 0.9375rem;
}

.game-header {
  background-color: transparent;
}

/* 記事コンテナ・記事エリアの背景を透明に（IT記事側の白背景漏れを防ぎ、机サーフェスを通す） */
.game-wrapper .main-container {
  background: transparent !important;
}

.game-wrapper main .article {
  background: transparent !important;
  background-color: transparent !important;
}

/* 記事本文エリアの背景も透明に */
.game-wrapper main .content_doc {
  background-color: transparent;
}

/* 記事カードのタグ（押せない分類表示：フラットな極小印字ラベルにして絞り込みボタンと明確に分離） */
.game-wrapper .article-tag {
  background: rgba(132, 108, 82, 0.09) !important;
  color: #6b574e !important;
  border: 0 !important;
  border-radius: 2px !important;
  padding: 0.14rem 0.45rem !important;
  font-size: 0.72rem !important;
  font-weight: 500 !important;
  box-shadow: none !important;
}

.game-wrapper .article-tag::before {
  content: "#";
  margin-right: 0.1rem;
  opacity: 0.65;
}

/* 読了関連UIを非表示（日記なので不要） */
.game-wrapper .read-badge,
.game-wrapper .read-check-component,
.game-wrapper .progress-bar-container,
.game-wrapper [data-testid="read-filter-buttons"] {
  display: none !important;
}

/* 記事カードのスタイル（印画紙ポラロイド：紙繊維・紙厚エッジ・自然な影・ちぎりマステ） */
.game-wrapper .masonry-grid {
  grid-gap: 32px 26px;
}

.game-wrapper .postlistmode {
  background:
    linear-gradient(rgba(255, 255, 255, 0.68), rgba(255, 255, 255, 0.56)),
    var(--paper-grain) 0 0 / 110px 110px,
    linear-gradient(112deg, #f6f4ef 0%, #ffffff 10%, #ffffff 38%, #f8f6f0 76%, #fffef9 95%, #eeebe3 100%) !important;
  border: 1px solid rgba(141, 124, 96, 0.22) !important;
  border-radius: 2px !important;
  /* ポラロイド：左右と上は細フチ、写真下〜本文側に厚い印画紙余白。上部にテープ余白 */
  padding: 16px 14px 0 !important;
  box-shadow:
    inset 1px 1px 0 #ffffff,
    1px 1px 0 #c7c3b8,
    1px 2px 3px rgba(74, 54, 33, 0.16),
    4px 8px 16px -4px rgba(80, 57, 36, 0.16) !important;
  position: relative;
  overflow: visible !important; /* テープがカード外にはみ出せるように */
}

/* マスキングテープ（記事詳細と同じ手でちぎったギザギザ切り口＋紙繊維） */
.game-wrapper .postlistmode::before {
  --card-tape-tint: rgba(235, 152, 168, 0.56);
  --card-tape-angle: -2.6deg;
  content: "";
  position: absolute;
  top: -0.58rem;
  left: 50%;
  width: 5.4rem;
  height: 1.18rem;
  transform: translateX(-50%) rotate(var(--card-tape-angle));
  background:
    var(--paper-grain) 40% 50% / 120px 120px,
    linear-gradient(102deg, rgba(255, 248, 240, 0.28), transparent 20% 78%, rgba(255, 242, 224, 0.24)),
    linear-gradient(72deg, transparent 68%, rgba(126, 74, 52, 0.12) 70%, rgba(255, 252, 242, 0.36) 72%, transparent 75%),
    var(--card-tape-tint);
  border: 0;
  box-shadow:
    inset 0 1px rgba(255, 255, 255, 0.58),
    inset 0 -1px rgba(114, 70, 48, 0.22);
  clip-path: polygon(
    2% 0, 99% 0, 98.2% 14%, 100% 28%, 98.5% 44%, 99.6% 62%, 98.4% 78%, 99.5% 100%,
    0 100%, 1.4% 82%, 0.2% 66%, 1.6% 48%, 0.4% 32%, 1.5% 16%
  );
  z-index: 3;
  pointer-events: none;
}

.game-wrapper .masonry-item:nth-child(3n+2) .postlistmode::before {
  --card-tape-tint: rgba(226, 206, 146, 0.62);
  --card-tape-angle: 1.9deg;
}

.game-wrapper .masonry-item:nth-child(3n) .postlistmode::before {
  --card-tape-tint: rgba(176, 204, 186, 0.58);
  --card-tape-angle: -1.4deg;
}

/* 写真：白フチの中のプリント。マット印画紙の繊細な沈み込み */
.game-wrapper .postlistmode .vt-hero {
  border-radius: 1px;
  border: 1px solid rgba(141, 124, 96, 0.22);
  box-shadow:
    inset 0 1px 2px rgba(62, 41, 22, 0.14),
    0 1px 0 rgba(255, 255, 255, 0.8);
}

/* 写真の下＝ポラロイドの厚い余白。本文(.p-6)は印画紙の繊維を透かす */
.game-wrapper .postlistmode .p-6 {
  background: transparent !important;
  padding: 14px 8px 18px !important;
}

/* キャプションを手書き風フォントに */
.game-wrapper .postlistmode .article-title {
  font-family: 'Yusei Magic', 'M PLUS Rounded 1c', sans-serif;
  color: #4b2d2d;
  letter-spacing: 0.02em;
}
.game-wrapper .postlistmode .p-6 > span:first-child {
  font-family: 'DEVGothic', ui-monospace, 'Yusei Magic', monospace;
  color: #7c675d;
  letter-spacing: 0.06em;
}

/* カードごとにわずかに傾ける（散らした写真の雰囲気） */
.game-wrapper .masonry-item:nth-child(3n+1) .postlistmode { transform: rotate(-0.5deg); }
.game-wrapper .masonry-item:nth-child(3n+2) .postlistmode { transform: rotate(0.3deg); }
.game-wrapper .masonry-item:nth-child(3n)   .postlistmode { transform: rotate(0.6deg); }

/* ホバー：傾きを戻して少し持ち上げる（拾い上げた写真の感じ） */
.game-wrapper .postlistmode:hover {
  transform: rotate(0deg) translateY(-3px);
  box-shadow:
    inset 1px 1px 0 #ffffff,
    1px 1px 0 #c7c3b8,
    2px 5px 8px rgba(74, 54, 33, 0.18),
    8px 16px 28px -6px rgba(74, 54, 33, 0.22) !important;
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

/* 未選択タグも机から浮く白ベースの押しボタン調に */
.game-wrapper .tag.bg-gray-200 {
  background:
    var(--paper-grain) 0 0 / 120px 120px,
    #ffffff !important;
  color: #4a3a34 !important;
}
.game-wrapper .tag.bg-gray-200:hover {
  background:
    var(--paper-grain) 0 0 / 120px 120px,
    #fffafb !important;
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

/* スクロールトップボタン（厚紙・インク調で机面に馴染ませる） */
.game-wrapper .scroll-top-btn,
.game-wrapper .scroll-top-button {
  background:
    var(--paper-grain) 0 0 / 120px 120px,
    linear-gradient(180deg, #a6405d 0%, #8b304a 100%) !important;
  border: 1px solid rgba(107, 38, 52, 0.65) !important;
  border-radius: 3px !important;
  color: #fffdf8 !important;
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.25),
    1px 1px 0 rgba(92, 34, 46, 0.45),
    2px 5px 12px -2px rgba(74, 54, 33, 0.28) !important;

  &:hover {
    background:
      var(--paper-grain) 0 0 / 120px 120px,
      linear-gradient(180deg, #953651 0%, #7a273f 100%) !important;
    filter: none !important;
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
    border-left-color: #a64d65;
    background-color: #f9f4ea;
    color: #4a3c38;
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

/* リストのマーカー（紙面上で見失わない落ち着いたインク色） */
.game-wrapper .content_doc ul li::before {
  color: #9e4860 !important;
}

.game-wrapper .content_doc ul ul li::before {
  color: #7b5e54 !important;
}

.game-wrapper .content_doc ol li::before {
  color: #9e4860 !important;
}

.game-wrapper .content_doc ol ol li::before {
  color: #7b5e54 !important;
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
