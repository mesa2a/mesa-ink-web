<!-- pages/tech/index.vue -->
<template>
  <div ref="pageRef" class="index-wrap mesa-soft-page">
    <!-- ヒーロー → まずはここから（会話）→ 4つの連載 -->
    <HomeHeroSection>
      <section class="home-section" aria-labelledby="series-shelf-heading">
        <div class="home-section__inner">
          <AboutSectionHeading
            jaTitle="4つの連載"
            enTitle="SERIES"
            align="left"
            lead="調べる、読む、備える、眺める。気になる1冊から開いてください。"
            heading-id="series-shelf-heading"
            data-reveal
          />
          <SeriesShelf :counts="seriesCounts" />
        </div>
      </section>
    </HomeHeroSection>

    <!-- 新着 -->
    <section class="home-section home-section--latest" aria-labelledby="article-list-heading">
      <div class="home-section__inner">
        <div class="home-section__head">
          <AboutSectionHeading
            jaTitle="新しい記事"
            enTitle="NEW"
            align="left"
            heading-id="article-list-heading"
            data-reveal
          />
          <NuxtLink to="/article" class="home-more-link" data-reveal>
            連載ごとにぜんぶ見る
            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
          </NuxtLink>
        </div>
        <HomeLatestList :articles="latestArticles" />
      </div>
    </section>

    <!-- 締めくくり: 言葉で探す -->
    <HomeSearchCta />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useReveal } from '~/composables/useReveal';
import { useSeriesCounts } from '~/composables/useSeriesCounts';
const runtimeConfig = useRuntimeConfig();

// トップに並べる新着の本数。全記事の一覧は連載ページに任せる
const latestCount = 8;

const { data: latestArticles } = await useAsyncData(
  'tech-index-latest-articles',
  () => {
    let q = queryCollection('article')
      .select('path', 'title', 'created_at')
      .order('created_at', 'DESC')
    if (!runtimeConfig.public.isDev) {
      q = q.where('isArchived', '=', false)
    }
    return q.limit(latestCount).all()
  },
  { server: true, lazy: false, default: () => [] }
);

// 画面に入った要素（data-reveal）を順に出す
const pageRef = ref(null);
useReveal(pageRef);

// 連載ごとの本数（本棚に出す）
const seriesCounts = useSeriesCounts();

const BASE_URL = 'https://mesa.ink'
const PAGE_URL = 'https://mesa.ink/tech'
const pageTitle = 'めされよ！｜やさしいIT用語解説'
const siteDescription = 'IT用語をキャラクターの会話でやさしく解説。API、クラウド、サーバーなど、よく聞くけどわからない言葉の意味が、身近な例でわかります。'
const ogImageUrl = 'https://mesa.ink/ogp.webp'

useHead({
  htmlAttrs: {
    lang: 'ja'
  },
  title: pageTitle,
  meta: [
    { charset: 'utf-8' },
    { name: 'description', content: siteDescription },
    // OGP
    { property: 'og:type', content: 'website' },
    { property: 'og:title', content: pageTitle },
    { property: 'og:description', content: siteDescription },
    { property: 'og:url', content: PAGE_URL },
    { property: 'og:image', content: ogImageUrl },
    { property: 'og:site_name', content: runtimeConfig.public.siteName },
    { property: 'og:locale', content: 'ja_JP' },
    // Twitter Card
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: pageTitle },
    { name: 'twitter:description', content: siteDescription },
    { name: 'twitter:image', content: ogImageUrl },
  ],
  link: [
    { rel: 'shortcut icon', href: '/favicon.ico', type: 'image/vnd.microsoft.icon' },
    { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
    { rel: 'icon', href: '/android-touch-icon.png', sizes: '192x192' },
    { rel: 'canonical', href: PAGE_URL }
  ]
});
</script>

<style scoped lang="scss">
.home-section {
  padding: clamp(4rem, 9vw, 7rem) 0;
}

.home-section--latest {
  padding-top: clamp(1rem, 3vw, 2rem);
}

.home-section__inner {
  max-width: 72rem;
  margin: 0 auto;
  padding: 0 1.5rem;
}

/* 見出しと「ぜんぶ見る」を同じ行に置く */
.home-section__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem 2rem;
  margin-bottom: clamp(1.75rem, 4vw, 2.5rem);

  :deep(.about-section-heading) {
    margin-bottom: 0;
  }
}

.home-more-link {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 3rem;
  padding: 0.6rem 1.5rem;
  border: 2px solid var(--color-text);
  border-radius: var(--radius-pill);
  color: var(--color-text);
  font-size: 0.95rem;
  font-weight: 700;
  text-decoration: none;
  transition: background-color 0.25s ease, color 0.25s ease,
    transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);

  svg {
    width: 1rem;
    height: 1rem;
    transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  &:hover {
    background: var(--color-text);
    color: #fff;

    svg {
      transform: translateX(4px);
    }
  }

  &:active {
    transform: scale(0.96);
  }
}

@media (max-width: 480px) {
  .home-section__inner {
    padding: 0 1rem;
  }
}
</style>
