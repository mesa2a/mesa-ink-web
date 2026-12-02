<template>
  <div class="mg-root mg-page">
    <SeriesCover segment="motion" :count="index.total" class="mg-cover">
      <Breadcrumb :items="breadcrumbs" />
    </SeriesCover>

    <p class="mg-lead">
      Web デザインでそのまま使える動きを、HTML と CSS だけで。
      <span class="mg-lead-count">全 {{ index.total }} 本・{{ index.sections.length }} カテゴリ</span>。
      気になるカテゴリを開くと、動くサンプルとコードが見られます。
    </p>

    <ul class="mg-section-grid">
      <li
        v-for="section in index.sections"
        :key="section.id"
        class="mg-section-card"
        :style="{ '--accent': `var(--mg-${section.accent}, var(--mg-pink))` }"
      >
        <MotionStage
          v-if="section.featured"
          :id="section.featured.id"
          :stage="section.featured.stage"
          :tone="section.featured.tone"
          :label="section.featured.title"
        />
        <NuxtLink :to="`/motion/${section.slug}/`" class="mg-section-link">
          <p class="mg-section-kicker">
            <b class="mg-section-letter">{{ section.letter }}</b>
            <span class="mg-section-en">{{ section.en }}</span>
            <span class="mg-section-count">{{ section.count }} 本</span>
          </p>
          <h2 class="mg-section-title" data-vt-title>{{ section.title }}</h2>
          <p class="mg-section-lead" v-html="section.lead"></p>
          <span class="mg-section-more">サンプルを見る →</span>
        </NuxtLink>
      </li>
    </ul>

    <section class="mg-howto" aria-labelledby="mg-howto-title">
      <h2 id="mg-howto-title" class="mg-howto-title">使い方</h2>
      <ol class="mg-howto-list">
        <li>デモは画面に入ると自動で動きます。もう一度見たいときは「▶ もういちど」。</li>
        <li>「コードを見る」で HTML と CSS が出ます。コピーして自分のページに貼り付けてください。</li>
        <li>寸法は <code>cqi</code>（箱の幅の 1%）で書いてあるので、使うときは px や rem に読み替えます。</li>
        <li>点線の注記（<code>@property</code> など）が付いたものは、新しめのブラウザ機能を使っています。マウスを乗せると対応ブラウザが出ます。</li>
      </ol>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useHead, useRuntimeConfig } from '#imports'
import indexData from '~/data/motion/index.json'
import type { MotionIndex } from '~/types/motion'
import { joinMotionCss, useMotionGallery } from '~/composables/useMotionGallery'

const index = indexData as MotionIndex
const runtimeConfig = useRuntimeConfig()
const siteName = runtimeConfig.public.siteName || 'めされよ！'

const breadcrumbs = [
  { text: 'ホーム', to: '/', description: 'トップページに戻る' },
  { text: 'CSSアニメ図鑑' },
]

useMotionGallery(joinMotionCss(index.common, index.sections.flatMap((s) => (s.featured ? [s.featured] : []))))

const description = `HTML と CSS だけで動く Web デザイン向けの演出を ${index.total} 本。見出しの登場、ボタンのホバー、カードや背景、画面転換まで、動くサンプルとコードをカテゴリ別に紹介します。`

useHead({
  title: `CSSアニメ図鑑 | ${siteName}`,
  meta: [
    { name: 'description', content: description },
    { property: 'og:title', content: `CSSアニメ図鑑 | ${siteName}` },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: 'https://mesa.ink/motion/' },
    { property: 'og:image', content: 'https://mesa.ink/motion/og.png' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:image', content: 'https://mesa.ink/motion/og.png' },
  ],
  link: [{ rel: 'canonical', href: 'https://mesa.ink/motion/' }],
})
</script>

<style scoped>
.mg-page {
  max-width: 72rem;
  margin: 0 auto;
  /* 固定ヘッダー（60px）の裏にパンくずが隠れないよう、上に同じ高さを空ける */
  padding: calc(60px + 1rem) 1rem 4rem;
  color: var(--mg-ink);
}

/* 表紙はページの左右の余白を突き抜けて、画面幅いっぱいに敷く */
.mg-cover {
  --series-cover-width: 72rem;
  margin: -1rem calc(50% - 50vw) 0;
}

.mg-lead {
  max-width: 42rem;
  margin: 2rem 0;
  font-size: 0.95rem;
  line-height: 1.9;
  color: var(--mg-ink-soft);
}

.mg-lead-count {
  font-weight: 700;
  color: var(--mg-ink);
}

.mg-section-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
  gap: 1.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.mg-section-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--mg-line);
  border-top: 4px solid var(--accent);
  border-radius: var(--radius-lg, 12px);
  background: var(--mg-paper);
  box-shadow: 0 1px 2px rgba(43, 37, 40, 0.04);
  transition: transform var(--motion-quick, 0.2s) var(--motion-ease, ease), box-shadow var(--motion-quick, 0.2s) var(--motion-ease, ease);
}

.mg-section-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(43, 37, 40, 0.08);
}

.mg-section-link {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.35rem;
  padding: 1rem 1.1rem 1.1rem;
  color: inherit;
  text-decoration: none;
}

.mg-section-kicker {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  margin: 0;
  font-family: 'Arvo', Georgia, serif;
  font-size: 0.78rem;
  letter-spacing: 0.1em;
  color: var(--mg-ink-soft);
}

.mg-section-letter {
  display: inline-grid;
  place-items: center;
  width: 1.6rem;
  height: 1.6rem;
  border-radius: 50%;
  background: var(--accent);
  color: #fff;
  font-size: 0.8rem;
  letter-spacing: 0;
}

.mg-section-count {
  margin-left: auto;
  font-family: var(--font-body);
  letter-spacing: 0;
}

.mg-section-title {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
  line-height: 1.4;
  color: var(--mg-ink);
}

.mg-section-lead {
  flex: 1;
  margin: 0;
  font-size: 0.86rem;
  line-height: 1.8;
  color: var(--mg-ink-soft);
}

.mg-section-lead :deep(code) {
  padding: 0.05em 0.35em;
  border-radius: var(--radius-sm, 4px);
  background: #f6f2f4;
  font-family: 'JetBrains Mono', Consolas, monospace;
  font-size: 0.85em;
}

.mg-section-more {
  margin-top: 0.4rem;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--color-primary-dark, #be123c);
}

.mg-howto {
  max-width: 42rem;
  margin: 3rem auto 0;
  padding: 1.25rem 1.5rem;
  border: 1px solid var(--mg-line);
  border-radius: var(--radius-lg, 12px);
  background: var(--mg-paper);
}

.mg-howto-title {
  margin: 0 0 0.5rem;
  font-size: 1rem;
  font-weight: 700;
}

.mg-howto-list {
  margin: 0;
  padding-left: 1.3rem;
  font-size: 0.88rem;
  line-height: 1.9;
  color: var(--mg-ink-soft);
}

.mg-howto-list code {
  padding: 0.05em 0.35em;
  border-radius: var(--radius-sm, 4px);
  background: #f6f2f4;
  font-family: 'JetBrains Mono', Consolas, monospace;
  font-size: 0.85em;
}
</style>
