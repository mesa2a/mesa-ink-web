<template>
  <div
    v-if="visible"
    :class="[
      'search-suggestions',
      { mobile: isMobile }
    ]"
    data-testid="suggestions-dropdown"
    :id="listboxId"
    :role="totalSuggestionCount > 0 ? 'listbox' : 'status'"
    aria-label="検索候補"
    :aria-activedescendant="totalSuggestionCount > 0 ? activeDescendantId : undefined"
    :aria-live="totalSuggestionCount === 0 ? 'polite' : undefined"
    @keydown="handleKeydown"
  >
    <!-- 検索候補セクション -->
    <div v-if="modelValue && (suggestions.keywords.length > 0 || suggestions.tags.length > 0)" class="suggestions-section" role="presentation">
      <h3 class="section-title" aria-hidden="true">検索候補</h3>
      
      <!-- キーワード候補 -->
      <div
        v-if="suggestions.keywords.length > 0"
        class="suggestion-group"
        role="group"
        :aria-labelledby="`${listboxId}-keyword-label`"
      >
        <h4 :id="`${listboxId}-keyword-label`" class="group-title">キーワード</h4>
        <ul class="suggestion-list" role="presentation">
          <li
            v-for="(keyword, index) in suggestions.keywords"
            :key="`keyword-${index}`"
            :class="[
              'suggestion-item',
              { 'selected': selectedIndex === index }
            ]"
             data-testid="keyword-suggestion"
             :id="getOptionId(index)"
             role="option"
             :aria-selected="selectedIndex === index"
             @mousedown.prevent="selectKeyword(keyword)"
             @mouseenter="selectedIndex = index"
          >
            <svg class="suggestion-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <span class="suggestion-text">{{ keyword }}</span>
          </li>
        </ul>
      </div>
      
      <!-- タグ候補 -->
      <div
        v-if="suggestions.tags.length > 0"
        class="suggestion-group"
        role="group"
        :aria-labelledby="`${listboxId}-tag-label`"
      >
        <h4 :id="`${listboxId}-tag-label`" class="group-title">タグ</h4>
        <ul class="suggestion-list" role="presentation">
          <li
            v-for="(tag, index) in suggestions.tags"
            :key="`tag-${index}`"
            :class="[
              'suggestion-item',
              { 'selected': selectedIndex === suggestions.keywords.length + index }
            ]"
             data-testid="tag-suggestion"
             :id="getOptionId(suggestions.keywords.length + index)"
             role="option"
             :aria-selected="selectedIndex === suggestions.keywords.length + index"
             @mousedown.prevent="selectTag(tag)"
             @mouseenter="selectedIndex = suggestions.keywords.length + index"
          >
            <svg class="suggestion-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            <span class="suggestion-text">{{ tag }}</span>
          </li>
        </ul>
      </div>
    </div>
    
    <!-- 人気タグセクション -->
    <div
      v-if="!modelValue && popularTags && popularTags.length > 0"
      class="suggestions-section"
      role="group"
      :aria-labelledby="`${listboxId}-popular-label`"
    >
      <h3 :id="`${listboxId}-popular-label`" class="section-title">人気タグ</h3>
      <div class="popular-tags" role="presentation">
        <button
          v-for="(tag, index) in popularTags"
          :key="`popular-${index}`"
          :class="[
            'popular-tag',
            { 'selected': selectedIndex === index }
          ]"
          data-testid="popular-tag"
          :id="getOptionId(index)"
          type="button"
          tabindex="-1"
          role="option"
          :aria-selected="selectedIndex === index"
          @mousedown.prevent="selectTag(tag)"
          @mouseenter="selectedIndex = index"
        >
          <svg class="tag-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
          {{ tag }}
        </button>
      </div>
    </div>
    
    <!-- 検索履歴セクション -->
    <div
      v-if="showHistory && searchHistory.length > 0"
      class="suggestions-section"
      role="group"
      :aria-labelledby="`${listboxId}-history-label`"
    >
      <h3 :id="`${listboxId}-history-label`" class="section-title">検索履歴</h3>
      <ul class="history-list" role="presentation">
        <li
          v-for="(historyItem, index) in displayedHistory"
          :key="`history-${index}`"
          :class="[
            'history-item',
            { 'selected': selectedIndex === getHistoryStartIndex() + index }
          ]"
           data-testid="history-item"
           :id="getOptionId(getHistoryStartIndex() + index)"
           role="option"
           :aria-selected="selectedIndex === getHistoryStartIndex() + index"
           @mousedown.prevent="selectHistory(historyItem)"
           @mouseenter="selectedIndex = getHistoryStartIndex() + index"
        >
          <div class="history-content">
            <div class="history-keyword">
              <svg class="history-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{{ historyItem.keyword || '全記事' }}</span>
            </div>
            <div v-if="historyItem.tags.length > 0" class="history-tags">
              <svg class="tag-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              <span>{{ historyItem.tags.join(', ') }}</span>
            </div>
            <div class="history-meta">
              <span class="result-count">{{ historyItem.resultCount }}件</span>
              <span class="timestamp">{{ formatDate(historyItem.timestamp) }}</span>
            </div>
          </div>
        </li>
      </ul>
    </div>
    
    <!-- 空の状態 -->
    <div v-if="isEmpty" class="empty-state">
      <div v-if="modelValue" data-testid="no-suggestions" class="empty-message">
        <svg class="empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p>「{{ modelValue }}」の候補が見つかりませんでした</p>
      </div>
      <div v-if="showHistory && searchHistory.length === 0" data-testid="no-history" class="empty-message">
        <svg class="empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p>検索履歴がありません</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, useId } from 'vue'
import { useAdvancedSearch } from '~/composables/useAdvancedSearch'
import { debounce } from '~/utils/debounce'
import { measurePerformance, handleSearchError } from '~/utils/searchUtils'

interface SearchHistoryItem {
  keyword: string
  tags: string[]
  difficulty: string
  category: string
  resultCount: number
  timestamp: Date
}

interface Props {
  id?: string
  modelValue: string
  visible: boolean
  showHistory?: boolean
  popularTags?: string[]
  debounceTime?: number
  maxHistoryItems?: number
  isMobile?: boolean
}

interface Emits {
  (e: 'select-keyword', keyword: string): void
  (e: 'select-tag', tag: string): void
  (e: 'select-history', historyItem: SearchHistoryItem): void
  (e: 'close'): void
}

const props = withDefaults(defineProps<Props>(), {
  showHistory: false,
  popularTags: () => [],
  debounceTime: 300,
  maxHistoryItems: 10,
  isMobile: false
})

const emit = defineEmits<Emits>()

const generatedId = `search-suggestions-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
const listboxId = computed(() => props.id || generatedId)

// Composables
const { getSuggestions, getSearchHistory } = useAdvancedSearch()

// State
const selectedIndex = ref(-1)
const suggestions = ref({
  keywords: [] as string[],
  tags: [] as string[]
})
const searchHistory = ref<SearchHistoryItem[]>([])

// パフォーマンス最適化用のデバウンス関数
const debouncedLoadSuggestions = debounce((input: string) => {
  loadSuggestions(input)
}, props.debounceTime)

// Computed
const displayedHistory = computed(() => {
  return searchHistory.value.slice(0, props.maxHistoryItems)
})

const totalSuggestionCount = computed(() => {
  if (props.modelValue) {
    return suggestions.value.keywords.length + suggestions.value.tags.length
  }

  const popularTagCount = props.popularTags?.length ?? 0
  const historyCount = props.showHistory ? displayedHistory.value.length : 0
  return popularTagCount + historyCount
})

const activeDescendantId = computed(() => {
  return selectedIndex.value >= 0 ? getOptionId(selectedIndex.value) : undefined
})

const isEmpty = computed(() => {
  if (props.modelValue) {
    return suggestions.value.keywords.length === 0 && suggestions.value.tags.length === 0
  }
  if (props.showHistory && searchHistory.value.length === 0) {
    return true
  }
  return false
})

// Methods
const loadSuggestions = async (input: string) => {
  try {
    await measurePerformance(async () => {
      suggestions.value = getSuggestions(input)
    }, `Loading suggestions for "${input}"`)
  } catch (error) {
    handleSearchError(error as Error, 'SearchSuggestions.loadSuggestions')
    suggestions.value = { keywords: [], tags: [] }
  }
}

const loadSearchHistory = () => {
  try {
    searchHistory.value = getSearchHistory()
  } catch (error) {
    console.error('Failed to load search history:', error)
    searchHistory.value = []
  }
}

const selectKeyword = (keyword: string) => {
  emit('select-keyword', keyword)
  selectedIndex.value = -1
  // サジェストを閉じる
  emit('close')
}

const selectTag = (tag: string) => {
  emit('select-tag', tag)
  selectedIndex.value = -1
  // サジェストを閉じる
  emit('close')
}

const selectHistory = (historyItem: SearchHistoryItem) => {
  emit('select-history', historyItem)
  selectedIndex.value = -1
  // サジェストを閉じる
  emit('close')
}

const getHistoryStartIndex = (): number => {
  if (props.modelValue) {
    return suggestions.value.keywords.length + suggestions.value.tags.length
  } else if (props.popularTags && props.popularTags.length > 0) {
    return props.popularTags.length
  }
  return 0
}

const getOptionId = (index: number): string => `${listboxId.value}-option-${index}`

const adjustSelectedIndex = () => {
  if (totalSuggestionCount.value === 0) {
    selectedIndex.value = -1
    return
  }
  
  if (selectedIndex.value >= totalSuggestionCount.value) {
    selectedIndex.value = totalSuggestionCount.value - 1
  }
}

const handleKeydown = (event: KeyboardEvent) => {
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      if (totalSuggestionCount.value > 0) {
        selectedIndex.value = selectedIndex.value < totalSuggestionCount.value - 1 
          ? selectedIndex.value + 1 
          : 0
      }
      break
      
    case 'ArrowUp':
      event.preventDefault()
      if (totalSuggestionCount.value > 0) {
        selectedIndex.value = selectedIndex.value > 0 
          ? selectedIndex.value - 1 
          : totalSuggestionCount.value - 1
      }
      break
      
    case 'Enter':
      event.preventDefault()
      if (selectedIndex.value >= 0) {
        selectCurrentItem()
      }
      break
      
    case 'Escape':
      event.preventDefault()
      emit('close')
      break
  }
}

const selectCurrentItem = () => {
  if (selectedIndex.value < 0) return
  
  if (props.modelValue) {
    // 検索候補モード
    if (selectedIndex.value < suggestions.value.keywords.length) {
      const keyword = suggestions.value.keywords[selectedIndex.value]
      if (keyword !== undefined) selectKeyword(keyword)
    } else {
      const tagIndex = selectedIndex.value - suggestions.value.keywords.length
      if (tagIndex < suggestions.value.tags.length) {
        const tag = suggestions.value.tags[tagIndex]
        if (tag !== undefined) selectTag(tag)
      }
    }
  } else {
    const popularTagCount = props.popularTags?.length ?? 0

    if (selectedIndex.value < popularTagCount && props.popularTags) {
      const popularTag = props.popularTags[selectedIndex.value]
      if (popularTag !== undefined) selectTag(popularTag)
      return
    }

    if (props.showHistory) {
      const historyIndex = selectedIndex.value - popularTagCount
      if (historyIndex >= 0 && historyIndex < displayedHistory.value.length) {
        const historyItem = displayedHistory.value[historyIndex]
        if (historyItem) selectHistory(historyItem)
      }
    }
  }
}

const formatDate = (date: Date): string => {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) {
    return '今日'
  } else if (diffDays === 1) {
    return '昨日'
  } else if (diffDays < 7) {
    return `${diffDays}日前`
  } else {
    return date.toLocaleDateString('ja-JP', {
      month: 'short',
      day: 'numeric'
    })
  }
}

// Watchers
watch(
  () => props.modelValue,
  (newValue) => {
    if (newValue) {
      debouncedLoadSuggestions(newValue)
    } else {
      suggestions.value = { keywords: [], tags: [] }
    }
    selectedIndex.value = -1
  },
  { immediate: true }
)

watch(
  () => props.visible,
  (newVisible) => {
    if (newVisible) {
      selectedIndex.value = -1
      if (props.showHistory) {
        loadSearchHistory()
      }
    }
  }
)

watch(totalSuggestionCount, () => {
  adjustSelectedIndex()
})

// Lifecycle
onMounted(() => {
  if (props.showHistory) {
    loadSearchHistory()
  }
  if (props.modelValue) {
    loadSuggestions(props.modelValue)
  }
})

onUnmounted(() => {
  // クリーンアップは debounce 関数が自動的に処理
})

// Expose methods for testing
defineExpose({
  selectedIndex,
  adjustSelectedIndex,
  activeDescendantId,
  listboxId,
  handleKeydown
})
</script>

<style scoped>
.search-suggestions {
  @apply absolute top-full left-0 right-0 z-50;
  @apply bg-white border border-gray-200 rounded-lg;
  @apply max-h-96 overflow-y-auto;
  animation: slide-in-from-top 200ms ease-out;
}

.search-suggestions.mobile {
  @apply fixed inset-x-4 top-16;
  @apply max-h-80;
}

.suggestions-section {
  @apply border-b border-gray-100 last:border-b-0;
}

.section-title {
  @apply px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide;
  @apply bg-gray-50 border-b border-gray-100;
}

.suggestion-group {
  @apply py-2;
}

.group-title {
  @apply px-4 py-1 text-xs font-medium text-gray-500;
}

.suggestion-list {
  @apply list-none p-0 m-0;
}

.suggestion-item {
  @apply flex items-center px-4 py-2 hover:bg-gray-50 cursor-pointer;
  @apply transition-colors duration-150;
}

.suggestion-item.selected {
  @apply bg-rose-50 text-rose-700;
}

.suggestion-icon {
  @apply w-4 h-4 mr-3 text-gray-400;
}

.suggestion-item.selected .suggestion-icon {
  @apply text-rose-500;
}

.suggestion-text {
  @apply text-sm text-gray-900;
}

.suggestion-item.selected .suggestion-text {
  @apply text-rose-700 font-medium;
}

.popular-tags {
  @apply flex flex-wrap gap-2 p-4;
}

.popular-tag {
  @apply inline-flex items-center px-3 py-1 rounded-full text-sm;
  @apply bg-gray-100 text-gray-700 hover:bg-gray-200;
  @apply transition-colors duration-150 cursor-pointer;
  @apply border-0 outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2;
}

.popular-tag.selected {
  @apply bg-rose-100 text-rose-700 ring-2 ring-rose-500;
}

.tag-icon {
  @apply w-3 h-3 mr-1;
}

.history-list {
  @apply list-none p-0 m-0;
}

.history-item {
  @apply px-4 py-3 hover:bg-gray-50 cursor-pointer;
  @apply border-b border-gray-100 last:border-b-0;
  @apply transition-colors duration-150;
}

.history-item.selected {
  @apply bg-rose-50;
}

.history-content {
  @apply space-y-1;
}

.history-keyword {
  @apply flex items-center text-sm text-gray-900;
}

.history-icon {
  @apply w-4 h-4 mr-2 text-gray-400;
}

.history-item.selected .history-icon {
  @apply text-rose-500;
}

.history-tags {
  @apply flex items-center text-xs text-gray-600;
}

.history-tags .tag-icon {
  @apply w-3 h-3 mr-1;
}

.history-meta {
  @apply flex items-center justify-between text-xs text-gray-500;
}

.result-count {
  @apply font-medium;
}

.timestamp {
  @apply text-gray-400;
}

.empty-state {
  @apply p-8;
}

.empty-message {
  @apply text-center text-gray-500;
}

.empty-icon {
  @apply w-8 h-8 mx-auto mb-2 text-gray-300;
}

.empty-message p {
  @apply text-sm;
}

/* レスポンシブ調整 */
@media (max-width: 640px) {
  .search-suggestions:not(.mobile) {
    @apply mx-4;
  }
  
  .suggestion-item {
    @apply px-3 py-3;
  }
  
  .history-item {
    @apply px-3 py-3;
  }
  
  .popular-tags {
    @apply p-3;
  }
}

/* アニメーション */
@keyframes slide-in-from-top {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-in {
  animation: slide-in-from-top 200ms ease-out;
}

/* フォーカス状態 */
.search-suggestions:focus {
  @apply outline-none;
}

/* スクロールバーのスタイリング */
.search-suggestions::-webkit-scrollbar {
  width: 6px;
}

.search-suggestions::-webkit-scrollbar-track {
  @apply bg-gray-100;
}

.search-suggestions::-webkit-scrollbar-thumb {
  @apply bg-gray-300 rounded-full;
}

.search-suggestions::-webkit-scrollbar-thumb:hover {
  @apply bg-gray-400;
}
</style>
