<!-- pages/index.vue (Portal Entry) -->
<template>
  <div class="portal-page">
    <PortalHeroStage
      :latest-tech-articles="latestTechArticles"
      :latest-ro-articles="latestRoArticles"
      :public-tools="publicTools"
    />
    <nav class="sr-only" aria-label="主要ページ直通リンク">
      <NuxtLink to="/tech">ITブログへ進む</NuxtLink>
      <NuxtLink to="/ro">ROサイトへ進む</NuxtLink>
    </nav>
  </div>
</template>

<script setup lang="ts">
import toolCatalog from '~/data/tool-catalog.json'

definePageMeta({
  layout: 'portal',
  viewTransition: true,
})

const runtimeConfig = useRuntimeConfig()
const publicTools = toolCatalog.filter(tool => tool.public)

const [{ data: techData }, { data: roData }] = await Promise.all([
  useAsyncData(
    'portal-latest-tech',
    () => {
      let query = queryCollection('article')
        .select('path', 'title', 'created_at')
        .order('created_at', 'DESC')
      if (!runtimeConfig.public.isDev) {
        query = query.where('isArchived', '=', false)
      }
      return query.limit(3).all()
    },
    { server: true, lazy: false, default: () => [] }
  ),
  useAsyncData(
    'portal-latest-ro',
    () => {
      let query = queryCollection('roBlog')
        .select('path', 'title', 'created_at', 'article_number')
        .order('created_at', 'DESC')
        .order('article_number', 'DESC')
      if (!runtimeConfig.public.isDev) {
        query = query.where('isArchived', '=', false)
      }
      return query.limit(3).all()
    },
    { server: true, lazy: false, default: () => [] }
  ),
])

const latestTechArticles = computed(() => techData.value ?? [])
const latestRoArticles = computed(() => roData.value ?? [])

const BASE_URL = 'https://mesa.ink'
const siteTitle = 'めされよ！｜IT用語解説＆ラグナロクオンライン攻略ポータル'
const siteDescription = publicTools.length > 0
  ? '初心者向けのやさしいIT用語解説ブログと、ラグナロクオンライン（RO）の攻略メモ・自作ツール置き場を選べる総合トップページです。'
  : '初心者向けのやさしいIT用語解説ブログと、ラグナロクオンライン（RO）の攻略メモ・プレイ日記を選べる総合トップページです。'
const ogImageUrl = `${BASE_URL}/ogp.webp`

useHead({
  htmlAttrs: {
    lang: 'ja',
  },
  title: siteTitle,
  meta: [
    { charset: 'utf-8' },
    { name: 'description', content: siteDescription },
    { property: 'og:type', content: 'website' },
    { property: 'og:title', content: siteTitle },
    { property: 'og:description', content: siteDescription },
    { property: 'og:url', content: `${BASE_URL}/` },
    { property: 'og:image', content: ogImageUrl },
    { property: 'og:site_name', content: runtimeConfig.public.siteName },
    { property: 'og:locale', content: 'ja_JP' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: siteTitle },
    { name: 'twitter:description', content: siteDescription },
    { name: 'twitter:image', content: ogImageUrl },
  ],
  link: [
    { rel: 'shortcut icon', href: '/favicon.ico', type: 'image/vnd.microsoft.icon' },
    { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
    { rel: 'icon', href: '/android-touch-icon.png', sizes: '192x192' },
    { rel: 'canonical', href: `${BASE_URL}/` },
  ],
})
</script>

<style scoped lang="scss">
.portal-page {
  height: 100dvh;
  overflow: hidden;
}
</style>
