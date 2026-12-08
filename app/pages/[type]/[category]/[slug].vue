<template>
  <div>
    <!-- ローディング状態 -->
    <ArticleSkeleton v-if="mainPending" />

    <!-- メインコンテンツ -->
    <div v-else class="main-container mesa-soft-page">
      <div class="main-content pt-[80px] pb-6 px-4 sm:px-8 md:px-0">
        <div class="mb-4 px-4 sm:px-0">
          <Breadcrumb :current="articleTitle" />
        </div>
        <div class="article-main">
          <article class="article">
            <template v-if="articleData">
              <div id="eyecatch" :class="{ 'is-hero-reveal-complete': heroRevealComplete }">
                <h1 class="article-title" :style="getArticleTransitionStyle(articleData.path, 'title')">{{ articleData.title }}</h1>
                <div id="triangle"></div>
                <div v-if="articleData.path" class="vt-hero aspect-video relative overflow-hidden w-full"
                  :style="getArticleTransitionStyle(articleData.path, 'image')">
                  <nuxt-picture id="eyecatch-img"
                    :img-attrs="{ class: 'absolute inset-0 w-full h-full object-cover' }"
                    :src="articleData.eyecatch" :alt="`${articleData.title}のアイキャッチ`"
                    width="1280" height="720"
                    sizes="100vw md:1024px lg:1280px"
                    format="avif,webp"
                    loading="eager" fetchpriority="high" />
                </div>
                <div id="chara-info">
                  <img v-if="articleCharaImage" id="chara-img" :src="articleCharaImage"
                    :alt="`${articleData.title}の解説キャラクター`" loading="lazy" />
                </div>
              </div>

              <!-- 記事メタ情報（タグ・日付・アクション） -->
              <div class="article-meta">
                <div class="meta-tags">
                  <TagList :tags="articleData.blog_tags" />
                </div>
                <div class="meta-info" role="group" aria-label="記事情報">
                  <div class="meta-card meta-date-card" aria-label="公開日">
                    <svg class="meta-card-icon" aria-hidden="true" fill="none" stroke="currentColor"
                      viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <time class="meta-card-value" :datetime="articleData.created_at">
                      {{ formatToJapaneseDate(articleData.created_at) }}
                    </time>
                  </div>
                  <div v-if="articleData.updated_at" class="meta-card meta-update-card" aria-label="更新日">
                    <svg class="meta-card-icon" aria-hidden="true" fill="none" stroke="currentColor"
                      viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <time class="meta-card-value" :datetime="articleData.updated_at">
                      {{ formatToJapaneseDate(articleData.updated_at) }}
                    </time>
                  </div>
                  <div v-if="articleData.difficulty" class="meta-card meta-difficulty-card"
                    :class="`difficulty-${articleData.difficulty}`"
                    :aria-label="`難易度: ${getDifficultyLabel(articleData.difficulty)}`">
                    <span class="meta-card-value">{{ getDifficultyLevel(articleData.difficulty) }}</span>
                  </div>
                  <button @click="toggleReadStatus" class="meta-card meta-read-card"
                    :class="{ 'is-read': isRead(path) }" :aria-pressed="isRead(path)"
                    :aria-label="isRead(path) ? 'この記事を未読に戻す' : 'この記事を読了済みにする'">
                    <svg v-if="isRead(path)" class="meta-card-icon" aria-hidden="true" fill="currentColor"
                      viewBox="0 0 20 20">
                      <path fill-rule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clip-rule="evenodd"></path>
                    </svg>
                    <svg v-else class="meta-card-icon" aria-hidden="true" fill="none" stroke="currentColor"
                      viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span class="meta-card-value">{{ isRead(path) ? '読了済み' : '未読' }}</span>
                  </button>
                  <button @click="copyUrl" class="meta-card meta-copy-card" :class="{ 'copied': copyFeedback }"
                    aria-label="記事のURLをクリップボードにコピー">
                    <svg class="meta-card-icon" aria-hidden="true" fill="none" stroke="currentColor"
                      viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <span class="meta-card-value">{{ copyFeedback ? 'コピー完了' : 'URLコピー' }}</span>
                  </button>
                  <LazyEnhancedBookmarkButton :slug="slug" :title="articleData.title" :category="category" />
                  <!-- スクリーンリーダー向けライブリージョン -->
                  <div class="sr-only" role="status" aria-live="polite" aria-atomic="true">
                    {{ announceMessage }}
                  </div>
                </div>
              </div>

              <!-- この記事でわかること（検索から来た人が、求める答えがあるかをすぐ判断できるように） -->
              <div v-if="articleData.description" class="article-lead">
                <p class="article-lead__label">この記事でわかること</p>
                <p class="article-lead__text">{{ articleData.description }}</p>
              </div>

              <div class="content_doc" id="content_doc">
                <ContentRenderer v-if="articleData" :value="articleData" />
              </div>
            </template>

            <!-- 記事の終わり: シェアと「次に読む」。1記事で帰らず、次の記事へ進めるようにする -->
            <template v-if="articleData">
              <ArticleShare :title="articleData.title" :url="`${BASE_URL}${route.path}`" />
              <LazyArticleNextReads :current-path="path" :articles="seriesArticles || []" />
            </template>

            <!-- 前後記事ナビゲーション（記事末尾の補助UIなのでLazyロード） -->
            <LazyArticlePagination :prev="prev" :next="next" :category="category" :type="type" @direction="setDirection" />

          </article>
        </div>
      </div>

      <aside class="sidebar">
        <div class="sidebar-content">
          <div class="sticky-container">
            <LazySideToc :tocLinks="articleData?.body?.toc?.links || []" />
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>


<script setup>
import { serializeJsonLd } from '~/utils/jsonLd'
import { useArticleViewTransition } from '~/composables/useArticleViewTransition'

defineOptions({ inheritAttrs: false })

// Constants
const BASE_URL = 'https://mesa.ink'
const FALLBACK_OGP_IMAGE = 'https://dev.web-dev-course.pages.dev/ogp2.webp'

// Composables
const { formatToJapaneseDate } = useFormatDate()
const { isRead, markAsRead, markAsUnread, initializeCategoryProgress } = useProgress()
const { markArticleAsRead, updateLastReadPosition } = useCategoryProgress()
const { startTracking } = useSimpleReadingTracker()
const {
  getArticleTransitionStyle,
  animateArticleImageToHero,
  pendingArticleImageTransition
} = useArticleViewTransition()

// 難易度ユーティリティ
import { getDifficultyLevel, getDifficultyLabel } from '~/utils/difficulty'

// アクセシビリティ用のフィードバック
const copyFeedback = ref(false)
const announceMessage = ref('')
const heroRevealComplete = ref(false)

// 一時的なフィードバックメッセージを表示するユーティリティ
const showTemporaryMessage = (message, duration = 2000) => {
  announceMessage.value = message
  setTimeout(() => {
    announceMessage.value = ''
  }, duration)
}


// Nuxt / Vue Composables
const direction = useState('direction')
const setDirection = (dir) => { direction.value = dir }
const runtimeConfig = useRuntimeConfig()
const route = useRoute()

const { type, category, slug } = route.params
const path = `/${type}/${category}/${slug}`

// カテゴリマッピング（小文字 -> 実際のディレクトリ名）
const categoryMapping = {
  'javascriptlap1': 'JavaScriptLap1',
  'javascriptlap2': 'JavaScriptLap2',
  'javascriptlap3': 'JavaScriptLap3',
  'javascriptlap4': 'JavaScriptLap4',
  'javascriptlap5': 'JavaScriptLap5',
  'vue3': 'Vue3',
  'typescript': 'TypeScript'
}
const mappedCategory = categoryMapping[category] || category

// 並列実行で高速化
// 最適化: 並列処理でデータ取得 + 必要最小限のフィールド + サーバー側実行
// v3: コレクション名を type から導出（'article' または 'game'）
const collectionName = type === 'game' ? 'game' : 'article'

const [
  { data, pending: mainPending },
  { data: surroundingArticles },
  { data: seriesArticles }
] = await Promise.all([
  // メイン記事データ
  useAsyncData(
    `${type}-${category}-${slug}`,
    () => queryCollection(collectionName).path(path).first(),
    { server: true, lazy: false }
  ),

  // 前後の記事
  useAsyncData(
    `surround-${category}-${slug}`,
    () => queryCollectionItemSurroundings(collectionName, path, {
      fields: ['title', 'created_at']
    }),
    { server: true, lazy: false }
  ),

  // 同じ連載の一覧（「次に読む」を選ぶため）。連載ごとに1回だけ取り、必要な項目に絞る
  useAsyncData(
    `series-list-${type}-${category}`,
    () => queryCollection(collectionName)
      .select('path', 'title', 'blog_tags', 'created_at')
      .where('path', 'LIKE', `/${type}/${category}/%`)
      .where('isArchived', '=', false)
      .order('created_at', 'DESC')
      .all(),
    { server: true, lazy: false, default: () => [] }
  )
])

// prev / next を計算
const prev = computed(() => surroundingArticles.value?.[0] || null)
const next = computed(() => surroundingArticles.value?.[1] || null)

// articleData のショートハンド
const articleData = computed(() => data.value)

const articleTitle = computed(() => articleData.value?.title || '')

const articleCharaImage = computed(() => {
  const chara = articleData.value?.chara || ''
  if (chara.includes('/blog/chara/yui_stand')) return '/yui_intro.png'
  if (chara.includes('/blog/chara/mesa_stand')) return '/mesa_intro.png'
  return chara
})

// 読了状態切り替え
const toggleReadStatus = () => {
  const wasRead = isRead(path)
  wasRead ? markAsUnread(path) : markAsRead(path)
  showTemporaryMessage(wasRead ? 'この記事を未読に戻しました' : 'この記事を読了済みにしました')
}

const copyUrl = async () => {
  try {
    await navigator.clipboard.writeText(window.location.href)
    copyFeedback.value = true
    showTemporaryMessage('URLをクリップボードにコピーしました')
    setTimeout(() => { copyFeedback.value = false }, 2000)
  } catch (err) {
    console.error('URLのコピーに失敗しました:', err)
    showTemporaryMessage('URLのコピーに失敗しました')
  }
}

// スクロール位置の追跡用変数
let scrollTimer = null

// スクロールハンドラー（クリーンアップ用に参照を保持）
let scrollHandler = null
let heroTransitionTimers = []

const delayHeroTransitionRetry = (delay) => new Promise((resolve) => {
  const timer = window.setTimeout(resolve, delay)
  heroTransitionTimers.push(timer)
})

const waitForNextPaint = () => new Promise((resolve) => {
  if (typeof window === 'undefined') {
    resolve()
    return
  }

  window.requestAnimationFrame(() => resolve())
})

const getHeroImageElement = () => document.querySelector('#eyecatch .vt-hero img')

const waitForHeroImageReadiness = async () => {
  if (typeof window === 'undefined') return

  await nextTick()
  const image = getHeroImageElement()
  if (!image) return

  if (image.complete && image.naturalWidth > 0) return

  await new Promise((resolve) => {
    const timer = window.setTimeout(resolve, 2500)
    const done = () => {
      window.clearTimeout(timer)
      resolve()
    }

    image.addEventListener('load', done, { once: true })
    image.addEventListener('error', done, { once: true })
  })
}

const scheduleHeroImageTransition = async (attempt = 0) => {
  if (typeof window === 'undefined') return false
  if (!pendingArticleImageTransition.value) return false

  await waitForNextPaint()
  await nextTick()

  const didAnimate = await animateArticleImageToHero(
    articleData.value?.path || path,
    document.querySelector('#eyecatch .vt-hero')
  )

  if (didAnimate || attempt >= 5) return didAnimate

  const retryDelay = [80, 160, 320, 640, 1000][attempt] || 1000
  await delayHeroTransitionRetry(retryDelay)
  return scheduleHeroImageTransition(attempt + 1)
}

const revealArticleHeroChrome = async () => {
  await nextTick()

  const { $gsap } = useNuxtApp()
  const charaElement = document.querySelector('#chara-img')
  const titleElement = document.querySelector('#eyecatch .article-title')

  if (!$gsap || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    heroRevealComplete.value = true
    return
  }

  const revealTargets = [charaElement, titleElement].filter(Boolean)
  if (revealTargets.length === 0) {
    heroRevealComplete.value = true
    return
  }

  if (charaElement) {
    $gsap.set(charaElement, { autoAlpha: 0, scale: 0.96, y: 8 })
  }
  if (titleElement) {
    $gsap.set(titleElement, { autoAlpha: 0, y: 10 })
  }

  const timeline = $gsap.timeline({
    onComplete: () => {
      heroRevealComplete.value = true
    }
  })

  if (charaElement) {
    timeline.to(charaElement, {
      autoAlpha: 1,
      scale: 1,
      y: 0,
      duration: 0.42,
      ease: 'power2.out'
    })
  }

  if (titleElement) {
    timeline.to(titleElement, {
      autoAlpha: 1,
      y: 0,
      duration: 0.42,
      ease: 'power2.out'
    }, charaElement ? '>-0.04' : 0)
  }
}

const runArticleHeroIntro = async () => {
  await waitForHeroImageReadiness()
  await scheduleHeroImageTransition()
  await revealArticleHeroChrome()
}

// onMounted 時の処理（統合済み）
onMounted(async () => {
  // アーカイブ記事のリダイレクト
  if (!runtimeConfig.public.isDev && articleData.value?.isArchived) {
    navigateTo('/')
    return
  }

  // 進捗記録（useCategoryProgressを使用）
  if (path && mappedCategory) {
    markArticleAsRead(mappedCategory, path)

    // スクロール位置の追跡
    scrollHandler = () => {
      if (scrollTimer) clearTimeout(scrollTimer)
      scrollTimer = setTimeout(() => {
        updateLastReadPosition(mappedCategory, path, window.scrollY)
      }, 500)
    }
    window.addEventListener('scroll', scrollHandler)
  }

  // カテゴリ進捗の初期化
  initializeCategoryProgress([])

  // UI初期化
  animateElements()
  void runArticleHeroIntro()

  // 読了追跡を開始
  if (articleData.value) {
    startTracking(path, category)
  }
})

// クリーンアップ
onUnmounted(() => {
  if (scrollTimer) clearTimeout(scrollTimer)
  heroTransitionTimers.forEach((timer) => clearTimeout(timer))
  heroTransitionTimers = []
  if (scrollHandler) {
    window.removeEventListener('scroll', scrollHandler)
  }
})

/**
 * GSAP を用いたアニメーション
 * gsap は plugins/gsap.client.js から $gsap として供給される。
 * プラグイン未ロード時はアニメーションをスキップ（CSSのみで表示）。
 */
function animateElements() {
  const { $gsap } = useNuxtApp()
  if (!$gsap) return

  const atElement = document.querySelector('.at')

  if (atElement) {
    $gsap.set(atElement, { opacity: 0, x: 100 })
    $gsap.to(atElement, { opacity: 1, x: 0, duration: 1, delay: 0.5, ease: 'back.out' })
  }
}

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

// カテゴリラベルの取得
const categoryLabel = computed(() => route.params.category || '')

// Article構造化データ（JSON-LD）
const articleStructuredData = computed(() => {
  const article = articleData.value
  if (!article) return null

  const siteName = runtimeConfig.public.siteName || 'mesa.ink'
  const orgInfo = { '@type': 'Organization', name: siteName, url: BASE_URL }

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    image: dynamicOgpImage.value,
    datePublished: article.created_at,
    dateModified: article.updated_at || article.created_at,
    author: orgInfo,
    publisher: {
      ...orgInfo,
      logo: { '@type': 'ImageObject', url: `${BASE_URL}/logo.webp` }
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${BASE_URL}${route.path}` }
  }
})

// メタタグ設定
useHead(() => ({
  title: articleData.value?.title ?? 'No Title',
  titleTemplate: (title) => title ? `${title}｜めされよ！` : 'めされよ！',
  meta: [
    { name: 'description', content: articleData.value?.description ?? '' },
    // 公開日・更新日のメタタグ
    { property: 'article:published_time', content: articleData.value?.created_at || '' },
    { property: 'article:modified_time', content: articleData.value?.updated_at || articleData.value?.created_at || '' },
    // 著者情報
    { property: 'article:author', content: runtimeConfig.public.siteName || 'mesa.ink' },
    { name: 'author', content: runtimeConfig.public.siteName || 'mesa.ink' },
    // カテゴリ・タグ情報
    { property: 'article:section', content: String(categoryLabel.value) },
    ...(articleData.value?.blog_tags || []).map((tag: string) => ({
      property: 'article:tag',
      content: tag
    })),
    // OGP
    { property: 'og:title', content: articleData.value?.title ?? '' },
    { property: 'og:type', content: 'article' },
    { property: 'og:image', content: dynamicOgpImage.value },
    { property: 'og:url', content: `${BASE_URL}${route.path}` },
    { property: 'og:description', content: articleData.value?.description ?? '' },
    { property: 'og:site_name', content: runtimeConfig.public.siteName },
    { property: 'og:locale', content: 'ja_JP' },
    // Twitter Card（X Card）の実装
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: articleData.value?.title ?? '' },
    { name: 'twitter:description', content: articleData.value?.description ?? '' },
    { name: 'twitter:image', content: dynamicOgpImage.value },
  ],
  script: articleStructuredData.value
    ? [
        {
          type: 'application/ld+json',
          innerHTML: serializeJsonLd(articleStructuredData.value)
        }
      ]
    : [],
  link: [
    // canonicalタグの実装
    {
      rel: 'canonical',
      href: `${BASE_URL}${route.path}`
    },
  ],
}))
</script>
<style lang="scss">
.main-container {
  display: block;
  max-width: none;
  margin: 0 auto;
  width: 100%;
  padding: 0;
  box-sizing: border-box;
  background: #fffdfb;

  @media (max-width: 768px) {
    max-width: 100vw;
    overflow-x: hidden;
    margin: 0;
    padding: 0;
  }

  @media (min-width: 1024px) {
    display: flex;
    justify-content: center;
    padding-left: 1.25rem;
    padding-right: 1.25rem;
  }
}

.main-content {
  width: 100%;
  max-width: 960px;

  @media (max-width: 767px) {
    padding-left: 0;
    padding-right: 0;
    padding-bottom: 0;
    margin-top: 0;
  }

  @media (min-width: 1024px) {
    flex: 0 1 960px;
  }
}

.article-main {
  margin-left: 0;
  margin-right: 0;
  overflow: visible;
  width: 100%;
  max-width: 100%;
  min-width: 0;

  @media (max-width: 768px) {
    overflow-x: hidden;
  }

  .article {
    background: #fffdfb;
    padding-bottom: 1.5rem;
    transition: all 0.3s ease;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    overflow-x: clip;
    overflow-wrap: break-word;

    @media (min-width: 768px) {
      padding-bottom: 2rem;
    }

    @media (max-width: 768px) {
      padding-bottom: calc(12rem + env(safe-area-inset-bottom));
    }
  }

  /* 記事メタ情報（アイキャッチ下） */
  .article-meta {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: 1rem 1.25rem;
    margin-bottom: 1.5rem;
    background: rgba(255, 255, 255, 0.82);
    border-radius: 0 0 8px 8px;
    border: 1px solid var(--tone-line);
    border-top: none;
    box-shadow: none;
    position: relative;
    overflow: visible;

    /* 和紙テクスチャの背景オーバーレイ */
    &::before {
      content: "";
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='25' height='25' viewBox='0 0 20 20'%3E%3Cg fill-opacity='0.1'%3E%3Cpolygon fill='%23FFBAD4' points='20 10 10 0 0 0 20 20'/%3E%3Cpolygon fill='%23FFBAD4' points='0 10 0 20 10 20'/%3E%3C/g%3E%3C/svg%3E");
      opacity: 0.35;
      z-index: 0;
      pointer-events: none;
    }

    >* {
      position: relative;
      z-index: 1;
    }

    @media (min-width: 769px) {
      padding-right: 250px;
      min-height: 120px;
    }

    @media (max-width: 768px) {
      padding-right: 1.25rem;
      padding-left: 1rem;
      padding-top: 1rem;
      padding-bottom: 1rem;
    }
  }

  .meta-tags {
    padding-bottom: 0.75rem;
    border-bottom: 1px solid var(--tone-about-line);
  }

  .meta-info {
    display: flex;
    flex-wrap: wrap;
    align-items: stretch;
    gap: 0.5rem;
  }

  .meta-card {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.5rem 0.75rem;
    border-radius: 8px;
    border: 1px solid;
    box-shadow: none;
    transition: all 0.2s ease;

    &:focus {
      outline: 2px solid var(--tone-about-rose);
      outline-offset: 2px;
    }

    &:focus:not(:focus-visible) {
      outline: none;
    }

    &:focus-visible {
      outline: 2px solid var(--tone-about-rose);
      outline-offset: 2px;
      box-shadow: none;
    }
  }

  .meta-card-icon {
    width: 1rem;
    height: 1rem;
    flex-shrink: 0;
  }

  .meta-card-value {
    font-size: 0.8125rem;
    font-weight: 400;
    white-space: nowrap;
  }

  /* メタカードの方針:
     - データ表示（公開日/更新日/難易度）はニュートラルなグレー基調
     - アクション（読了/URLコピー/ブックマーク）はサイト基調のローズ
     - 状態変化（読了済み/コピー済み）はローズの濃淡で示す
   */

  /* データ表示（公開日/更新日）: グレー */
  .meta-date-card,
  .meta-update-card {
    background: rgba(255, 255, 255, 0.72);
    border-color: var(--tone-about-line);
    color: var(--tone-about-ink);
  }

  /* 読了ボタン（アクション）: ローズアウトライン → 押すとローズ塗り */
  .meta-read-card {
    background: rgba(255, 250, 247, 0.78);
    border-color: rgba(244, 124, 158, 0.34);
    color: var(--tone-about-rose);
    cursor: pointer;

    &:hover {
      background: rgba(255, 169, 190, 0.16);
      border-color: rgba(244, 124, 158, 0.46);
    }

    &.is-read {
      background: var(--tone-about-rose);
      border-color: var(--tone-about-rose);
      color: #ffffff;

      &:hover {
        background: #e76b91;
        border-color: #e76b91;
      }
    }
  }

  /* URLコピー（アクション）: ローズアウトライン → コピー時に一時的にローズ塗り */
  .meta-copy-card {
    background: rgba(255, 250, 247, 0.78);
    border-color: rgba(244, 124, 158, 0.34);
    color: var(--tone-about-rose);
    cursor: pointer;

    &:hover {
      background: rgba(255, 169, 190, 0.16);
      border-color: rgba(244, 124, 158, 0.46);
    }

    &.copied {
      background: var(--tone-about-rose);
      border-color: var(--tone-about-rose);
      color: #ffffff;
    }
  }

  /* 難易度バッジ: グレー基調 + テキストでレベル表現
     色分けは記事ジャンルに依存させない（鬱陶しい色の散らかりを排除） */
  .meta-difficulty-card {
    background: rgba(244, 124, 158, 0.1);
    border-color: rgba(244, 124, 158, 0.24);
    color: var(--tone-about-ink);

    &.difficulty-intermediate {
      background: rgba(244, 124, 158, 0.12);
      border-color: rgba(244, 124, 158, 0.28);
    }

    &.difficulty-advanced {
      background: rgba(244, 124, 158, 0.16);
      border-color: rgba(244, 124, 158, 0.34);
      color: var(--tone-about-ink);
    }
  }

  /* スクリーンリーダー専用（視覚的に隠す） */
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

  #eyecatch {
    position: relative;
    margin-bottom: 0;
    overflow: visible;

    &:not(.is-hero-reveal-complete) {
      #chara-img,
      .article-title {
        opacity: 0;
      }
    }

    .vt-hero {
      min-height: 400px;

      @media (max-width: 1023px) {
        aspect-ratio: 16 / 10;
        min-height: 450px;
      }

      @media (max-width: 768px) {
        aspect-ratio: 4 / 3;
        min-height: clamp(21rem, 92vw, 28rem);
      }

      @media (max-width: 426px) {
        min-height: clamp(21rem, 98vw, 25rem);
      }
    }

    #chara-info {
      display: flex;
      align-items: start;
      justify-content: flex-end;
      position: absolute;
      top: calc(7% + 8rem + 60px); /* 吹き出し位置 + 吹き出し高さ + 間隔 */
      width: 100%;
      z-index: 2;

      #chara-img {
        height: 340px;
        width: auto;
        margin-right: 80px;
        pointer-events: none;
        view-transition-name: chara;
        object-fit: contain;
        object-position: top;
        display: block;
        visibility: visible;
      }

      @media (max-width: 1023px) {
        top: auto;
        bottom: 0;
        left: auto;
        right: 1rem;
        width: auto;
        justify-content: flex-end;

        #chara-img {
          height: clamp(260px, 40vw, 320px);
          margin-right: 0;
        }
      }

      @media (max-width: 520px) {
        right: 0.5rem;

        #chara-img {
          height: clamp(210px, 58vw, 250px);
        }
      }

      @media (max-width: 426px) {
        #chara-img {
          height: clamp(200px, 60vw, 230px);
        }
      }
    }

    .article-title {
      position: absolute;
      width: 90%;
      left: 50%;
      top: 7%;
      transform: translate(-50%, 0);
      padding: 1.5rem 1rem 1.5rem 1.5rem;
      border-radius: 5px;
      background-color: var(--color-heading-background);
      border: 3px solid var(--color-text);
      box-shadow: -3px 3px 0 0 var(--color-text);
      font-weight: bold;
      min-height: 8rem;
      display: flex;
      align-items: center;
      z-index: 3;
      overflow-wrap: anywhere;
      word-break: normal;
      line-break: strict;
      overflow: visible;

      &:before,
      &:after {
        position: absolute;
        right: 120px;
        left: auto;
        height: 0;
        width: 0;
        border: solid transparent;
        content: "";
      }

      &:before {
        top: 100%;
        margin-right: -12px;
        border-color: transparent;
        border-top-color: var(--color-text);
        border-left-color: var(--color-text);
        border-width: 15px;
      }

      &:after {
        top: 99%;
        margin-right: -7px;
        border-color: transparent;
        border-top-color: var(--color-heading-background);
        border-left-color: var(--color-heading-background);
        border-width: 11px;
      }

      @media (max-width: 1023px) {
        position: absolute;
        left: 50%;
        top: 1rem;
        transform: translate(-50%, 0);
        width: 92%;
        padding: 0.875rem 0.75rem;
        min-height: 5rem;
        font-size: 1.1rem;
        line-height: 1.4;

        &:before,
        &:after {
          right: 15%;
          left: auto;
          transform: none;
        }

        &:before {
          margin-right: -10px;
          border-width: 12px;
        }

        &:after {
          margin-right: -6px;
          border-width: 9px;
        }
      }

      @media (max-width: 520px) {
        width: 94%;
        padding: 0.75rem 0.625rem;
        min-height: 4.5rem;
        font-size: 1rem;
        top: 0.75rem;

        &:before,
        &:after {
          right: 12%;
        }

        &:before {
          margin-right: -8px;
          border-width: 10px;
        }

        &:after {
          margin-right: -5px;
          border-width: 8px;
        }
      }
    }

  }

  // h2: 最も目立つ - 背景色 + 太い左ボーダー
  .content_doc h2 {
    font-size: 1.5rem;
    font-weight: 700;
    padding: 0.62em 0.82em;
    line-height: 1.5;
    border-left: 5px solid var(--tone-about-rose);
    margin: 3rem 0 1.25rem;
    background-color: rgba(255, 169, 190, 0.16);
    border-radius: 0 8px 8px 0;
    color: var(--color-text);

    @media (max-width: 768px) {
      font-size: 1.375rem;
      margin: 2.5rem 0 1rem;
    }
  }

  // h3: 左ボーダーのみ（h2より控えめだが目立つ）
  .content_doc h3 {
    position: relative;
    padding: 0.24em 0 0.34em 0.72em;
    font-size: 1.16rem;
    line-height: 1.55;
    margin: 2.2rem 0 0.9rem;
    font-weight: 700;
    border-left: 3px solid var(--tone-about-pink);
    background-color: transparent;
    color: var(--color-text);

    @media (max-width: 768px) {
      font-size: 1.1rem;
      margin: 1.8rem 0 0.75rem;
    }
  }

  // h4: 細い左ボーダー（h3より控えめ）
  .content_doc h4 {
    padding: 0.3em 0 0.3em 0.6em;
    font-weight: 700;
    font-size: 1.1rem;
    margin: 1.5rem 0 0.625rem;
    color: var(--color-text);
    border-left: 2px solid var(--tone-about-rose);

    @media (max-width: 768px) {
      font-size: 1.05rem;
      margin: 1.25rem 0 0.5rem;
    }
  }

  // h5: 装飾なし、太字のみ
  .content_doc h5 {
    padding: 0.2em 0;
    font-weight: 600;
    font-size: 1rem;
    margin: 1.25rem 0 0.5rem;
    color: var(--color-text);

    @media (max-width: 768px) {
      font-size: 0.95rem;
      margin: 1rem 0 0.375rem;
    }
  }

  // h6: 最も控えめ - 細字、薄い色
  .content_doc h6 {
    padding: 0.2em 0;
    font-weight: 600;
    font-size: 0.95rem;
    margin: 1rem 0 0.5rem;
    color: var(--color-text-muted);

    @media (max-width: 768px) {
      font-size: 0.9rem;
      margin: 0.875rem 0 0.375rem;
    }
  }

  summary {
    margin: 2rem 0;
    padding: 1rem;
    background-color: var(--color-background-light);
    border: 2px solid var(--color-accent);
    border-radius: 5px;

    >ul,
    >ol {
      margin-left: 1.5rem;
    }

    p {
      margin: 0.5rem 0;
    }

    &:hover {
      background-color: var(--color-background);
    }
  }
}

#prev,
#next {
  background-size: 50%;
}

.content_doc {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow-wrap: break-word;
  word-break: normal;

  > * {
    max-width: 100%;
    box-sizing: border-box;
  }

  @media (max-width: 768px) {
    padding-left: 1rem;
    padding-right: 1rem;
    font-size: 1rem;
    line-height: 1.8;
  }

  >div>p {
    line-height: 1.8;
  }

  p+p {
    margin-top: 1rem;
  }

  ul {
    margin-left: 0.5rem;
    list-style: none;

    li {
      position: relative;
      margin-top: 0.5rem;
      padding-left: 1.25rem;

      // 1階層目: ◆（塗りつぶしダイヤ）
      &::before {
        content: "◆";
        position: absolute;
        left: 0;
        top: 0;
        color: var(--color-primary);
        font-size: 0.6em;
        line-height: 2.4;
      }
    }

    // ネストしたul
    ul {
      margin-top: 0.5rem;
      margin-left: 0.25rem;

      // 2階層目: ◇（白抜きダイヤ）
      li::before {
        content: "◇";
        font-size: 0.55em;
        color: var(--color-primary);
      }

      // 3階層目: ・（点）
      ul li::before {
        content: "・";
        font-size: 0.8em;
        line-height: 1.8;
        color: var(--color-text-muted);
      }
    }
  }

  ol {
    margin-left: 0.5rem;
    list-style: none;
    counter-reset: ol-counter;

    li {
      position: relative;
      margin-top: 0.5rem;
      padding-left: 1.5rem;
      counter-increment: ol-counter;

      &::before {
        content: counter(ol-counter) ".";
        position: absolute;
        left: 0;
        top: 0;
        color: var(--tone-about-rose);
        font-weight: 600;
        font-size: 0.9em;
      }
    }

    // ネストしたol
    ol {
      margin-top: 0.5rem;
      margin-left: 0.25rem;
      counter-reset: ol-counter-nested;

      li {
        counter-increment: ol-counter-nested;

        &::before {
          content: counter(ol-counter-nested, lower-alpha) ".";
          color: var(--tone-about-rose);
        }
      }

      // 3階層目
      ol {
        counter-reset: ol-counter-nested2;

        li {
          counter-increment: ol-counter-nested2;

          &::before {
            content: counter(ol-counter-nested2, lower-roman) ".";
            color: var(--color-text-muted);
          }
        }
      }
    }
  }

  /* キャラクターダイアログの画像を除外 */
  img:not(.balloon img) {
    width: 100%;
    height: auto;
    border: rgba(244, 124, 158, 0.22) 1px solid;
    display: block;
    margin: 5px auto 40px 0;
  }

  /* キャラクターダイアログの画像は元のサイズを維持 */
  .balloon img {
    width: 80px !important;
    height: 80px !important;
    border: none !important;
    margin: 0 !important;
    flex-shrink: 0 !important;

    @media (max-width: 500px) {
      width: 48px !important;
      height: 48px !important;
    }
  }

  table {
    display: table;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    margin: 10px auto;
    width: fit-content;
    max-width: 100%;
    min-width: 75%;
    border-collapse: separate;
    border-spacing: 0;
    border-radius: 8px;
    background-color: #ffffff;
    border: 1px solid #e3bebd;
    box-sizing: border-box;

    @media (max-width: 768px) {
      display: block;
      min-width: 100%;
      width: 100%;
      max-width: 100%;
      font-size: 0.875rem;
    }

    th,
    td {
      padding: 10px 15px;
      border-bottom: 1px solid #eaeaea;
      border-right: 1px solid #eaeaea;
      width: fit-content;

      @media (max-width: 768px) {
        padding: 8px 10px;
        font-size: 0.875rem;
      }
    }

    th {
      background-color: #f4a7a9;
      color: #ffffff;
      font-weight: 600;
      text-align: left;
      border-bottom: 2px solid #d65654;
    }

    td {
      background-color: #fff;
    }

    tr:nth-child(even) td {
      background-color: #fff8f6;
    }

    tr:hover td {
      background-color: rgba(214, 86, 84, 0.1);
      transition: background-color 0.3s ease;
    }

    tr:last-child td {
      border-bottom: none;
    }

    th:last-child,
    td:last-child {
      border-right: none;
    }

    tr td:first-child {
      font-weight: 500;
      color: #555;
    }
  }
}

@keyframes pulse {

  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.8;
  }
}

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }

  100% {
    background-position: 200% 0;
  }
}

#sidetoc {
  font-size: 0.9rem;
  position: static;
  top: auto;
  width: 300px;
  font-weight: 400;
  color: var(--tone-about-ink);
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid var(--tone-about-line);
  border-radius: 8px;
  box-shadow: none;

  >ul {
    position: relative;

    >li {
      position: relative;
      padding-left: 30px;

      &::before {
        content: "";
        position: absolute;
        top: 0;
        left: 15px;
        bottom: 0;
        width: 2px;
        background-color: rgba(255, 169, 190, 0.72);
        transition: background-color 0.3s;
      }

      &:has(a.active) {
        background-color: rgba(255, 169, 190, 0.12);

        &::before {
          background-color: var(--tone-about-rose);
        }
      }

      a {
        transition: color 0.3s;

        &:hover {
          color: var(--tone-about-rose);
        }

        &.active {
          color: var(--tone-about-rose);
        }
      }

      ul>li {
        padding-left: 20px;
        position: relative;

        &::before {
          content: "›";
          position: absolute;
          top: 50%;
          left: 0;
          transform: translateY(-57%);
          color: var(--tone-about-rose);
          font-size: 18px;
          transition: color 0.3s;
        }

        &:has(a.active) {
          &::before {
            color: var(--tone-about-rose);
          }
        }
      }
    }
  }

  .sidetoc-title {
    font-size: 1.2rem;
    margin: 5px;
    color: var(--tone-about-rose);
  }
}

.article-main {
  .article-title {
    font-size: 1.8rem;
    height: fit-content;
  }

  ul,
  ol {
    margin: 20px 30px;
  }

  ol {
    list-style-type: decimal;
  }
}

.pagination {
  margin-top: 1.5rem;
  display: flex;
  margin-left: 0.5rem;
  margin-right: 0.5rem;

  @media (min-width: 1024px) {
    flex: 0 0 20rem;
    margin-left: 0;
    margin-right: 0;
  }

  @media (max-width: 426px) {
    flex-wrap: wrap;
  }

  #prev,
  #next {
    width: 100%;
    border-radius: 0 5px 5px 0;
    margin: 0;

    &:only-child {
      width: 100%;
      border-radius: 5px;
      margin: 0;
    }

    @media (max-width: 426px) {
      border-radius: 5px;
    }
  }

  #prev {
    margin-right: 0.25rem;
    border-radius: 5px 0 0 5px;

    * {
      text-align: left;
    }

    @media (max-width: 426px) {
      border-radius: 5px;
      margin-bottom: 16px;
      margin-right: 0;
    }
  }

  .pagination-link {
    cursor: pointer;
    padding: 0.5rem;
    padding-left: 1.5rem;
    padding-right: 1.5rem;
    overflow: visible;
    width: 100%;

    span {
      font-size: 0.75rem;
    }

    &:last-child {
      text-align: right;
    }
  }
}

.sidebar {
  margin-top: 1.5rem;
  display: flex;
  margin-left: 0.5rem;
  margin-right: 0.5rem;

  @media (min-width: 1024px) {
    margin-left: 0;
    margin-right: 0;
  }

  .sidebar-content {
    max-width: 20rem;
    align-self: flex-start;
    overflow: visible;
    display: none;
    height: fit-content;

    @media (min-width: 1024px) {
      display: block;
      margin-left: 1.5rem;
      position: sticky;
      top: 88px;
      max-height: calc(100vh - 112px);
    }

    .sticky-container {
      position: static;
      top: auto;
      height: fit-content;
    }

    .latest-articles {
      font-size: 0.875rem;
      background-color: var(--color-background-light);
      box-shadow: none;
      margin-top: 2.5rem;
      border-radius: 0.5rem;
      padding-top: 1.25rem;
      padding-bottom: 1.25rem;
      padding-left: 0.75rem;
      padding-right: 0.75rem;

      .latest-article-item {
        padding-left: 1rem;
        padding-right: 1rem;
        padding-top: 0.5rem;
        padding-bottom: 0.5rem;
      }

      .latest-article-link {
        display: block;

        &:hover {
          color: var(--color-secondary);
        }
      }
    }
  }
}

pre {
  padding: 0 1rem;
  margin: 1rem 0;
  // background-color: var(--color-background);
  background-color: rgb(17 24 39);
  border-radius: 0.5rem;
  font-size: 0.875rem; // 14px - コードの折り返しを減らすため
  overflow-x: auto;
  max-width: 100%;
  box-sizing: border-box;
  -webkit-overflow-scrolling: touch;

  @media (max-width: 768px) {
    padding: 0.875rem;
    font-size: 0.8125rem;
  }

  &::-webkit-scrollbar {
    width: 0.5rem;
    height: 0.5rem;

    &-thumb {
      background-color: var(--color-accent);
      border-radius: 0.25rem;
    }

    &-track {
      background-color: var(--color-background);
      border-radius: 0.25rem;
    }
  }

  code {
    color: #604ee9;
    font-family: "DEVGothic";
    background-color: rgb(17 24 39);
  }

  +p {
    margin: 0;
  }
}

code {
  padding: 0 5px;
  font-family: "DEVGothic";
  color: #604ee9;
  background-color: var(--color-background);
  border-radius: 0.3rem;
  height: fit-content;
  counter-reset: line-number;

  * {
    font-family: "DEVGothic" !important;
  }
}

@media screen and (max-width: 520px) {
  .article-main {

    .tags,
    .at {
      display: none;
    }

    #mobile-info {
      display: block;
    }
  }
}

@media screen and (max-width: 426px) {
  .article-main {
    .article {
      padding-top: 0;
    }
  }

  .content_doc {
    img:not(.balloon img) {
      height: auto;
      border: var(--color-accent) 1px solid;
      position: relative;
      left: 50%;
      transform: translateX(-50%);
      width: 100%;
      max-width: 100%;
      margin: 5px 0 40px 0;
    }

    /* キャラクターダイアログの画像はそのまま */
    .balloon img {
      position: static;
      left: auto;
      transform: none;
    }

    ul,
    ol {
      margin: 20px 0 20px 20px;

      li+li {
        margin-top: 15px;
      }

      img:not(.balloon img) {
        margin-left: calc(50% - 10px);
      }
    }
  }
}

/* 読了切り替えボタンのスタイル */
.read-toggle-btn {
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
  border: 2px solid;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;

  &.read {
    background-color: #e11d48;
    border-color: #e11d48;
    color: white;

    &:hover {
      background-color: #be123c;
      border-color: #be123c;
      transform: translateY(-1px);
      box-shadow: none;
    }
  }

  &.unread {
    background-color: transparent;
    border-color: #6b7280;
    color: #6b7280;

    &:hover {
      background-color: #6b7280;
      color: white;
      transform: translateY(-1px);
      box-shadow: none;
    }
  }

  &.mobile {
    font-size: 0.8rem;
    padding: 5px 10px;
  }

  svg {
    flex-shrink: 0;
  }
}

</style>

<style scoped>
/* この記事でわかること */
.article-lead {
  position: relative;
  margin: 0 0 2rem;
  padding: 1.1rem 1.25rem 1.2rem 1.5rem;
  overflow: hidden;
  background: var(--color-surface);
  border: 1px solid var(--tone-pink-line);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-soft);
}

.article-lead::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 6px;
  background: var(--color-primary);
}

.article-lead__label {
  display: inline-flex;
  align-items: center;
  margin: 0 0 0.5rem;
  padding: 0.15rem 0.75rem;
  border-radius: var(--radius-pill);
  background: var(--tone-petal);
  color: var(--color-primary-dark);
  font-size: 0.78rem;
  font-weight: 800;
}

.article-lead__text {
  margin: 0;
  color: var(--color-text);
  font-size: 0.98rem;
  line-height: 1.9;
}
</style>
