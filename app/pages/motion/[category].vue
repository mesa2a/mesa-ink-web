<template>
  <div class="mg-root mg-page">
    <Breadcrumb :items="breadcrumbs" />

    <header class="mg-hero" :style="{ '--accent': `var(--mg-${section.accent}, var(--mg-pink))` }">
      <p class="mg-kicker">
        <b class="mg-letter">{{ section.letter }}</b>
        <span>{{ section.en }}</span>
        <span class="mg-count">{{ section.count }} 本</span>
      </p>
      <h1 class="mg-title" data-vt-page-title>{{ section.title }}</h1>
      <p class="mg-lead" v-html="section.lead"></p>
    </header>

    <nav class="mg-catnav" aria-label="カテゴリ">
      <NuxtLink
        v-for="item in section.all"
        :key="item.slug"
        :to="`/motion/${item.slug}/`"
        class="mg-catnav-link"
        :class="{ 'is-current': item.slug === section.slug }"
        :aria-current="item.slug === section.slug ? 'page' : undefined"
      >
        <b>{{ item.letter }}</b> {{ item.title }}<small>{{ item.count }}</small>
      </NuxtLink>
    </nav>

    <div class="mg-grid">
      <MotionCard v-for="card in section.cards" :key="card.id" :card="card" />
    </div>

    <nav class="mg-pager" aria-label="前後のカテゴリ">
      <NuxtLink v-if="section.prev" :to="`/motion/${section.prev.slug}/`" class="mg-pager-link is-prev">
        <small>← 前のカテゴリ</small>
        <span>{{ section.prev.title }}</span>
      </NuxtLink>
      <span v-else></span>
      <NuxtLink to="/motion/" class="mg-pager-link is-index">
        <small>一覧</small>
        <span>CSSアニメ図鑑</span>
      </NuxtLink>
      <NuxtLink v-if="section.next" :to="`/motion/${section.next.slug}/`" class="mg-pager-link is-next">
        <small>次のカテゴリ →</small>
        <span>{{ section.next.title }}</span>
      </NuxtLink>
      <span v-else></span>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { createError, useHead, useRoute, useRuntimeConfig } from '#imports'
import type { MotionSection } from '~/types/motion'
import { joinMotionCss, useMotionGallery } from '~/composables/useMotionGallery'

// カテゴリごとに 1 ファイル（data/motion/sections/<slug>.json）。そのページの分だけ読み込む。
const sectionModules = import.meta.glob('~/data/motion/sections/*.json', { import: 'default' })

const route = useRoute()
const slug = String(route.params.category || '')
const moduleKey = /^[a-z]+$/.test(slug)
  ? Object.keys(sectionModules).find((key) => key.endsWith(`/${slug}.json`))
  : undefined

const loader = moduleKey ? sectionModules[moduleKey] : undefined
if (!loader) {
  throw createError({ statusCode: 404, message: 'ページが見つかりません', fatal: true })
}

const section = (await loader()) as MotionSection

const runtimeConfig = useRuntimeConfig()
const siteName = runtimeConfig.public.siteName || 'めされよ！'

const breadcrumbs = [
  { text: 'ホーム', to: '/', description: 'トップページに戻る' },
  { text: 'CSSアニメ図鑑', to: '/motion/', description: 'CSSアニメ図鑑の一覧' },
  { text: section.title },
]

useMotionGallery(joinMotionCss(section.common, section.cards))

const plainLead = section.lead.replace(/<[^>]+>/g, '')
const title = `${section.title}のモーション ${section.count} 本 | CSSアニメ図鑑 | ${siteName}`
const description = `${plainLead} HTML と CSS だけで動く${section.title}の演出 ${section.count} 本を、動くサンプルとコード付きで紹介します。`
const url = `https://mesa.ink/motion/${section.slug}/`

useHead({
  title,
  meta: [
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: url },
    { property: 'og:image', content: 'https://mesa.ink/motion/og.png' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:image', content: 'https://mesa.ink/motion/og.png' },
  ],
  link: [{ rel: 'canonical', href: url }],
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

.mg-hero {
  padding: 1.5rem 0 1.5rem;
}

.mg-kicker {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin: 0 0 0.5rem;
  font-family: 'Arvo', Georgia, serif;
  font-size: 0.8rem;
  letter-spacing: 0.14em;
  color: var(--mg-ink-soft);
}

.mg-letter {
  display: inline-grid;
  place-items: center;
  width: 1.8rem;
  height: 1.8rem;
  border-radius: 50%;
  background: var(--accent);
  color: #fff;
  font-size: 0.85rem;
  letter-spacing: 0;
}

.mg-count {
  font-family: var(--font-body);
  letter-spacing: 0;
}

.mg-title {
  margin: 0;
  font-size: clamp(1.6rem, 4vw, 2.25rem);
  font-weight: 800;
  line-height: 1.25;
  color: var(--mg-ink);
}

.mg-lead {
  max-width: 42rem;
  margin: 0.75rem 0 0;
  font-size: 0.95rem;
  line-height: 1.9;
  color: var(--mg-ink-soft);
}

.mg-lead :deep(code) {
  padding: 0.05em 0.35em;
  border-radius: var(--radius-sm, 4px);
  background: #f6f2f4;
  font-family: 'JetBrains Mono', Consolas, monospace;
  font-size: 0.85em;
}

.mg-catnav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 1.5rem;
}

.mg-catnav-link {
  display: inline-flex;
  align-items: baseline;
  gap: 0.35rem;
  padding: 0.3rem 0.8rem;
  border: 1px solid var(--mg-line);
  border-radius: var(--radius-pill, 9999px);
  background: var(--mg-paper);
  font-size: 0.8rem;
  color: var(--mg-ink);
  text-decoration: none;
  transition: background-color var(--motion-quick, 0.2s) var(--motion-ease, ease);
}

.mg-catnav-link b {
  font-family: 'Arvo', Georgia, serif;
  font-size: 0.72rem;
  color: var(--mg-ink-soft);
}

.mg-catnav-link small {
  font-size: 0.7rem;
  color: var(--mg-ink-soft);
}

.mg-catnav-link:hover {
  background: #f6f2f4;
}

.mg-catnav-link.is-current {
  border-color: var(--mg-ink);
  background: var(--mg-ink);
  color: #fff;
}

.mg-catnav-link.is-current b,
.mg-catnav-link.is-current small {
  color: rgba(255, 255, 255, 0.8);
}

.mg-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
  gap: 1.25rem;
}

.mg-pager {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 0.75rem;
  margin-top: 2.5rem;
}

.mg-pager-link {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.75rem 1rem;
  border: 1px solid var(--mg-line);
  border-radius: var(--radius-lg, 12px);
  background: var(--mg-paper);
  color: var(--mg-ink);
  text-decoration: none;
  transition: background-color var(--motion-quick, 0.2s) var(--motion-ease, ease);
}

.mg-pager-link:hover {
  background: #f6f2f4;
}

.mg-pager-link small {
  font-size: 0.72rem;
  color: var(--mg-ink-soft);
}

.mg-pager-link span {
  font-size: 0.9rem;
  font-weight: 700;
}

.mg-pager-link.is-next {
  text-align: right;
}

.mg-pager-link.is-index {
  text-align: center;
}

@media (max-width: 640px) {
  .mg-pager {
    grid-template-columns: 1fr;
  }

  .mg-pager-link.is-next {
    text-align: left;
  }
}
</style>
