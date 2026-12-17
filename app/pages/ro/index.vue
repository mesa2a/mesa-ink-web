<!-- pages/index.vue -->
<template>
  <div class="game-top-page">
    <section class="desk-index" :class="{ 'is-tools-hidden': featuredTools.length === 0 }" aria-labelledby="desk-index-title">
      <div class="desk-index-sheet">
        <div class="desk-hero-visual">
          <ProgressiveHero class="desk-hero-image" />
          <div class="desk-hero-copy">
            <h1 id="desk-index-title" class="desk-index-title">
              <span>めされよ！</span>
              <span>- らぐなろく -</span>
            </h1>
            <p v-if="featuredTools.length > 0" class="desk-index-lead"><span>ラグナロクオンライン（RO）の</span><span>攻略メモ・考察・自作ツール置き場です。</span></p>
            <p v-else class="desk-index-lead"><span>ラグナロクオンライン（RO）の</span><span>攻略メモ・考察・プレイ日記置き場です。</span></p>
            <nav class="desk-shortcuts" :class="{ 'is-articles-only': featuredTools.length === 0 }" aria-label="トップページの案内">
              <template v-if="featuredTools.length > 0">
                <a href="#home-tools">ツールを使う <ArrowDown :size="14" aria-hidden="true" /></a>
                <a href="#article-index">記事を読む <ArrowDown :size="14" aria-hidden="true" /></a>
              </template>
              <template v-else>
                <a href="#article-index" class="desk-shortcut-primary">記事を読む <ArrowDown :size="15" aria-hidden="true" /></a>
                <NuxtLink to="/ro/about" class="desk-shortcut-secondary">このサイトについて <ArrowUpRight :size="14" aria-hidden="true" /></NuxtLink>
              </template>
            </nav>
          </div>
        </div>
      </div>

    </section>

    <section v-if="featuredTools.length > 0" id="home-tools" class="home-tools" aria-labelledby="home-tools-title">
      <div class="home-tools-inner">
        <div class="home-tools-head">
          <h2 id="home-tools-title" class="home-tools-title">よく使う（使ってほしい）ツール</h2>
          <NuxtLink to="/ro/tool" class="home-tools-all">ツール一覧へ</NuxtLink>
        </div>
        <div class="home-tools-grid">
          <NuxtLink
            v-for="tool in featuredTools"
            :key="tool.path"
            :to="tool.path"
            class="home-tool-card"
          >
            <span class="home-tool-icon" aria-hidden="true">
              <Sparkles v-if="tool.path === '/ro/tool/enchant'" :size="23" :stroke-width="1.6" />
              <MapPinned v-else :size="23" :stroke-width="1.6" />
            </span>
            <span class="home-tool-copy">
              <span class="home-tool-name">{{ tool.title }}</span>
              <span class="home-tool-desc">{{ tool.description }}</span>
            </span>
            <ArrowUpRight class="home-tool-arrow" :size="18" aria-hidden="true" />
          </NuxtLink>
        </div>
      </div>
    </section>

    <div id="article-index" v-if="articles && articles.length > 0" class="article-list-wrap" :class="{ 'is-tools-hidden': featuredTools.length === 0 }">
      <section>
        <div class="home-articles-heading" :class="{ 'is-direct-after-hero': featuredTools.length === 0 }">
          <div class="home-articles-heading-main">
            <h2>記事一覧</h2>
            <span class="home-articles-count">全{{ articles.length }}件</span>
          </div>
          <span class="home-articles-sub" aria-hidden="true">攻略メモ・考察・日記</span>
        </div>
        <RoArticleList
          :contentQuery="articles"
          :enableFilters="true"
          :showDraftNotice="false"
          tagFilterPosition="top"
        />
      </section>
    </div>

    <div v-else class="max-w-7xl px-2 md:px-5 pb-8 mx-auto">
      <div class="no-content">
        <p>現在、記事はありません。</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ArrowDown, ArrowUpRight, MapPinned, Sparkles } from 'lucide-vue-next'
import toolCatalog from '~/data/tool-catalog.json'

definePageMeta({
  layout: 'game',
  viewTransition: true
})

const runtimeConfig = useRuntimeConfig()

// 公開ツールを表示。featured を優先し、次に priority の高い順に並べる。
// featured が1件しかなくてもグリッドが埋まるよう、公開ツールを広く拾う。
const featuredTools = toolCatalog
  .filter(tool => tool.public)
  .slice()
  .sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1
    return (b.priority ?? 0) - (a.priority ?? 0)
  })
  .map(tool => ({
    ...tool,
    description: tool.featuredDescription || tool.description,
  }))

const { data: articles } = await useAsyncData(
  'ro-index-articles',
  () => {
    const query = queryCollection('roBlog')
      .select('path', 'title', 'eyecatch', 'created_at', 'blog_tags', 'article_number', 'isArchived')
      .order('created_at', 'DESC')
      .order('article_number', 'DESC')

    return runtimeConfig.public.isDev
      ? query.all()
      : query.where('isArchived', '=', false).all()
  },
  { server: true, lazy: false }
)

useGameMeta({
  title: 'めされよ！ - らぐなろく -',
  description: featuredTools.length > 0
    ? 'ラグナロクオンラインのプレイ日記、考察、攻略メモ、ツールをまとめるブログサイトです。'
    : 'ラグナロクオンラインのプレイ日記、考察、攻略メモをまとめるブログサイトです。',
  path: '/ro',
  image: 'https://image.mesa.ink/ro/eyecatch/welcome.png',
  isHome: true,
})

// LCP要素であるヒーロー画像を最優先で先読み
useHead({
  link: [
    { rel: 'preload', as: 'image', href: '/top-hero-desk-poster.webp', fetchpriority: 'high' },
  ],
})
</script>

<style scoped lang="scss">
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.game-top-page {
  min-height: 100vh;
  min-height: 100dvh;
  background-color: transparent;
  overflow-x: clip;
}

.desk-index {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  width: min(100%, 1280px);
  max-width: 1280px;
  margin: 0 auto;
  padding: calc(var(--site-header-clearance) + clamp(1rem, 3vw, 2rem)) 1rem clamp(1.25rem, 3vw, 2rem);
  box-sizing: border-box;
}

.desk-index-sheet {
  position: relative;
  min-width: 0;
  box-sizing: border-box;
  overflow: hidden;
  padding: 0;
  background:
    var(--paper-grain) 0 0 / 160px 160px,
    linear-gradient(120deg, #fffdf9 0%, #fcf7ee 52%, #f4ebdd 100%);
  border: 1px solid rgba(141, 124, 96, 0.28);
  border-radius: 2px;
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.85),
    1px 1px 0 #c7c3b8,
    1px 2px 0 #fffdf5,
    2px 4px 8px rgba(74, 54, 33, 0.14),
    7px 14px 26px -8px rgba(80, 57, 36, 0.2);
}

.desk-hero-visual {
  position: relative;
  aspect-ratio: 1600 / 686;
  min-height: 0;
  overflow: hidden;
  border-radius: 1px;
  background: #f9f3e8;
}

.desk-hero-image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
}

.desk-hero-visual::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(73, 41, 46, 0.03), rgba(73, 41, 46, 0.12));
  pointer-events: none;
}

.desk-hero-copy {
  position: absolute;
  inset: 0 auto 0 0;
  z-index: 1;
  display: flex;
  height: 100%;
  width: min(54%, 34rem);
  flex-direction: column;
  justify-content: center;
  padding: clamp(2rem, 5vw, 3.6rem);
}

.desk-index-title {
  margin: 0;
  color: #6b2629;
  font-family: 'Yusei Magic', 'M PLUS Rounded 1c', sans-serif;
  font-size: clamp(2rem, 4.3vw, 3.35rem);
  line-height: 1.12;
  letter-spacing: 0;
  overflow-wrap: anywhere;
  text-shadow: 0 0.12rem 0 rgba(255, 255, 255, 0.82);
}

.desk-index-title span {
  display: block;
}

.desk-index-title span + span {
  margin-top: 0.18rem;
  font-size: 0.76em;
  white-space: nowrap;
}

.desk-index-lead {
  margin: 1rem 0 0;
  color: #735f65;
  font-size: clamp(0.98rem, 1.5vw, 1.12rem);
  line-height: 1.8;
  overflow-wrap: anywhere;
}

.article-list-wrap {
  max-width: 1280px;
  margin: 0 auto;

  @media (max-width: 768px) {
    padding: 1.25rem 0.5rem 1.5rem;
  }
}

.home-tools {
  width: min(100%, 1280px);
  margin: 0 auto;
  padding: 0 1rem 1.85rem;
  box-sizing: border-box;
}

.home-tools-inner {
  min-width: 0;
}

.home-tools-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.home-tools-title {
  margin: 0;
  color: #6b2629;
  font-family: 'Yusei Magic', 'M PLUS Rounded 1c', sans-serif;
  font-size: 1.15rem;
  line-height: 1.4;
  letter-spacing: 0;
}

.home-tools-all {
  display: inline-flex;
  align-items: center;
  min-height: 2.25rem;
  flex: 0 0 auto;
  color: var(--color-primary);
  font-size: 0.86rem;
  font-weight: 700;
  text-decoration: none;

  &:hover {
    color: #a83d5d;
    text-decoration: underline;
  }
}

.home-tools-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.home-tool-card {
  display: grid;
  gap: 0.28rem;
  min-height: 5.4rem;
  padding: 0.9rem 1rem;
  color: inherit;
  text-decoration: none;
  background: #fff;
  border: 1px solid rgba(224, 109, 138, 0.14);
  border-radius: 6px;
  box-shadow: 0 0.28rem 0.8rem rgba(121, 72, 88, 0.055);
  transition:
    border-color 0.18s ease,
    box-shadow 0.18s ease,
    transform 0.18s ease;

  &:hover {
    border-color: rgba(224, 109, 138, 0.28);
    box-shadow: 0 0.5rem 1.1rem rgba(121, 72, 88, 0.09);
    transform: translateY(-2px);
  }
}

.home-tool-name {
  color: #7b4050;
  font-weight: 800;
  line-height: 1.4;
  line-break: strict;
}

.desk-index-lead span {
  display: block;
  white-space: nowrap;
}

.home-tool-desc {
  color: #7a6670;
  font-size: 0.9rem;
  line-height: 1.65;
  overflow-wrap: anywhere;
}

.no-content {
  text-align: center;
  padding: 3rem;
  color: var(--color-text-light);
  background: var(--color-background);
  border-radius: 12px;
  max-width: 1200px;
  margin: 2rem auto;
}

@media (max-width: 900px) {
  .desk-index {
    grid-template-columns: 1fr;
  }

  .desk-hero-copy {
    width: min(62%, 30rem);
  }
}

@media (max-width: 520px) {
  .desk-index {
    padding: calc(var(--site-header-clearance) + 0.6rem) 0.75rem 0.45rem;
  }

  /* <=520px: 画像とコピーを縦積みにし、コピーを画像下の通常フローへ出す（見切れ防止） */
  .desk-hero-visual {
    display: flex;
    flex-direction: column;
    aspect-ratio: auto;
    min-height: 0;
    overflow: visible;
  }

  .desk-hero-image {
    position: relative;
    aspect-ratio: 1600 / 686;
    height: auto;
    object-position: 64% center;
  }

  /* オーバーレイは画像上のコントラスト用。コピーを下へ出したので無効化 */
  .desk-hero-visual::after {
    display: none;
  }

  .desk-hero-copy {
    position: static;
    justify-content: flex-start;
    width: 100%;
    height: auto;
    padding: 0.65rem 1rem 0.75rem;
  }

  /* 通常背景の上に載るので重い text-shadow は外して素の可読色にする */
  .desk-index-title {
    color: #64242d;
    text-shadow: none;
  }

  .desk-index-lead {
    margin-top: 0.45rem;
    color: #5d444d;
    font-weight: 700;
    line-height: 1.55;
    word-break: auto-phrase;
    overflow-wrap: break-word;
    text-shadow: none;
  }

  .desk-index-lead span {
    display: inline;
    white-space: normal;
  }

  .home-tools {
    padding: 0 0.75rem 0;
  }

  .home-tools-head {
    align-items: center;
    gap: 0.75rem;
  }

  .home-tools-all {
    min-height: 2.75rem;
  }

  .home-tools-grid {
    grid-template-columns: 1fr;
    gap: 0.55rem;
  }

  .home-tool-card {
    min-height: 5.25rem;
    padding: 0.75rem 0.82rem;
  }

  .home-tool-name {
    font-size: 0.92rem;
    line-height: 1.4;
  }

  .home-tool-desc {
    font-size: 0.8rem;
    line-height: 1.5;
  }
}
</style>

<style scoped src="~/assets/css/home-polish.css"></style>

<style scoped lang="scss">
.desk-index.is-tools-hidden {
  padding-bottom: clamp(0.75rem, 2vw, 1.25rem);
}

.desk-shortcuts.is-articles-only {
  align-items: center;
  gap: 0.65rem 0.75rem;
  margin-top: 1.35rem;
}

.desk-shortcuts.is-articles-only a.desk-shortcut-primary {
  min-height: 2.65rem;
  padding: 0.5rem 1.2rem;
  border: 1px solid #72243a;
  border-bottom: 2px solid #531728;
  border-radius: 3px;
  background:
    var(--paper-grain) 0 0 / 120px 120px,
    linear-gradient(180deg, #a83e5c 0%, #8e304b 100%);
  color: #ffffff;
  font-size: 0.875rem;
  font-weight: 700;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.28),
    0 3px 8px -2px rgba(74, 54, 33, 0.28);
  transition: background-color 0.16s ease, transform 0.16s ease, box-shadow 0.16s ease;

  &:hover {
    background:
      var(--paper-grain) 0 0 / 120px 120px,
      linear-gradient(180deg, #963550 0%, #7d263f 100%);
    color: #ffffff;
    border-color: #631d31;
    transform: translateY(-1px);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.3),
      0 5px 12px -2px rgba(74, 54, 33, 0.32);
  }

  &:active {
    transform: translateY(1px);
    border-bottom-width: 1px;
  }
}

.desk-shortcuts.is-articles-only a.desk-shortcut-secondary {
  min-height: 2.65rem;
  padding: 0.48rem 1.05rem;
  background: #ffffff;
  border: 1px solid rgba(110, 86, 68, 0.46);
  border-bottom: 2px solid rgba(98, 74, 56, 0.56);
  border-radius: 3px;
  color: #522634;
  font-size: 0.85rem;
  font-weight: 700;
  box-shadow:
    inset 0 1px 0 #ffffff,
    0 2px 6px -1px rgba(74, 54, 33, 0.14);
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease, transform 0.16s ease, box-shadow 0.16s ease;

  &:hover {
    background: #fffafb;
    border-color: rgba(143, 53, 80, 0.62);
    border-bottom-color: rgba(125, 42, 66, 0.72);
    color: #7d263f;
    transform: translateY(-1px);
    box-shadow:
      inset 0 1px 0 #ffffff,
      0 4px 10px -2px rgba(74, 54, 33, 0.18);
  }

  &:active {
    transform: translateY(1px);
    border-bottom-width: 1px;
  }
}

.home-articles-heading-main {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
}

.home-articles-heading h2 {
  position: relative;
  margin: 0;
  padding: 0.1rem 0.35rem 0.22rem;
  color: #5f2d36;
  background: linear-gradient(180deg, transparent 0 64%, rgba(244, 214, 118, 0.44) 64% 88%, transparent 88%);
}

.home-articles-count {
  --stamp-ink: rgba(145, 76, 94, 0.82);
  display: inline-flex;
  align-items: center;
  padding: 0.22rem 0.54rem;
  border-radius: 3px 2px 3px 2px;
  background: transparent;
  border: 1px solid color-mix(in srgb, var(--stamp-ink) 62%, transparent);
  color: var(--stamp-ink);
  font-family: 'DEVGothic', ui-monospace, monospace;
  font-size: 0.74rem;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: 0.03em;
  white-space: nowrap;
  transform: rotate(-1.4deg);
  mix-blend-mode: multiply;
  box-shadow: 0.02rem 0.02rem 0 color-mix(in srgb, var(--stamp-ink) 16%, transparent);
}

.home-articles-sub {
  color: #746158;
  font-size: 0.78rem;
}

.home-articles-heading.is-direct-after-hero {
  border-top: none;
  border-bottom: 1px solid rgba(132, 108, 82, 0.26);
  margin: 0 20px 8px;
  padding: 0.45rem 0 0.75rem;
}

@media (max-width: 900px) and (min-width: 521px) {
  .desk-shortcuts.is-articles-only {
    gap: 0.45rem 0.55rem;
    margin-top: 0.75rem;
  }

  .desk-shortcuts.is-articles-only a.desk-shortcut-primary,
  .desk-shortcuts.is-articles-only a.desk-shortcut-secondary {
    min-height: 2.15rem;
    padding: 0.32rem 0.85rem;
    font-size: 0.78rem;
  }
}

@media (max-width: 520px) {
  .desk-index.is-tools-hidden {
    padding-bottom: 0.3rem;
  }

  .desk-hero-copy {
    padding: 0.75rem 0.95rem 0.85rem;
  }

  .desk-shortcuts.is-articles-only {
    margin-top: 0.7rem;
    gap: 0.5rem;
  }

  .desk-shortcuts.is-articles-only a.desk-shortcut-primary,
  .desk-shortcuts.is-articles-only a.desk-shortcut-secondary {
    min-height: 2.75rem;
    padding: 0.45rem 0.95rem;
    font-size: 0.82rem;
  }

  .article-list-wrap.is-tools-hidden {
    padding: 0.35rem 0.5rem 1.25rem;
  }

  .home-articles-heading.is-direct-after-hero {
    margin: 0 8px 4px;
    padding: 0.4rem 0 0.6rem;
  }

  .home-articles-sub {
    font-size: 0.7rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .desk-shortcuts.is-articles-only a.desk-shortcut-primary,
  .desk-shortcuts.is-articles-only a.desk-shortcut-primary:hover {
    transition: none;
    transform: none;
  }
}
</style>
