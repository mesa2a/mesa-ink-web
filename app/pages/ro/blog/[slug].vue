<!-- pages/blog/[slug].vue -->
<template>
  <div>
    <!-- ローディング状態 -->
    <RoArticleSkeleton v-if="mainPending" />

    <!-- メインコンテンツ -->
    <div v-else class="main-container">
      <div class="main-content pb-6">
        <GameBreadcrumb :current="articleTitle" />
        <div class="article-main">
          <article class="article">
            <template v-if="articleData">
              <div class="article-notebook" :data-paper="normalizeRoPaperCondition(articleData.paper_condition)">
                <div v-if="notebookNo || notebookDate" class="notebook-header-writing" aria-label="ノート番号と投稿日">
                  <span v-if="notebookNo" class="notebook-writing-no">{{ notebookNo }}</span>
                  <time
                    v-if="notebookDate"
                    class="notebook-writing-date"
                    :datetime="articleData.created_at"
                    :aria-label="`投稿日 ${formatToJapaneseDate(articleData.created_at)}`"
                  >
                    <span class="notebook-writing-year">{{ notebookDate.year }}</span>
                    <span class="notebook-writing-month">{{ notebookDate.month }}</span>
                    <span class="notebook-writing-day">{{ notebookDate.day }}</span>
                  </time>
                </div>
                <div id="eyecatch" class="article-desk-hero">
                <section class="polaroid-stage" aria-labelledby="article-title">
                  <figure class="detail-polaroid">
                    <span class="polaroid-tape polaroid-tape-top" aria-hidden="true"></span>
                    <div class="polaroid-photo-frame">
                      <div
                        v-if="articleData.path"
                        class="vt-hero aspect-video relative overflow-hidden w-full"
                      >
                        <img id="eyecatch-img" class="absolute inset-0 w-full h-full object-cover"
                          :src="articleData.eyecatch" :alt="`${articleData.title}のアイキャッチ`" width="1200" height="630"
                          :style="sharedHeroStyle" loading="eager" fetchpriority="high" decoding="async" />
                      </div>
                      <div v-if="articleData.blog_tags?.length" class="polaroid-tag-note" aria-label="記事タグ">
                        <span
                          v-for="(tag, index) in articleData.blog_tags"
                          :key="`${tag}-${index}`"
                          class="polaroid-tag-label"
                        >
                          <span class="polaroid-tag-ink">{{ tag }}</span>
                        </span>
                      </div>
                    </div>
                    <figcaption class="polaroid-caption">
                      <h1 id="article-title" class="article-title">{{ articleData.title }}</h1>
                      <div
                        v-if="hasUpdatedDate"
                        class="polaroid-dates"
                        aria-label="記事の更新日"
                      >
                        <time
                          class="polaroid-date polaroid-date-updated"
                          :datetime="articleData.updated_at"
                        >
                          <span class="polaroid-date-label">更新</span>
                          <span class="polaroid-date-value">{{ formatToJapaneseDate(articleData.updated_at) }}</span>
                        </time>
                      </div>
                    </figcaption>
                  </figure>
                </section>
                <div id="triangle"></div>
                <div id="chara-info">
                  <img v-if="articleData.chara" id="chara-img" :src="articleData.chara"
                    :alt="`${articleData.title}の解説キャラクター`" loading="lazy" />
                </div>
              </div>

                <section class="article-desk-reading" aria-label="記事本文">
                <div class="content_doc article-paper" id="content_doc">
                  <ContentRenderer :value="articleData" :components="{ table: ProseTable }" />
                </div>
                </section>
              </div>

              <!-- 著者プロフィール -->
              <RoAuthorCard
                name="かどめくメサニア"
                :bio="`Urdr鯖で活動中の殴りカーディナル。支援しつつ自分でも殴りにいくスタイルが好き。\n攻略情報や装備・ビルド考察を発信しています。`"
                twitter-handle="kado_mesa"
                twitter-url="https://x.com/kado_mesa"
              />
            </template>

            <!-- 前後記事ナビゲーション -->
            <RoArticlePagination :prev="prev" :next="next" category="" type="ro/blog" @direction="setDirection" />

            <!-- 関連記事セクション -->
            <div class="related-section">
              <LazyRelatedArticles v-if="articleData && relatedArticles && relatedArticles.length > 0"
                :current-article="articleData" :related-articles="relatedArticles" :max-results="6" />

              <!-- 関連記事がない場合のメッセージ -->
              <div v-else-if="articleData" class="no-related-articles">
                <p>関連記事が見つかりませんでした。</p>
              </div>
            </div>
          </article>
        </div>
      </div>

      <aside v-if="isDesktopToc" class="sidebar">
        <div class="sidebar-content">
          <div class="sticky-container">
            <RoSideToc toc-id="desktop-sidetoc" :toc-links="articleData?.body?.toc?.links || []" />
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>


<script setup>
import ProseTable from '~/components/content/ProseTable.vue'
import { formatToJapaneseDate } from '~/utils/dateFormat'
import { serializeJsonLd } from '~/utils/jsonLd'
import { formatNotebookNo, parseNotebookDate } from '~/utils/roNotebookMeta'
import { normalizeRoPaperCondition } from '~/utils/roPaper'

defineOptions({ inheritAttrs: false })

// ゲーム用レイアウトを使用
definePageMeta({
  layout: 'game',
  viewTransition: true
});

// Constants
const BASE_URL = 'https://mesa.ink'
const FALLBACK_OGP_IMAGE = 'https://image.mesa.ink/ro/eyecatch/welcome.png'


const sharedHeroStyle = ref({ viewTransitionName: 'article-hero' })

// Nuxt captures the old page after leave guards. Remove the shared name first so
// an unmatched article image does not remain over non-article destinations.
onBeforeRouteLeave(async () => {
  sharedHeroStyle.value = {}
  await nextTick()
})

const nuxtApp = useNuxtApp()
const isDesktopToc = ref(
  import.meta.client && !nuxtApp.isHydrating && window.matchMedia('(min-width: 1024px)').matches
)
let tocMediaQuery = null
let syncTocMode = null

// Nuxt / Vue Composables
const direction = useState('direction')
const setDirection = (dir) => { direction.value = dir }
const runtimeConfig = useRuntimeConfig()
const route = useRoute()

const { slug } = route.params
const path = `/ro/blog/${slug}`

// 本文だけをナビゲーションの必須データとし、関連記事用一覧は遅延取得する。
const { data, pending: mainPending } = await useAsyncData(
  `ro-blog-${slug}`,
  () => queryCollection('roBlog')
    .path(path)
    .first(),
  { server: true, lazy: false }
)

const { data: indexArticlesData } = useNuxtData('ro-index-articles')

const toNavigationArticles = (articles = []) => articles
  .filter(article => !article.isArchived)
  .slice()
  .sort((a, b) =>
    String(a.created_at ?? '').localeCompare(String(b.created_at ?? '')) ||
    Number(a.article_number ?? 0) - Number(b.article_number ?? 0)
  )

const { data: queriedArticlesData, execute: loadArticleNavigation } = await useLazyAsyncData(
  'ro-blog-all-articles',
  () => queryCollection('roBlog')
    .select('path', 'title', 'created_at', 'eyecatch', 'article_number', 'blog_tags')
    .where('isArchived', '=', false)
    .order('created_at', 'ASC')
    .order('article_number', 'ASC')
    .all(),
  {
    server: true,
    immediate: import.meta.server,
    default: () => [],
  }
)

// トップからの遷移では取得済み一覧を使い、遷移中の追加クエリを避ける。
const allArticlesData = computed(() => queriedArticlesData.value?.length
  ? queriedArticlesData.value
  : toNavigationArticles(indexArticlesData.value ?? [])
)

// 記事が存在しない場合は404エラー
if (!data.value || (!runtimeConfig.public.isDev && data.value.isArchived)) {
  throw createError({ statusCode: 404, statusMessage: 'Page Not Found' })
}

// 関連記事をcomputedで計算
const currentArticleIndex = computed(() => {
  if (!data.value?.path || !allArticlesData.value) return -1
  return allArticlesData.value.findIndex(article => article.path === data.value.path)
})

const tagMatchCount = (baseTags = [], targetTags = []) => {
  const baseSet = new Set(baseTags)
  return targetTags.filter(tag => baseSet.has(tag)).length
}

const relatedArticles = computed(() => {
  if (currentArticleIndex.value < 0 || !allArticlesData.value) return []

  const articles = allArticlesData.value
  const currentTags = data.value?.blog_tags ?? []

  return articles
    .filter(article => article.path !== data.value?.path)
    .map((article, index) => ({
      article,
      tagScore: tagMatchCount(currentTags, article.blog_tags ?? []),
      distance: Math.abs(index - currentArticleIndex.value),
    }))
    .sort((a, b) =>
      b.tagScore - a.tagScore ||
      a.distance - b.distance ||
      String(b.article.created_at ?? '').localeCompare(String(a.article.created_at ?? ''))
    )
    .slice(0, 6)
    .map(item => item.article)
})

// prev / next を allArticlesData から計算（findSurroundが他セクションを参照する問題を回避）
const prev = computed(() => {
  if (currentArticleIndex.value <= 0 || !allArticlesData.value) return null
  return allArticlesData.value[currentArticleIndex.value - 1]
})

const next = computed(() => {
  if (currentArticleIndex.value < 0 || !allArticlesData.value) return null
  return allArticlesData.value[currentArticleIndex.value + 1] ?? null
})

// articleData のショートハンド（data と同一参照）
const articleData = data

const articleTitle = computed(() => articleData.value?.title || '')
const notebookNo = computed(() => formatNotebookNo(articleData.value?.article_number))
const notebookDate = computed(() => parseNotebookDate(articleData.value?.created_at))
const hasUpdatedDate = computed(() => {
  const updatedAt = articleData.value?.updated_at
  const createdAt = articleData.value?.created_at
  return Boolean(updatedAt && formatToJapaneseDate(updatedAt) !== formatToJapaneseDate(createdAt))
})

let deferredArticleWorkCleanup = null

const scheduleIdleTask = (task, timeout = 700) => {
  if ('requestIdleCallback' in window) {
    const idleId = window.requestIdleCallback(task, { timeout })
    return () => window.cancelIdleCallback(idleId)
  }

  const timeoutId = window.setTimeout(task, 180)
  return () => window.clearTimeout(timeoutId)
}

// onMounted 時の処理
onMounted(async () => {
  tocMediaQuery = window.matchMedia('(min-width: 1024px)')
  syncTocMode = () => { isDesktopToc.value = tocMediaQuery.matches }
  syncTocMode()
  tocMediaQuery.addEventListener('change', syncTocMode)

  deferredArticleWorkCleanup = scheduleIdleTask(async () => {
    deferredArticleWorkCleanup = null
    // トップ以外から来た場合だけ、下部ナビゲーション用一覧を後から補完する。
    if (!allArticlesData.value.length) await loadArticleNavigation()
  })

  // 見出しトラッキングはSideTocのuseEnhancedToc.initialize()に委任
})

onBeforeUnmount(() => {
  deferredArticleWorkCleanup?.()
  if (tocMediaQuery && syncTocMode) tocMediaQuery.removeEventListener('change', syncTocMode)
})

// OGP画像の動的設定（優先順位: ogp_image → eyecatch → FALLBACK_OGP_IMAGE）
const dynamicOgpImage = computed(() => {
  const ogpImage = articleData.value?.ogp_image
  if (ogpImage) {
    return ogpImage.startsWith('http') ? ogpImage : `${BASE_URL}${ogpImage}`
  }
  const eyecatch = articleData.value?.eyecatch
  if (!eyecatch) return FALLBACK_OGP_IMAGE
  return eyecatch.startsWith('http') ? eyecatch : `${BASE_URL}${eyecatch}`
})

// Article構造化データ（JSON-LD）
const articleStructuredData = computed(() => {
  const article = articleData.value
  if (!article) return null

  const siteName = runtimeConfig.public.siteName || 'mesa.ink'
  const orgInfo = { '@type': 'Organization', name: siteName, url: BASE_URL }

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title || article.description,
    description: article.description,
    image: dynamicOgpImage.value,
    datePublished: article.created_at,
    dateModified: article.updated_at || article.created_at,
    author: { '@type': 'Person', name: 'かどめくメサニア', url: 'https://x.com/kado_mesa' },
    publisher: {
      ...orgInfo,
      logo: { '@type': 'ImageObject', url: `${BASE_URL}/logo.webp` }
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${BASE_URL}${route.path}` }
  }
})

// メタタグ設定（computedで自動更新）
useHead(computed(() => ({
  title: articleData.value?.title ?? 'No Title',
  titleTemplate: title => title
    ? `${title}｜めされよ！ーらぐなろくー`
    : 'めされよ！ーらぐなろくー',
  meta: [
    { name: 'description', content: articleData.value?.description ?? '' },
    // 開発環境で確認できるアーカイブ記事も検索対象にはしない
    ...(articleData.value?.isArchived ? [{ name: 'robots', content: 'noindex, nofollow' }] : []),
    { property: 'article:published_time', content: articleData.value?.created_at || '' },
    { property: 'article:modified_time', content: articleData.value?.updated_at || articleData.value?.created_at || '' },
    { property: 'article:author', content: 'かどめくメサニア' },
    { name: 'author', content: 'かどめくメサニア' },
    ...(articleData.value?.blog_tags || []).map(tag => ({
      property: 'article:tag',
      content: tag
    })),
    { property: 'og:title', content: articleData.value?.title ?? '' },
    { property: 'og:type', content: 'article' },
    { property: 'og:image', content: dynamicOgpImage.value },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: articleData.value?.title ?? 'めされよ！ーらぐなろくー' },
    { property: 'og:url', content: `${BASE_URL}${route.path}` },
    { property: 'og:description', content: articleData.value?.description ?? '' },
    { property: 'og:site_name', content: runtimeConfig.public.siteName },
    { property: 'og:locale', content: 'ja_JP' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:site', content: '@kado_mesa' },
    { name: 'twitter:title', content: articleData.value?.title },
    { name: 'twitter:description', content: articleData.value?.description },
    { name: 'twitter:image', content: dynamicOgpImage.value },
    { name: 'twitter:image:alt', content: articleData.value?.title ?? 'めされよ！ーらぐなろくー' },
  ],
  script: [
    articleStructuredData.value ? {
      type: 'application/ld+json',
      innerHTML: serializeJsonLd(articleStructuredData.value)
    } : null
  ].filter(Boolean),
  link: [
    { rel: 'canonical', href: `${BASE_URL}${route.path}` },
  ],
})))
</script>

<style lang="scss">
@use '~/assets/css/ro-article.scss';
</style>
