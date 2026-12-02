<template>
  <div class="category-index-page mesa-soft-page container-wrapper relative min-h-screen font-mplus pt-[60px]" style="overflow-x: clip;">
    <!-- ===== 連載の表紙 ===== -->
    <SeriesCover :segment="categoryLowerCase" :count="articles?.length ?? 0">
      <Breadcrumb />
    </SeriesCover>

    <!-- ===== メインコンテンツ ===== -->
    <section class="relative z-10">
      <div class="category-list-band py-8 md:py-10">
      <!-- ツールバー: 読みはじめるボタン（左）と並び替え（右） -->
      <div class="category-toolbar max-w-7xl mx-auto px-4 md:px-6" v-if="articles && articles.length > 0">
        <SmartReadingButton
          :articles="articles"
          :category="displayCategory"
          :show-mode-selector="true"
          :current-mode="currentReadingMode"
          @mode-change="handleModeChange"
        />

        <div class="sort-control" role="group" aria-label="記事の並び替え">
          <button
            v-for="opt in sortOptions"
            :key="opt.value"
            type="button"
            @click="sortMode = opt.value"
            class="sort-control__btn"
            :class="{ 'is-active': sortMode === opt.value }"
            :aria-pressed="sortMode === opt.value"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <ArticleList :presetArticles="sortedArticles" />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from '#app'
import { useAsyncData, queryCollection, createError } from '#imports'
import { labelMap, descriptionMap } from '~/utils/courseTitle'
import SmartReadingButton from '~/components/SmartReadingButton.vue'

const route = useRoute()
const normalizeRouteParam = (value: string | string[] | undefined): string => {
  return Array.isArray(value) ? (value[0] ?? '') : (value ?? '')
}
const type = normalizeRouteParam(route.params.type)
const category = normalizeRouteParam(route.params.category)

// 有効なtype/categoryの組み合わせを定義
// 記事ゼロのカテゴリは公開しない（空の一覧ページはSEO/UXともにマイナス）。
// 新カテゴリはcontent/article/配下に記事を置いてからここへ追加する
const validCategories: Record<string, string[]> = {
  article: [
    'it-term',
    'name-origin',
    'security-incident'
  ]
}

// 無効なtype/categoryの組み合わせは404エラー
// 小文字に変換してチェック
const categoryLowerCase = category.toLowerCase()
if (!validCategories[type] || !validCategories[type].includes(categoryLowerCase)) {
  throw createError({
    statusCode: 404,
    statusMessage: 'カテゴリが見つかりません'
  })
}

// categoryのマッピングを作成（小文字 -> 表示用の名前）
// NOTE: Nuxt Contentは小文字パスを使用するため、クエリにはcategoryをそのまま使用
// このマッピングはlabelMapのキーとして使用するため
const categoryMapping: Record<string, string> = {
  'javascript_kiso': 'JavaScript_kiso',
  'javascriptlap1': 'JavaScriptLap1',
  'javascriptlap2': 'JavaScriptLap2',
  'javascriptlap3': 'JavaScriptLap3',
  'javascriptlap4': 'JavaScriptLap4',
  'javascriptlap5': 'JavaScriptLap5',
  'vue3': 'Vue3',
  'typescript': 'TypeScript'
}

// 表示用の名前を取得（labelMapのキーとして使用）
const displayCategory = categoryMapping[category] || category

// util からタイトル取得、fallback も用意
const title = (labelMap as Record<string, string>)[displayCategory] || category
// OGP はサイト共通の画像を使う（連載ごとの写真ヒーローは 2026-11 の改装でやめた）
const ogImageUrl = 'https://mesa.ink/ogp.webp'

// 検索結果やシェアに出る説明文は、連載ごとの説明を使う
const seriesDescription = (descriptionMap as Record<string, string>)[displayCategory] || `${title}の記事一覧です。`

// SEO対応のメタタグ設定
useHead({
  title: `${title} | めされよ！`,
  meta: [
    { name: 'description', content: seriesDescription },
    { property: 'og:title', content: `${title} | めされよ！` },
    { property: 'og:description', content: seriesDescription },
    { property: 'og:image', content: ogImageUrl },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: `${title} | めされよ！` },
    { name: 'twitter:description', content: seriesDescription },
    { name: 'twitter:image', content: ogImageUrl }
  ]
})


// 最適化: キャッシュとサーバー側レンダリングを活用
// NOTE: Nuxt Contentは内部的に小文字のパスを使用するため、categoryをそのまま使用
const { data: articles } = await useAsyncData(
  `${type}-${category}`,
  () =>
    queryCollection('article')
      .select('title', 'path', 'article_number', 'eyecatch', 'created_at', 'blog_tags')
      .where('path', 'LIKE', `/${type}/${category}/%`)
      .where('isArchived', '=', false)
      .order('article_number', 'ASC')
      .all(),
  {
    // サーバー側でのみ実行
    server: true,
    lazy: false
  }
)

// 最初の記事を取得
const firstArticle = computed(() => {
  return articles.value?.[0] || null
})

// 読書モードの管理
const currentReadingMode = ref<'sequential' | 'random' | 'review'>('sequential')

// 読書モードの変更ハンドラー
const handleModeChange = (mode: string) => {
  currentReadingMode.value = mode as 'sequential' | 'random' | 'review'
}

// ソート切替（default / a-z）
type SortMode = 'default' | 'a-z'
const sortMode = ref<SortMode>('default')
const sortOptions: Array<{ value: SortMode; label: string }> = [
  { value: 'default', label: '記事番号順' },
  { value: 'a-z', label: '五十音順' }
]

// 日本語タイトルを五十音順比較するための collator
const jaCollator = new Intl.Collator('ja', { sensitivity: 'base', numeric: true })

const sortedArticles = computed(() => {
  const list = articles.value ?? []
  if (sortMode.value === 'a-z') {
    return [...list].sort((a, b) => jaCollator.compare(a.title ?? '', b.title ?? ''))
  }
  return list
})


</script>

<style scoped>
.category-index-page {
  background-color: var(--tone-paper);
}

.category-list-band {
  background: #fffdfb;
}

.category-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1rem;
  margin-bottom: 1.25rem;
}

/* 並び替え: 2択のスイッチ */
.sort-control {
  display: inline-flex;
  gap: 2px;
  padding: 4px;
  background: var(--color-surface);
  border: 1px solid var(--tone-pink-line);
  border-radius: var(--radius-pill);
  box-shadow: var(--shadow-paper);
}

.sort-control__btn {
  min-height: 2.25rem;
  padding: 0.3rem 1rem;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--color-text-light);
  font-family: "M PLUS Rounded 1c", sans-serif;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.25s ease, color 0.25s ease, box-shadow 0.25s ease, transform 0.2s ease;
}

.sort-control__btn:hover {
  background: var(--tone-petal);
  color: var(--color-primary-dark);
}

.sort-control__btn:active {
  transform: scale(0.96);
}

.sort-control__btn.is-active {
  background: var(--gradient-brand);
  color: #fff;
  box-shadow: 0 6px 14px -6px rgba(190, 18, 60, 0.6);
}

</style>
