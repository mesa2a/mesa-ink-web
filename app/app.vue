<!-- app.vue -->
<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup>
// グローバルな設定はレイアウトファイルで行う
</script>

<style lang="scss">
:root {
  --color-primary: #e11d48;
  --color-primary-dark: #be123c;
  --color-secondary: #d65654;
  --color-accent: #f59e0b;
  --color-accent-dark: #d97706;
  --color-success: #10b981;
  --color-success-dark: #059669;
  --color-heading-background: #fecdd3;
  --color-background: #fff7f2;
  --color-background-light: #fffaf7;
  --color-surface: #ffffff;
  --color-surface-muted: #fff1f2;
  --color-border-soft: rgba(148, 113, 113, 0.18);
  --color-text: #2b2528;
  --color-text-light: #655f63;
  --color-text-muted: #766b71;
  --color-link: #e11d48;
  --tone-paper: #fffaf7;
  --tone-paper-warm: #fff7ef;
  --tone-petal: #fff1f2;
  --tone-linen: #fffdf9;
  --tone-mint: #eef9f4;
  --tone-honey: #fff5d9;
  --tone-ink: #2b2528;
  --tone-line: rgba(148, 113, 113, 0.16);
  --tone-rose-line: rgba(225, 29, 72, 0.12);
  --tone-about-pink: #ffa9be;
  --tone-about-rose: #f47c9e;
  --tone-about-yellow: #ffd451;
  --tone-about-blue: #9bdff3;
  --tone-about-ink: #59596f;
  --tone-about-muted: #6e6e84;
  --tone-about-line: rgba(89, 89, 111, 0.14);
  --tone-page: #fffdfb;
  --tone-pink-line: rgba(244, 124, 158, 0.22);
  --tone-pink-line-strong: rgba(225, 29, 72, 0.32);
  /* ステータス表示（Alertなど） */
  --color-error-bg: #fd8291;
  --color-warning-bg: #fae2b6;
  --color-info-bg: #a8c2fa;
  /* キャラクター会話の吹き出し */
  --color-dialog-bg: #f8e1e1;
  --color-dialog-text: #333333;
  /* 記事難易度バッジ */
  --color-difficulty-beginner-bg: rgba(255, 169, 190, 0.2);
  --color-difficulty-beginner-text: #b84e62;
  --color-difficulty-intermediate-bg: rgba(255, 212, 81, 0.24);
  --color-difficulty-intermediate-text: #7c6615;
  --color-difficulty-advanced-bg: rgba(155, 223, 243, 0.24);
  --color-difficulty-advanced-text: #34758a;
  /* モーション（短く・柔らかく。派手な動きは使わない） */
  --motion-quick: 0.2s;
  --motion-soft: 0.45s;
  --motion-ease: cubic-bezier(0.22, 1, 0.36, 1);
  /* 角丸スケール（これ以外の値は原則使わない） */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-pill: 9999px;
  --tone-card-radius: var(--radius-md);
  /* 影（2026-11-12 解禁）。ローズを少し混ぜた、やわらかい影にする */
  --shadow-paper: 0 1px 3px rgba(84, 52, 58, 0.06);
  --shadow-soft: 0 1px 2px rgba(84, 52, 58, 0.04), 0 8px 24px -6px rgba(84, 52, 58, 0.1);
  --shadow-lift: 0 2px 6px rgba(84, 52, 58, 0.05), 0 22px 44px -14px rgba(190, 18, 60, 0.28);
  /* グラデーション（2026-11-12 解禁） */
  --gradient-brand: linear-gradient(120deg, #be123c 0%, #e11d48 50%, #ee3d6d 100%);
  --gradient-soft: linear-gradient(180deg, #fff5f7 0%, #fffdfb 100%);
  /* z-indexスケール（ROレイアウト等で使用） */
  --z-mobile-menu: 900;
  --z-scroll-top: 950;
  --z-sidetoc: 1000;
  --z-header: 1300;
  --z-skip-nav: 1400;
  --z-modal-backdrop: 1500;
  --z-modal: 1510;
  --z-toast: 1600;
  --mobile-fixed-menu-height: 125px;
  --mobile-fixed-menu-offset: calc(20px + env(safe-area-inset-bottom));
  --mobile-fixed-menu-clearance: calc(var(--mobile-fixed-menu-height) + var(--mobile-fixed-menu-offset) + 1rem);
  --safe-area-top: env(safe-area-inset-top, 0px);
  --safe-area-right: env(safe-area-inset-right, 0px);
  --safe-area-bottom: env(safe-area-inset-bottom, 0px);
  --safe-area-left: env(safe-area-inset-left, 0px);
  --site-header-height: 60px;
  --site-header-clearance: calc(var(--site-header-height) + var(--safe-area-top));
  --focus-ring: #8b4258;
  --mobile-nav-clearance: 0px;
}

.light-mode {
  --color-primary: #e11d48;
  --color-secondary: #d65654;
  --color-accent: #f59e0b;
  --color-heading-background: #ffe4e6;
  --color-background: #fff7f2;
  --color-background-light: #ffffff;
  --color-surface: #ffffff;
  --color-surface-muted: #fff1f2;
  --color-border-soft: rgba(148, 113, 113, 0.18);
  --color-text: #2b2528;
  --color-text-light: #655f63;
  --color-text-muted: #766b71;
  --color-link: #e11d48;
  --tone-paper: #fffaf7;
  --tone-paper-warm: #fff7ef;
  --tone-petal: #fff1f2;
  --tone-linen: #fffdf9;
  --tone-mint: #eef9f4;
  --tone-honey: #fff5d9;
  --tone-ink: #2b2528;
  --tone-line: rgba(148, 113, 113, 0.16);
  --tone-rose-line: rgba(225, 29, 72, 0.12);
  --tone-about-pink: #ffa9be;
  --tone-about-rose: #f47c9e;
  --tone-about-yellow: #ffd451;
  --tone-about-blue: #9bdff3;
  --tone-about-ink: #59596f;
  --tone-about-line: rgba(89, 89, 111, 0.14);
  --tone-card-radius: var(--radius-md);
}

@font-face {
  font-family: 'DEVGothic';
  src: url('/fonts/UDEVGothic-Regular.ttf') format('truetype');
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}
// @font-face {
//   font-family: 'honoka';
//   src: url('/fonts/honoka.otf') format('opentype');
// }
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* 動きが苦手なユーザーにはアニメーションを止める（OS設定を尊重） */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

/* ===== View Transitions: すべてのページをやさしくつなぐ =====
   - ページ全体: 古い画面は下に残したまま、新しい画面が少し下から浮かび上がって重なる
     （古い画面を先に消すと、あいだに真っ白なコマが挟まる。録画して確かめた）
   - 固定ヘッダー: 自分の層に分けて、動かさない（components/TheHeader.vue の .head）
   - 連載タイル → 表紙、記事カード → 記事: 同じ要素が形を変えてつながる */
::view-transition-old(root) {
  animation: none;
}

::view-transition-new(root) {
  animation: mesa-page-in 0.46s cubic-bezier(0.22, 1, 0.36, 1) both;
}

/* 既定の重ね合わせ（plus-lighter）は面が明るく光るので使わない */
::view-transition-old(root),
::view-transition-new(root) {
  mix-blend-mode: normal;
}

@keyframes mesa-page-in {
  from { opacity: 0; transform: translateY(12px); }
}

/* 固定ヘッダーは常にいちばん上。新しいヘッダーだけを出し、重ねてフェードさせない */
::view-transition-group(site-header) {
  z-index: 100;
  animation: none;
}

::view-transition-old(site-header) {
  display: none;
}

::view-transition-new(site-header) {
  animation: none;
}

/* ページの見出し。押したリンクの文字や、前のページの見出しがここへつながる
   （composables/usePageTitleTransition.ts） */
[data-vt-page-title] {
  view-transition-name: page-title;
}

/* 形を変えてつながる要素。ゆっくり止まるイージングでそろえる */
::view-transition-group(article-image),
::view-transition-group(article-title),
::view-transition-group(page-title),
::view-transition-group(search-field),
::view-transition-group(series-surface),
::view-transition-group(series-title),
::view-transition-group(series-motif) {
  animation-duration: 0.54s;
  animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
}

/* 記事の画像は、移動のあいだ元のサムネイルを見せたままにする。
   新しい側の画像の読み込みが遅れても、途中で消えない */
::view-transition-group(article-image) {
  overflow: clip;
  border-radius: 8px;
}

::view-transition-old(article-image),
::view-transition-new(article-image) {
  width: 100%;
  height: 100%;
  object-fit: cover;
  mix-blend-mode: normal;
}

::view-transition-old(article-image) {
  animation: none;
}

/* ブラウザ標準のフェードは加算合成（plus-lighter）をアニメーションで掛ける。
   古い画像を残したままだと白飛びするので、新しい画像は自前のフェードで重ねる */
::view-transition-new(article-image) {
  animation: mesa-fade-in 0.32s ease both;
}

@keyframes mesa-fade-in {
  from { opacity: 0; }
}

/* 連載の面は、引き伸ばさずに切り抜いて広げる */
::view-transition-group(series-surface) {
  overflow: clip;
  border-radius: 1.75rem;
}

::view-transition-old(series-surface),
::view-transition-new(series-surface) {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: left top;
  mix-blend-mode: normal;
}

/* 新しい面を最初から見せ、古い面はすぐ消す（引き伸ばされた中身を透けさせない） */
::view-transition-new(series-surface) {
  animation: none;
}

::view-transition-old(series-surface) {
  animation: mesa-surface-out 0.2s ease both;
}

@keyframes mesa-surface-out {
  to { opacity: 0; }
}

/* 見出しは行数や文字が変わることがある。古い文字は早めに消して、二重に見せない */
::view-transition-old(series-title),
::view-transition-old(article-title),
::view-transition-old(page-title) {
  animation-duration: 0.14s;
}

/* 面の上に、見出しとイラストを重ねる */
::view-transition-group(series-title),
::view-transition-group(series-motif),
::view-transition-group(article-title),
::view-transition-group(page-title) {
  z-index: 2;
}

/* 前のページに表紙へつながるものが無いとき（ヘッダーのリンクなど）は、表紙を上からそっと下ろす */
::view-transition-new(series-surface):only-child {
  animation: mesa-cover-in 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
}

::view-transition-old(series-surface):only-child {
  animation: mesa-cover-out 0.22s ease both;
}

@keyframes mesa-cover-in {
  from { opacity: 0; transform: translateY(-18px); }
}

@keyframes mesa-cover-out {
  to { opacity: 0; }
}

::view-transition-group(article-hero) {
  animation-duration: 360ms;
  animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
}

::view-transition-image-pair(article-hero) {
  isolation: auto;
}

::view-transition-old(article-hero),
::view-transition-new(article-hero) {
  animation: none;
  mix-blend-mode: normal;
}

/* 「動きを減らす」設定の人には、位置を動かさないフェードだけを出す。
   何も出さないと画面がいきなり切り替わるため（nuxt.config.ts の app.viewTransition: 'always'） */
@media (prefers-reduced-motion: reduce) {
  /* 形を変えてつながる要素は作らない。ヘッダーも含めて、ページ全体の1枚にまとめる */
  :root * {
    view-transition-name: none !important;
  }

  /* 古い画面は下に残したまま、位置も大きさも動かさない */
  ::view-transition-group(*),
  ::view-transition-old(*) {
    animation: none !important;
  }

  /* 新しい画面は、透明度だけを変えて重ねる */
  ::view-transition-new(*) {
    animation: mesa-fade-in 0.26s ease both !important;
  }
}

/* テキスト選択はブランドのローズで淡く */
::selection {
  background: rgba(255, 169, 190, 0.45);
  color: var(--color-text);
}

/* キーボード操作時のフォーカス表示（全インタラクティブ要素共通） */
a:focus-visible,
button:focus-visible,
input:focus-visible,
select:focus-visible,
textarea:focus-visible,
summary:focus-visible,
[role="button"]:focus-visible,
[tabindex]:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.game-wrapper :where(a, button, input, select, textarea, [tabindex]):focus-visible {
  outline: 3px solid var(--focus-ring) !important;
  outline-offset: 2px;
}

html, body {
  width: 100%;
  max-width: 100vw;
  overflow-x: clip;
  margin: 0;
  padding: 0;
  background-color: var(--color-background-light);
  -webkit-tap-highlight-color: transparent;
}

/* GPU加速によるテキストアンチエイリアス改善 */
/* transformはposition:fixedの親要素に適用するとfixedが機能しなくなるため、
   直接body要素には適用せず、個別の要素に適用 */
p, span, a, h1, h2, h3, h4, h5, h6, li, td, th, label, button, input, textarea, select {
  transform: rotate(0.03deg);
}

:root {
  letter-spacing: 0;
  font-family: 'M PLUS Rounded 1c', 'Noto Sans JP', sans-serif;
  font-weight: 500;
  font-size: 1rem;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

/* 見出しの文字組み: かなを詰め（palt）、行の長さをそろえて折り返す */
h1, h2, h3, h4 {
  font-feature-settings: "palt";
  text-wrap: balance;
}

.wrapper {
  overflow-x: clip;
  // background-image: url('/bg.webp');
  background-size: 400px;
  background-color: var(--color-background-light);
  color: var(--color-text);
  width: 100%;
  max-width: 100vw;
  margin: 0;
  padding: 0;
}

@media (max-width: 425px) {
  :root {
    --mobile-nav-clearance: calc(76px + env(safe-area-inset-bottom));
  }

  .wrapper {
    padding-bottom: var(--mobile-nav-clearance);
  }
}
.light-mode{
  .wrapper{
    background-image: none;
    background-color: var(--color-background-light);
  }
}

.header {
  background-color: var(--color-background-light);
  color: var(--color-text);
  // box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  position: sticky;
  top: 0;
  z-index: 99999;
  // height: 64px;
}

@media (min-width: 768px) {
  .header .head nav > a {
    position: relative;
    white-space: nowrap;
    padding: 0.55rem 0.75rem;
    color: #5a4a51;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-decoration: none;
    transition: color 0.24s ease, transform 0.24s ease;
  }

  .header .head nav > a::after {
    content: '';
    position: absolute;
    left: 0.75rem;
    right: 0.75rem;
    bottom: 0.3rem;
    height: 2px;
    border-radius: var(--radius-pill);
    background: var(--tone-about-rose);
    transform: scaleX(0);
    transform-origin: center;
    transition: transform var(--motion-quick) var(--motion-ease);
  }

  .header .head nav > a:hover::after,
  .header .head nav > a.router-link-active::after {
    transform: scaleX(1);
  }

  .header .head nav > a:hover {
    color: #be123c;
    transform: translateY(-1px);
  }

  .header .head nav > a.router-link-active {
    color: #9f1239;
  }
}

@media (max-width: 768px) {
  .header{
  background-color: var(--color-background-light);
  box-shadow: none;
  position: relative;
}
}
@media (max-width: 428px) {
  .header{
    background-color: transparent;
    // margin-bottom: 12px;  
  }
}

.light-mode{
  .header{
    background-color: var(--color-accent);
  }
}

.footer {
  // margin-top: 0.5rem;
  position: sticky;
  top: 100vh;
  contain: layout paint;
}

.mesa-soft-page {
  min-height: 100%;
  background-color: #fffdfb;
  color: var(--tone-ink);
}

.mesa-section-band {
  position: relative;
  background: var(--tone-petal);
  border-top: 1px solid var(--tone-about-line);
  border-bottom: 1px solid var(--tone-about-line);
}

.mesa-soft-card,
.mesa-soft-panel {
  background: var(--color-surface);
  border: 1px solid var(--tone-line);
  border-radius: var(--tone-card-radius);
  box-shadow: var(--shadow-soft);
  backdrop-filter: blur(12px);
}

.mesa-soft-card {
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
              box-shadow 0.28s cubic-bezier(0.22, 1, 0.36, 1),
              border-color 0.28s ease;
}

.mesa-soft-card:hover {
  transform: translateY(-3px);
  border-color: rgba(244, 124, 158, 0.26);
  box-shadow: var(--shadow-lift);
}

.mesa-section-dots {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 0;
}

.mesa-section-dots > span {
  width: 0.35rem;
  height: 0.35rem;
  border-radius: 999px;
  background: var(--tone-about-pink);
}

.mesa-section-dots > span:nth-child(2) {
  background: var(--tone-about-yellow);
}

.mesa-section-dots > span:nth-child(3) {
  background: var(--tone-about-blue);
}

@media (max-width: 768px), (pointer: coarse) and (max-width: 1024px) and (min-height: 501px) {
  html:has(.game-wrapper) {
    scroll-padding-bottom: var(--mobile-fixed-menu-clearance);
  }
}

@media (any-pointer: coarse) {
  .game-wrapper :where(button, select, input:not([type='checkbox']):not([type='radio']), textarea, [role='button']) {
    min-height: 2.75rem !important;
    touch-action: manipulation;
  }

  .game-wrapper :where(button, [role='button']) {
    min-width: 2.75rem;
  }
}

@media (max-width: 768px) and (any-pointer: coarse) {
  .game-wrapper :where(select, input:not([type='checkbox']):not([type='radio']), textarea) {
    font-size: 1rem !important;
  }
}

@media (pointer: coarse) and (max-height: 500px) and (orientation: landscape) {
  .game-wrapper {
    --mobile-fixed-menu-clearance: calc(1rem + var(--safe-area-bottom));
  }
}
</style>
