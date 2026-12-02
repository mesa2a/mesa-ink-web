<template>
  <div class="article-list-container">
    <section class="text-gray-600 body-font" aria-label="記事一覧">
      <div class="max-w-7xl px-2 md:px-5 pt-4 pb-8 mx-auto">
        <!-- 免責事項（目立つアラート） -->
        <div v-if="showDraftNotice" class="draft-notice mb-6" role="alert">
          <div class="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <svg class="w-5 h-5 text-amber-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
            </svg>
            <div>
              <p class="text-amber-800 font-medium text-sm">記事のデータは下書きのものを掲載しています</p>
              <p class="text-amber-700 text-xs mt-0.5">記事の内容は変更される場合があります</p>
            </div>
          </div>
        </div>

        <!-- フィルタセクション（統合版・レスポンシブ対応） -->
        <div v-if="enableFilters" data-testid="filter-section" class="mb-6">
          <!-- 検索入力 -->
          <div class="mb-4">
            <label for="article-search" class="sr-only">記事を検索</label>
            <input
              id="article-search"
              v-model="searchKeyword"
              type="text"
              placeholder="タイトルの絞り込み"
              class="w-full px-3 py-2 md:px-4 md:py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <!-- タグフィルター（上部表示モード） -->
          <div v-if="tagFilterPosition === 'top' && allTags.length > 0" class="mb-4" data-testid="tag-filter-top">
            <div class="flex flex-wrap gap-2" role="group" aria-label="タグでフィルター">
              <button
                v-for="tag in allTags"
                :key="tag"
                @click="toggleTag(tag)"
                data-testid="filter-tag"
                :aria-pressed="selectedTags.includes(tag)"
                class="tag px-3 py-1 rounded-lg text-sm transition-all"
                :class="selectedTags.includes(tag) ? 'bg-rose-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'"
              >
                {{ tag }}
              </button>
            </div>
            <div v-if="selectedTags.length > 0" class="mt-3">
              <button
                @click="clearAllTags"
                class="text-sm text-rose-500 hover:text-rose-700 transition-colors"
              >
                選択をクリア
              </button>
            </div>
          </div>
        </div>

        <!-- ローディングスケルトン -->
        <div v-if="isInitialLoading" data-testid="article-list-skeleton" class="article-list-skeleton">
          <div class="masonry-grid">
            <div v-for="i in 6" :key="i" data-testid="skeleton-item" class="skeleton-card">
              <div class="skeleton-image"></div>
              <div class="skeleton-content">
                <div class="skeleton-date"></div>
                <div class="skeleton-title"></div>
                <div class="skeleton-title-short"></div>
                <div class="skeleton-tags">
                  <div class="skeleton-tag"></div>
                  <div class="skeleton-tag"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="displayedArticles.length > 0" class="masonry-grid">
          <div v-for="(article, index) in displayedArticles" :key="article.path" class="masonry-item">
            <NuxtLink :to="article.path" :data-path="article.path"
              :prefetch="true"
              :prefetch-on="index === 0 ? 'visibility' : 'interaction'"
              class="postlistmode h-full border-1 border-gray-200 border-opacity-60 rounded-lg overflow-hidden block relative"
              :class="{ 'is-archived': article.isArchived }"
              @click.capture="prepareArticleTransition($event)">
              <div class="relative">
                <span v-if="article.isArchived" class="article-archive-badge">非公開</span>
                <div
                  class="vt-hero aspect-video relative overflow-hidden"
                >
                  <img v-if="article.eyecatch" class="absolute inset-0 w-full h-full object-cover transition-all duration-300"
                            :src="article.eyecatch"
                            :alt="`${article.title}のアイキャッチ`"
                            data-article-transition-target
                            width="400"
                            height="225"
                            loading="lazy"
                            decoding="async" />
                  <!-- アイキャッチ未設定の記事はサイトロゴのプレースホルダーを表示 -->
                  <div v-else class="eyecatch-fallback absolute inset-0" aria-hidden="true">
                    <img src="/logo_touka.webp"
                              alt=""
                              class="eyecatch-fallback-logo"
                              loading="lazy"
                              decoding="async" />
                  </div>
                </div>
              </div>
              <div class="p-6">
                <span class="tracking-widest text-sm title-font font-bold mb-1 text-gray-500">
                  <time :datetime="toDateTimeAttribute(article.created_at)">{{ formatToJapaneseDate(article.created_at) }}</time>
                  <span v-if="article.isArchived" class="article-archive-label">非公開</span>
                </span>
                <h2 class="title-font text-lg font-medium article-title line-clamp-3 text-gray-900">
                  {{ article.title }}
                </h2>
                <div class="flex flex-wrap gap-1 mt-2">
                  <span v-for="tag in article.blog_tags" :key="tag"
                    class="article-tag inline-flex text-white border-0 py-1 px-4 text-sm rounded-md">
                    {{ tag }}
                  </span>
                </div>
              </div>
            </NuxtLink>
          </div>
        </div>
        <!-- 空の状態（改善されたメッセージ）- スクリーンリーダー向けaria-live -->
        <div v-else class="text-center py-10" role="status" aria-live="polite" aria-atomic="true">
          <div class="empty-state">
            <svg class="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <p class="text-gray-500 text-lg mb-2">{{ computedEmptyMessage }}</p>
            <p v-if="hasActiveFilters" class="text-gray-400 text-sm">
              <button @click="clearAllFilters" class="text-rose-500 hover:text-rose-700 underline">
                フィルターをクリア
              </button>
              して、すべての記事を表示
            </p>
          </div>
        </div>

        <!-- Intersection Observer用のトリガー -->
        <div ref="infiniteScrollTrigger" class="w-full h-10"></div>

        <!-- タグアコーディオン（記事リストの後、bottomモードのみ） -->
        <div v-if="enableFilters && tagFilterPosition === 'bottom' && allTags.length > 0" class="mt-8 border-t border-gray-200 pt-6">
          <button
            @click="toggleTagsAccordion"
            data-testid="tag-accordion-toggle"
            :aria-expanded="isTagsExpanded"
            aria-controls="tag-accordion-content"
            class="flex items-center justify-between w-full px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <span class="font-medium text-gray-700">
              タグで絞り込む
              <span v-if="selectedTags.length > 0" class="ml-2 text-rose-500">
                ({{ selectedTags.length }}選択中)
              </span>
            </span>
            <svg
              class="w-5 h-5 text-gray-500 transition-transform duration-200"
              :class="{ 'rotate-180': isTagsExpanded }"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <div
            v-show="isTagsExpanded"
            id="tag-accordion-content"
            data-testid="tag-accordion-content"
            class="mt-4 p-4 bg-gray-50 rounded-lg"
          >
            <div class="flex flex-wrap gap-2" role="group" aria-label="タグでフィルター">
              <button
                v-for="tag in allTags"
                :key="tag"
                @click="toggleTag(tag)"
                data-testid="filter-tag"
                :aria-pressed="selectedTags.includes(tag)"
                class="tag px-3 py-1 rounded-lg text-sm transition-all"
                :class="selectedTags.includes(tag) ? 'bg-rose-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'"
              >
                {{ tag }}
              </button>
            </div>
            <div v-if="selectedTags.length > 0" class="mt-4 pt-3 border-t border-gray-200">
              <button
                @click="clearAllTags"
                class="text-sm text-rose-500 hover:text-rose-700 transition-colors"
              >
                選択をクリア
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onBeforeUnmount, type PropType } from 'vue'
import { formatToJapaneseDate } from '~/utils/dateFormat'
import { debounce } from '~/utils/debounce'
import { extractAllTags, filterArticles, emptyResultMessage, type FilterableArticle } from '~/utils/articleFilter'
import { useInfiniteScroll } from '~/composables/useInfiniteScroll'

// 記事の型定義
type Article = FilterableArticle

// 定数定義
const ARTICLES_PER_PAGE = 12
const SEARCH_DEBOUNCE_MS = 300
const INFINITE_SCROLL_MARGIN = '200px'

const toDateTimeAttribute = (value?: string | Date) => (
  value instanceof Date ? value.toISOString() : value
)

const props = defineProps({
  contentQuery: {
    type: Array as PropType<Article[]>,
    default: () => [],
  },
  enableFilters: {
    type: Boolean,
    default: true,
  },
  emptyMessage: {
    type: String,
    default: '該当する記事がありません。',
  },
  isInitialLoading: {
    type: Boolean,
    default: false,
  },
  showDraftNotice: {
    type: Boolean,
    default: true,
  },
  tagFilterPosition: {
    type: String as PropType<'bottom' | 'top'>,
    default: 'bottom',
    validator: (value: string) => ['bottom', 'top'].includes(value),
  },
});

const filteredArticles = ref<Article[]>([]);
const displayedArticles = ref<Article[]>([]);
const currentPage = ref(1);
const infiniteScrollTrigger = ref<HTMLElement | null>(null);
let activeTransitionImage: HTMLElement | null = null

const prepareArticleTransition = (event: MouseEvent) => {
  const link = event.currentTarget
  if (!(link instanceof HTMLElement)) return

  const nextImage = link.querySelector<HTMLElement>('[data-article-transition-target]')
  if (!nextImage) return

  activeTransitionImage?.style.removeProperty('view-transition-name')
  nextImage.style.setProperty('view-transition-name', 'article-hero')
  activeTransitionImage = nextImage
}

const selectedTags = ref<string[]>([]);
const searchKeyword = ref('');
const isTagsExpanded = ref(false);

// データソース
const sourceArticles = computed(() => {
  return props.contentQuery || []
})

const allTags = computed(() => extractAllTags(sourceArticles.value));

// アクティブなフィルターがあるか
const hasActiveFilters = computed(() => {
  return searchKeyword.value !== '' || selectedTags.value.length > 0
})

// フィルター種別に応じた空の状態メッセージ
const computedEmptyMessage = computed(() =>
  emptyResultMessage(
    { keyword: searchKeyword.value, tags: selectedTags.value },
    props.emptyMessage
  )
)

const applyFilters = () => {
  filteredArticles.value = filterArticles(sourceArticles.value, {
    keyword: searchKeyword.value,
    tags: selectedTags.value,
  });
  resetDisplayedArticles();
};

const resetDisplayedArticles = () => {
  displayedArticles.value = [];
  currentPage.value = 1;
  loadMoreArticles();
};

const loadMoreArticles = () => {
  // まだ表示していない記事が残っている場合のみ次ページを追加
  if (displayedArticles.value.length >= filteredArticles.value.length) return;
  const startIndex = (currentPage.value - 1) * ARTICLES_PER_PAGE;
  const endIndex = startIndex + ARTICLES_PER_PAGE;
  const newArticles = filteredArticles.value.slice(startIndex, endIndex);
  displayedArticles.value.push(...newArticles);
  currentPage.value++;
};

const toggleTag = (tag: string) => {
  const index = selectedTags.value.indexOf(tag);
  if (index === -1) {
    selectedTags.value.push(tag);
  } else {
    selectedTags.value.splice(index, 1);
  }
};

const toggleTagsAccordion = () => {
  isTagsExpanded.value = !isTagsExpanded.value;
};

const clearAllTags = () => {
  selectedTags.value = [];
};

const clearAllFilters = () => {
  searchKeyword.value = '';
  selectedTags.value = [];
};

const debouncedApplyFilters = debounce(() => {
  applyFilters();
}, SEARCH_DEBOUNCE_MS);

onBeforeUnmount(() => debouncedApplyFilters.cancel())

watch(sourceArticles, applyFilters, { immediate: true });

watch(searchKeyword, () => {
  debouncedApplyFilters();
});

watch(selectedTags, () => {
  applyFilters();
}, { deep: true });

useInfiniteScroll(infiniteScrollTrigger, loadMoreArticles, {
  rootMargin: INFINITE_SCROLL_MARGIN,
});
</script>

<style scoped lang="scss">
.masonry-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  grid-gap: 1rem;
}

.masonry-item {
  break-inside: avoid;
  page-break-inside: avoid;
  -webkit-column-break-inside: avoid;
}

.postlistmode {
  background: #ffffff;
  border-color: rgba(224, 109, 138, 0.18) !important;
  border-radius: 4px !important;
  box-shadow: 0 8px 24px rgba(121, 72, 88, 0.08);
  height: 100%;

  h2 {
    font-size: 1.2rem;
    line-height: 1.5rem;
    padding: 0;
    background-image: none;
    border: none;
    margin: 0;
    color: #5a4750;
  }

  &.is-archived {
    background: #fff8f1;
    border-color: rgba(144, 112, 123, 0.28) !important;
    box-shadow: 0 6px 18px rgba(98, 83, 90, 0.07);

    .vt-hero img {
      filter: saturate(0.6) brightness(0.94);
    }

    h2 {
      color: #79666f;
    }
  }
}

/* リモートのアイキャッチ読み込み中に真っ白にならないよう、画像コンテナにも淡い背景を敷く（読込後は img が覆う） */
.vt-hero {
  background: linear-gradient(135deg, #fff6ef 0%, #ffe5ec 55%, #ffd9e4 100%);
}

/* アイキャッチ未設定時のプレースホルダー（淡いピンクのグラデ＋サイトロゴ） */
.eyecatch-fallback {
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #fff6ef 0%, #ffe5ec 55%, #ffd9e4 100%);
}

.eyecatch-fallback-logo {
  width: 44%;
  max-width: 170px;
  height: auto;
  opacity: 0.9;
}

.article-archive-badge {
  position: absolute;
  top: 0.55rem;
  left: 0.55rem;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  min-height: 1.55rem;
  padding: 0.2rem 0.65rem;
  color: #8b4258;
  background: rgba(255, 248, 241, 0.94);
  border: 1px solid rgba(139, 66, 88, 0.28);
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 800;
  letter-spacing: 0;
}

.article-archive-label {
  display: inline-flex;
  align-items: center;
  margin-left: 0.45rem;
  padding: 0.08rem 0.45rem;
  color: #8b4258;
  background: #fff0e4;
  border: 1px solid rgba(139, 66, 88, 0.18);
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 800;
}

.text-gray-600 {
  color: #7a6670 !important;
}

.text-gray-500 {
  color: #7a6670 !important;
}

.text-gray-400,
.text-gray-300 {
  color: #7a6670 !important;
}

.text-rose-500 {
  color: var(--color-primary) !important;
}

.border-gray-300,
.border-gray-200 {
  border-color: rgba(224, 109, 138, 0.18) !important;
}

.bg-gray-100,
.bg-gray-50 {
  background-color: #fff7ef !important;
}

.hover\:bg-gray-200:hover {
  background-color: #ffe5ec !important;
}

.empty-state {
  color: #7a6670;

  svg {
    color: #e7b5c1 !important;
  }
}

.article-title {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: calc(1.5rem * 2);

  @media (max-width: 640px) {
    font-size: 1rem;
    line-height: 1.5;
  }
}

.tag {
  display: inline-flex;
  align-items: center;
  transition: background-color 0.3s, color 0.3s;

  @media (max-width: 768px) {
    min-height: 2.75rem;
  }

  &:hover {
    opacity: 1;
  }

  &.bg-gray-200 {
    background-color: #fff2f5 !important;
    color: #6f5963 !important;
    border: 1px solid rgba(224, 109, 138, 0.14);
  }

  &.bg-gray-200:hover {
    background-color: #ffe5ec !important;
    color: var(--color-primary) !important;
  }

  &.bg-rose-500 {
    background-color: var(--color-primary) !important;
    color: #fff !important;
  }

  &.bg-rose-500:hover {
    background-color: #a83d5d !important;
  }
}

.article-tag {
  background-color: var(--color-secondary);
}

/* フォーカススタイル（タグボタン・記事カード共通） */
.tag,
.postlistmode {
  &:focus {
    outline: 2px solid var(--color-secondary, #d65654);
    outline-offset: 2px;
  }

  &:focus:not(:focus-visible) {
    outline: none;
  }

  &:focus-visible {
    outline: 2px solid var(--color-secondary, #d65654);
    outline-offset: 2px;
    box-shadow: 0 0 0 4px rgba(214, 86, 84, 0.2);
  }
}

@media (max-width: 640px) {
  .masonry-grid {
    grid-template-columns: 1fr;
  }
}

/* スケルトンローディングスタイル */
.article-list-skeleton {
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

.skeleton-card {
  background: #fffdf8;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid rgba(224, 109, 138, 0.12);
  box-shadow: 0 0.45rem 1rem rgba(116, 95, 104, 0.06);
}

.skeleton-image {
  width: 100%;
  aspect-ratio: 16 / 9;
  background: linear-gradient(90deg, #fff6ef 25%, #ffe5ec 50%, #fff6ef 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

.skeleton-content {
  padding: 1.5rem;
}

.skeleton-date {
  width: 100px;
  height: 14px;
  background: #ffe5ec;
  border-radius: 4px;
  margin-bottom: 0.5rem;
}

.skeleton-title {
  width: 100%;
  height: 20px;
  background: #ffe5ec;
  border-radius: 4px;
  margin-bottom: 0.5rem;
}

.skeleton-title-short {
  width: 70%;
  height: 20px;
  background: #ffe5ec;
  border-radius: 4px;
  margin-bottom: 1rem;
}

.skeleton-tags {
  display: flex;
  gap: 0.5rem;
}

.skeleton-tag {
  width: 60px;
  height: 28px;
  background: #ffe5ec;
  border-radius: 6px;
}</style>
