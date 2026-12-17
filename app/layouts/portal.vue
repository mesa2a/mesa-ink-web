<!-- layouts/portal.vue -->
<template>
  <div class="wrapper portal-wrapper">
    <a class="portal-skip-link" href="#main-content">本文へスキップ</a>
    <nav class="sr-only" aria-label="ポータルメニュー">
      <NuxtLink to="/tech">ITブログ</NuxtLink>
      <NuxtLink to="/ro">らぐなろく</NuxtLink>
    </nav>
    <main id="main-content" class="portal-main" tabindex="-1">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
import toolCatalog from '~/data/tool-catalog.json'
import { serializeJsonLd } from '~/utils/jsonLd'

const hasPublicTools = toolCatalog.some(tool => tool.public)

const portalStructuredData = serializeJsonLd({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'めされよ！',
  url: 'https://mesa.ink',
  description: hasPublicTools
    ? '初心者向けのやさしいIT用語解説ブログと、ラグナロクオンライン攻略・自作ツールの総合トップページです。'
    : '初心者向けのやさしいIT用語解説ブログと、ラグナロクオンライン攻略メモ・プレイ日記の総合トップページです。',
})

useHead({
  htmlAttrs: {
    lang: 'ja',
    class: 'is-portal-viewport',
  },
  bodyAttrs: {
    class: 'is-portal-viewport',
  },
  script: [
    {
      type: 'application/ld+json',
      innerHTML: portalStructuredData,
    },
  ],
})
</script>

<style scoped lang="scss">
.portal-wrapper {
  height: 100dvh;
  overflow: hidden;
  background: var(--color-background-light, #fffaf7);
  color: var(--color-text, #2b2528);
}

.portal-skip-link {
  position: fixed;
  top: 0.5rem;
  left: 0.5rem;
  z-index: 1000001;
  padding: 0.75rem 1rem;
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-primary-dark);
  font-weight: 700;
  text-decoration: none;
  transform: translateY(-150%);
  transition: transform var(--motion-quick) var(--motion-ease);

  &:focus {
    transform: translateY(0);
  }
}

.portal-main {
  height: 100dvh;
  overflow: hidden;

  &:focus {
    outline: none;
  }
}
</style>

<style>
html.is-portal-viewport,
body.is-portal-viewport {
  height: 100dvh;
  margin: 0;
  overflow: hidden;
}
</style>
