<template>
  <div class="article-list-container">
    <section class="article-list-surface text-gray-600 body-font" :aria-labelledby="ariaLabelledBy">
      <div class="article-list-shell max-w-7xl px-2 md:px-5 pt-4 pb-8 mx-auto">
        <!-- フィルタセクション（統合版・レスポンシブ対応） -->
        <div v-if="enableFilters" data-testid="filter-section" class="filter-panel mb-6">
          <!-- 検索入力 -->
          <div class="mb-4">
            <label for="article-search" class="sr-only">記事を検索</label>
            <div class="filter-search">
              <SearchIcon class="filter-search__icon" aria-hidden="true" />
              <input
                id="article-search"
                v-model="searchKeyword"
                type="text"
                placeholder="タイトルの絞り込み"
                class="w-full px-3 py-2 md:px-4 md:py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          <!-- 読了状態フィルター -->
          <div class="mb-4" data-testid="read-filter-buttons">
            <div class="flex flex-wrap gap-1 md:gap-2" role="group" aria-label="読了状態でフィルター">
              <button @click="toggleReadFilter('all')"
                data-testid="read-filter-btn"
                :aria-pressed="readFilter === 'all'"
                class="filter-btn inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all"
                :class="readFilter === 'all' ? 'bg-rose-500 text-white' : 'chip-idle'">
                <LayoutGridIcon class="w-3.5 h-3.5" aria-hidden="true" />
                すべて
              </button>
              <button @click="toggleReadFilter('unread')"
                data-testid="read-filter-btn"
                :aria-pressed="readFilter === 'unread'"
                class="filter-btn inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all"
                :class="readFilter === 'unread' ? 'bg-orange-500 text-white' : 'chip-idle'">
                <BookOpenIcon class="w-3.5 h-3.5" aria-hidden="true" />
                未読
              </button>
              <button @click="toggleReadFilter('read')"
                data-testid="read-filter-btn"
                :aria-pressed="readFilter === 'read'"
                class="filter-btn inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all"
                :class="readFilter === 'read' ? 'bg-rose-500 text-white' : 'chip-idle'">
                <CheckCircle2Icon class="w-3.5 h-3.5" aria-hidden="true" />
                読了済み
              </button>
            </div>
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
                class="tag inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-md text-sm transition-all"
                :class="selectedTags.includes(tag) ? 'bg-rose-500 text-white' : 'chip-idle'"
              >
                <HashIcon class="w-3 h-3 opacity-60" aria-hidden="true" />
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

        <div v-else-if="computedDisplayedArticles.length > 0" class="masonry-grid">
          <div v-for="article in computedDisplayedArticles" :key="article.path" class="masonry-item">
            <NuxtLink :to="article.path" :data-path="article.path"
              :prefetch="true"
              @pointerdown="markArticleTransitionFromClick(article.path, $event)"
              @click="markArticleTransitionFromClick(article.path, $event)"
              class="postlistmode article-card-link h-full rounded-lg overflow-hidden block relative"
              :class="{ 'read-article': isReadSafe(article.path) }">
              <div class="relative">
                <div class="vt-hero aspect-video relative overflow-hidden" 
                     :style="getArticleTransitionStyle(article.path, 'image')">
                  <nuxt-picture
                    :img-attrs="{ class: ['absolute inset-0 w-full h-full object-cover transition-all duration-300', isReadSafe(article.path) ? 'read-image' : ''] }"
                    :src="article.eyecatch"
                    :alt="`${article.title}のアイキャッチ`"
                    width="400"
                    height="225"
                    sizes="sm:50vw md:33vw lg:400px"
                    format="avif,webp"
                    loading="lazy"
                    decoding="async" />
                </div>
                

                <!-- 読了チェックマーク（右上） -->
                <ReadBadge
                  :show="isReadSafe(article.path)"
                  :show-label="true"
                  label="読了"
                  size="sm"
                  class="absolute top-2 right-2 z-10"
                />

                <!-- 難易度バッジ（左上） -->
                <span
                  v-if="showDifficulty"
                  class="difficulty-overlay"
                  :class="getDifficultyClass(article.difficulty)"
                  :aria-label="getDifficultyAriaLabel(article.difficulty)"
                >
                  {{ getDifficultyLevel(article.difficulty) }}
                </span>

              </div>
              <div class="article-card-body">
                <span class="article-date">
                  <time :datetime="article.created_at">{{ formatToJapaneseDate(article.created_at) }}</time>
                </span>
                <h2 class="article-title line-clamp-3"
                    :class="isReadSafe(article.path) ? 'text-gray-600 read-title' : 'text-gray-900'"
                    :style="getArticleTransitionStyle(article.path, 'title')">
                  {{ article.title }}
                </h2>
                <div class="article-tags flex flex-wrap gap-1.5 mt-2">
                  <span v-for="tag in article.blog_tags" :key="tag"
                    class="article-tag inline-flex items-center">
                    {{ tag }}
                  </span>
                </div>

                <!-- メタ情報: 所要時間 -->
                <div v-if="article.estimatedReadTime" class="article-meta-info flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-100">
                  <!-- 所要時間 -->
                  <span v-if="article.estimatedReadTime" class="meta-badge read-time-badge">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    {{ article.estimatedReadTime }}分
                  </span>
                </div>

                <!-- ゴール表示 -->
                <p v-if="article.goals?.[0]" class="article-goal mt-2 text-xs text-gray-500 line-clamp-1">
                  <span class="goal-label">ゴール:</span> {{ article.goals[0] }}
                </p>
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

        <!-- ローディング状態 -->
        <div v-if="isLoading" class="text-center py-8">
          <div class="inline-flex items-center">
            <svg class="animate-spin h-5 w-5 mr-3 text-rose-500" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            読み込み中...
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
                class="tag inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-md text-sm transition-all"
                :class="selectedTags.includes(tag) ? 'bg-rose-500 text-white' : 'chip-idle'"
              >
                <HashIcon class="w-3 h-3 opacity-60" aria-hidden="true" />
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

<script setup>
import { ref, computed, onMounted, watch, nextTick, onUnmounted } from 'vue';
import { getDifficultyLevel } from '../utils/difficulty';
import { useArticleViewTransition } from '~/composables/useArticleViewTransition';
import { LayoutGridIcon, BookOpenIcon, CheckCircle2Icon, HashIcon, SearchIcon } from 'lucide-vue-next';

// 定数定義
const ARTICLES_PER_PAGE = 12 // 1ページあたりの表示記事数
const SEARCH_DEBOUNCE_MS = 300 // 検索のデバウンス時間（ミリ秒）
const INFINITE_SCROLL_MARGIN = '200px' // 無限スクロールのトリガーマージン

// デバウンスユーティリティ
const debounce = (fn, delay) => {
  let timeoutId = null;
  return (...args) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
};

const { formatToJapaneseDate } = useFormatDate()
const { isRead, initializeCategoryProgress, isHydrated, loadProgressFromStorage } = useProgress()
const { markArticleTransitionFromClick, getArticleTransitionStyle } = useArticleViewTransition()

// ハイドレーションセーフな読了チェック（SSR/クライアント初回レンダリングでは常にfalse）
const isReadSafe = (slug) => {
  // ハイドレーション完了前は常にfalseを返してミスマッチを防ぐ
  if (!isHydrated.value) return false
  return isRead(slug)
}

// 難易度に応じたクラス（ArticleListは独自のスタイルを使用）
const getDifficultyClass = (difficulty) => {
  switch (difficulty) {
    case 'beginner':
      return 'difficulty-beginner'
    case 'intermediate':
      return 'difficulty-intermediate'
    case 'advanced':
      return 'difficulty-advanced'
    default:
      return 'difficulty-beginner'
  }
}

// 難易度のアクセシビリティ用ラベル
const getDifficultyAriaLabel = (difficulty) => {
  switch (difficulty) {
    case 'beginner':
      return '難易度: 初級'
    case 'intermediate':
      return '難易度: 中級'
    case 'advanced':
      return '難易度: 上級'
    default:
      return '難易度: 初級'
  }
}

const props = defineProps({
  contentQuery: Array,
  presetArticles: Array,
  ariaLabelledBy: {
    type: String,
    default: undefined,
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
  showDifficulty: {
    type: Boolean,
    default: true,
  },
  tagFilterPosition: {
    type: String,
    default: 'bottom', // 'bottom' = アコーディオン（従来）, 'top' = 検索の下に常時表示
    validator: (value) => ['bottom', 'top'].includes(value),
  },
});


// 従来の変数
const filteredArticles = ref([]);
const displayedArticles = ref([]);
const currentPage = ref(1);
const infiniteScrollTrigger = ref(null);
const hasLoadedInitial = ref(true);

const selectedTags = ref([]);
const searchKeyword = ref('');
const isHeaderExpanded = ref(false);
const isTagsExpanded = ref(false);
const readFilter = ref('all'); // 'all', 'read', 'unread'

// データソースの統一
const sourceArticles = computed(() => {
  return props.presetArticles || props.contentQuery || []
})

// 表示記事を計算
const computedDisplayedArticles = computed(() => {
  return displayedArticles.value
})

const allTags = computed(() => {
  const tags = new Set();
  sourceArticles.value.forEach(article => {
    (article.blog_tags || []).forEach(tag => tags.add(tag));
  });
  return Array.from(tags);
});


// ローディング状態
const isLoading = computed(() => {
  return false
})

// さらに読み込み可能か
const hasMore = computed(() => {
  return false
})

// アクティブなフィルターがあるか
const hasActiveFilters = computed(() => {
  return searchKeyword.value !== '' || selectedTags.value.length > 0 || readFilter.value !== 'all'
})

// フィルター種別に応じた空の状態メッセージ
const computedEmptyMessage = computed(() => {
  if (searchKeyword.value) {
    return `「${searchKeyword.value}」に関する記事が見つかりませんでした`
  }
  if (selectedTags.value.length > 0) {
    return `選択したタグに該当する記事がありません`
  }
  if (readFilter.value === 'read') {
    return `読了済みの記事がありません`
  }
  if (readFilter.value === 'unread') {
    return `未読の記事がありません`
  }
  return props.emptyMessage
})


const applyFilters = () => {
  // フィルタリング処理
  filteredArticles.value = sourceArticles.value.filter(article => {
    // タグフィルター
    const matchesTags = selectedTags.value.length === 0 ||
      (article.blog_tags && selectedTags.value.every(tag => article.blog_tags.includes(tag)));
    
    // キーワードフィルター
    const matchesKeyword = !searchKeyword.value ||
      (article.title && article.title.toLowerCase().includes(searchKeyword.value.toLowerCase()));
    
    // 読了状態フィルター
    let matchesReadState = true;
    if (readFilter.value === 'read') {
      matchesReadState = isReadSafe(article.path);
    } else if (readFilter.value === 'unread') {
      matchesReadState = !isReadSafe(article.path);
    }
    
    return matchesTags && matchesKeyword && matchesReadState;
  });
  
  resetDisplayedArticles();
};

const resetDisplayedArticles = () => {
  displayedArticles.value = [];
  currentPage.value = 1;
  loadMoreArticles();
};

const loadMoreArticles = async () => {
  // ページネーション
  const startIndex = (currentPage.value - 1) * ARTICLES_PER_PAGE;
  const endIndex = startIndex + ARTICLES_PER_PAGE;
  const newArticles = filteredArticles.value.slice(startIndex, endIndex);
  displayedArticles.value.push(...newArticles);
  currentPage.value++;
};

const toggleTag = (tag) => {
  const index = selectedTags.value.indexOf(tag);
  if (index === -1) {
    selectedTags.value.push(tag);
  } else {
    selectedTags.value.splice(index, 1);
  }
};

const toggleHeader = () => {
  isHeaderExpanded.value = !isHeaderExpanded.value;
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
  readFilter.value = 'all';
};

const toggleReadFilter = (filter) => {
  readFilter.value = filter;
};


// デバウンス付きのフィルタリング関数（キーワード検索用）
const debouncedApplyFilters = debounce(() => {
  applyFilters();
}, SEARCH_DEBOUNCE_MS);

watch(() => props.presetArticles, applyFilters, { immediate: true });
watch(() => props.contentQuery, applyFilters, { immediate: true });

// キーワード検索はデバウンス付きで実行
watch(searchKeyword, () => {
  debouncedApplyFilters();
});

// タグと読了状態フィルターは即時実行
watch([selectedTags, readFilter], () => {
  applyFilters();
}, { deep: true });

watch(() => sourceArticles.value, () => {
  applyFilters()
}, { deep: true });

// View Transition Name の設定
const setupViewTransitions = () => {
  // ViewTransitionNameは既にテンプレートで設定済みのため、この関数は不要
}

onMounted(() => {
  setupViewTransitions()

  // ハイドレーション完了後にlocalStorageから読了状態を読み込む
  loadProgressFromStorage()

  applyFilters();

  // 初期化時にカテゴリ進捗を設定
  const allArticles = props.presetArticles || props.contentQuery || [];
  initializeCategoryProgress(allArticles);

  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && displayedArticles.value.length < filteredArticles.value.length) {
      loadMoreArticles();
    }
  }, { rootMargin: INFINITE_SCROLL_MARGIN });

  if (infiniteScrollTrigger.value) {
    observer.observe(infiniteScrollTrigger.value);
  }
});

// displayedArticlesが変更されたときにView Transitionを更新
watch(() => computedDisplayedArticles.value, setupViewTransitions);
</script>

<style scoped lang="scss">
.article-list-shell {
  position: relative;
}

.article-list-surface {
  background: #fffdfb;
}

.article-list-shell::before {
  content: '';
  position: absolute;
  inset: 0.5rem 0 auto;
  height: 1px;
  background: rgba(225, 29, 72, 0.12);
  pointer-events: none;
}

.filter-panel {
  padding: clamp(1rem, 2vw, 1.25rem);
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid var(--tone-line);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-paper);
  backdrop-filter: blur(12px);
}

/* 検索欄: 虫めがね付きの丸い入力 */
.filter-search {
  position: relative;
}

.filter-search__icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  z-index: 1;
  width: 1.1rem;
  height: 1.1rem;
  color: var(--color-text-muted);
  transform: translateY(-50%);
  pointer-events: none;
  transition: color 0.2s ease;
}

.filter-search:focus-within .filter-search__icon {
  color: var(--color-primary);
}

.filter-panel input {
  padding-left: 2.75rem;
  background: var(--color-surface);
  border-color: var(--tone-pink-line);
  border-radius: var(--radius-pill);
  color: var(--color-text);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.filter-panel input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 4px rgba(225, 29, 72, 0.12);
}

/* 絞り込みのチップ: 丸い形にそろえ、選んでいないものは白地に細い枠 */
.filter-btn,
.tag {
  border-radius: var(--radius-pill);
  font-weight: 700;
}

.chip-idle {
  background: var(--color-surface);
  border: 1px solid var(--tone-pink-line);
  color: var(--color-text-light);
}

.chip-idle:hover {
  background: var(--tone-petal);
  border-color: var(--tone-pink-line-strong);
  color: var(--color-primary-dark);
}

.masonry-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: clamp(1.2rem, 2vw, 1.5rem);
}

@media (min-width: 768px) {
  .masonry-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .masonry-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.masonry-item {
  break-inside: avoid;
  page-break-inside: avoid;
  -webkit-column-break-inside: avoid;
}

.postlistmode {
  display: flex;
  flex-direction: column;
  height: 100%;
  isolation: isolate;
  background: #fffafb;
  border: 1px solid rgba(255, 169, 190, 0.34);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-soft);
  color: inherit;
  text-decoration: none;
  transition: border-color 0.24s ease, background-color 0.24s ease,
    transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.4s cubic-bezier(0.22, 1, 0.36, 1);

  h2 {
    color: var(--color-text);
    padding: 0;
    background-image: none;
    border: none;
    margin: 0;
  }

  &:hover {
    background: #fff7fa;
    border-color: rgba(244, 124, 158, 0.5);
    box-shadow: var(--shadow-lift);
    transform: translateY(-4px);
  }

  &:hover .vt-hero img {
    filter: saturate(0.95) sepia(0.06) hue-rotate(-6deg) brightness(1.04) contrast(1);
    transform: scale(1.03);
  }
}

.vt-hero {
  flex: 0 0 auto;
  margin: 0;
  border-radius: 8px 8px 0 0;

  :deep(img) {
    filter: saturate(0.9) sepia(0.08) hue-rotate(-6deg) brightness(1.03) contrast(0.98);
    transition: filter 0.24s ease, transform var(--motion-soft) var(--motion-ease);
  }
}

.article-card-body {
  position: relative;
  flex: 1;
  background: #fffdfd;
  padding: 1.15rem 1.25rem 1.35rem;
}

.article-date {
  display: inline-flex;
  width: fit-content;
  margin-bottom: 0.7rem;
  padding: 0.16rem 0.5rem;
  background: #fff8fa;
  border: 1px solid rgba(255, 169, 190, 0.28);
  border-radius: 999px;
  color: #aa6879;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.article-title {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: calc(1.62rem * 2);
  color: #403139;
  font-size: 1.06rem;
  font-weight: 700;
  line-height: 1.62;
  text-wrap: pretty;

  @media (max-width: 640px) {
    font-size: 1rem;
    line-height: 1.5;
  }
}

.tag {
  transition: background-color 0.3s, color 0.3s;

  &:hover {
    opacity: 0.8;
  }
}

.article-tag {
  padding: 0.18rem 0.5rem;
  border-radius: 999px;
  background-color: #fff8fa;
  color: #9a7380;
  border: 1px solid rgba(255, 169, 190, 0.12);
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: 0;
}

/* メタ情報バッジのスタイル */
.meta-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
  background: #f8fafc;
  color: var(--color-text-light);
  border: 1px solid rgba(148, 113, 113, 0.12);
}

.read-time-badge {
  background: rgba(37, 99, 235, 0.08);
  color: #1d4ed8;
}

.difficulty-beginner {
  background: var(--color-difficulty-beginner-bg);
  color: var(--color-difficulty-beginner-text);
}

.difficulty-intermediate {
  background: var(--color-difficulty-intermediate-bg);
  color: var(--color-difficulty-intermediate-text);
}

.difficulty-advanced {
  background: var(--color-difficulty-advanced-bg);
  color: var(--color-difficulty-advanced-text);
}

/* 難易度オーバーレイ（画像左上） */
.difficulty-overlay {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  z-index: 10;
  padding: 0.14rem 0.52rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 700;
  background: #fff8e7;
  color: #b85f72;
  border: 1px solid rgba(255, 169, 190, 0.3);
  backdrop-filter: blur(4px);
  box-shadow: none;

  &.difficulty-beginner {
    background: #fff8e7;
    color: #b85f72;
  }

  &.difficulty-intermediate {
    background: #fff8e7;
    color: #b85f72;
  }

  &.difficulty-advanced {
    background: #fff8e7;
    color: #b85f72;
  }
}

.article-goal {
  background: rgba(255, 247, 237, 0.9);
  padding: 0.375rem 0.625rem;
  border-radius: 0.5rem;
  border: 1px solid rgba(245, 158, 11, 0.14);
}

.goal-label {
  color: #be123c;
  font-weight: 600;
}

/* 読了記事のスタイル */
.read-article {
  position: relative;
  opacity: 0.85;
  filter: brightness(0.95);
  transition: opacity 0.3s ease, filter 0.3s ease;
  
  &:hover {
    opacity: 1;
    filter: brightness(1);
  }
}



/* アニメーション */
@keyframes fade-in {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.animate-fade-in {
  animation: fade-in 0.3s ease-out;
}

/* フィルターボタンのスタイル（フォーカス表示はapp.vueのグローバルfocus-visibleに委譲） */
.filter-btn {
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-1px);
  }
}

/* タグボタン・記事カードのフォーカス表示はapp.vueのグローバルfocus-visibleに委譲 */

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
  background: white;
  border-radius: 0.5rem;
  overflow: hidden;
  border: 1px solid #e5e7eb;
}

.skeleton-image {
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #e5e7eb;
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
  background: #e5e7eb;
  border-radius: 4px;
  margin-bottom: 0.5rem;
}

.skeleton-title {
  width: 100%;
  height: 20px;
  background: #e5e7eb;
  border-radius: 4px;
  margin-bottom: 0.5rem;
}

.skeleton-title-short {
  width: 70%;
  height: 20px;
  background: #e5e7eb;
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
  background: #e5e7eb;
  border-radius: 6px;
}</style>
