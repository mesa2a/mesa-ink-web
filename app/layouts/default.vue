<!-- layouts/default.vue -->
<template>
  <div class="wrapper">
    <a class="skip-link" href="#main-content">本文へスキップ</a>
    <div class="flex min-h-screen flex-col">
      <header class="header z-10 relative">
        <TheHeader />
      </header>
      <main id="main-content" class="flex-1 fade page-shell" tabindex="-1">
        <slot />
      </main>
      <footer class="footer">
        <TheFooter />
      </footer>
      <ScrollTopButton />
    </div>
    <MobileFixedMenu />
  </div>
</template>

<script setup lang="ts">
import { serializeJsonLd } from '~/utils/jsonLd'

const runtimeConfig = useRuntimeConfig()

// Organization構造化データ（JSON-LD）
const organizationStructuredData = serializeJsonLd({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: runtimeConfig.public.siteName || 'mesa.ink',
  url: 'https://mesa.ink',
  logo: 'https://mesa.ink/logo.webp',
  sameAs: [],
  description: 'IT用語をキャラクターの会話でやさしく解説するサイトです。プログラミングやWebの知識がなくても読める、初心者向けのIT用語解説をお届けします。',
  foundingDate: '2024-01-01',
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'JP',
    addressLocality: 'Japan',
  },
})

useHead({
  htmlAttrs: {
    lang: 'ja',
  },
  script: [
    {
      type: 'application/ld+json',
      innerHTML: organizationStructuredData,
    },
  ],
})
</script>

<style scoped>
.skip-link {
  position: fixed;
  top: 0.5rem;
  left: 0.5rem;
  z-index: 1000001;
  padding: 0.75rem 1rem;
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-primary-dark);
  font-weight: 700;
  transform: translateY(-150%);
  transition: transform var(--motion-quick) var(--motion-ease);
}

.skip-link:focus {
  transform: translateY(0);
}
</style>
