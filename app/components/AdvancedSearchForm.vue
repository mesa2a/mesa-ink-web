<template>
  <div 
    :class="[
      'advanced-search-form',
      { mobile: isMobile }
    ]"
    data-testid="search-container"
  >
    <form 
      @submit.prevent="handleSubmit"
      data-testid="search-form"
      class="search-form"
    >
      <!-- キーワード入力セクション -->
      <div class="form-group keyword-group">
        <label for="keyword-input" class="form-label">
          キーワード検索
        </label>
        <div class="input-wrapper">
          <input
            id="keyword-input"
            v-model="keyword"
            type="text"
            class="form-input keyword-input"
            placeholder="キーワードを入力"
            data-testid="keyword-input"
            maxlength="100"
            aria-describedby="keyword-help"
            role="combobox"
            aria-autocomplete="list"
            aria-controls="advanced-search-suggestions-listbox"
            :aria-expanded="showSuggestions"
            :aria-activedescendant="activeSuggestionId"
            @focus="showSuggestions = true"
            @blur="handleInputBlur"
            @keydown="handleKeydown"
            autocomplete="off"
          />
          <p id="keyword-help" class="keyword-help">100文字以内で入力してください</p>
          
          <!-- 検索候補 -->
          <SearchSuggestions
            ref="suggestionsRef"
            id="advanced-search-suggestions-listbox"
            v-model="keyword"
            :visible="showSuggestions && (keyword.length > 0 || showHistory)"
            :show-history="showHistory"
            :popular-tags="popularTags"
            :is-mobile="isMobile"
            @select-keyword="selectKeyword"
            @select-tag="selectTag"
            @select-history="selectHistory"
            @close="showSuggestions = false"
          />
        </div>
        
        <!-- エラーメッセージ -->
        <div 
          v-if="showKeywordError"
          class="error-message"
          data-testid="keyword-error"
        >
          キーワードまたはタグを入力してください
        </div>
      </div>

      <!-- 選択されたタグ表示 -->
      <div v-if="selectedTags.length > 0" class="selected-tags-display">
        <div class="selected-tags-label">選択中のタグ:</div>
        <div class="selected-tags-list">
          <span
            v-for="tag in selectedTags"
            :key="tag"
            class="selected-tag"
            :data-testid="`selected-tag-${tag}`"
          >
            {{ tag }}
            <button
              type="button"
              class="remove-tag-btn"
              :data-testid="`remove-tag-${tag}`"
              @click="removeTag(tag)"
              :aria-label="`${tag}タグを削除`"
            >
              ×
            </button>
          </span>
        </div>
      </div>

      <!-- 詳細オプション -->
      <div 
        v-if="showAdvancedOptions"
        class="advanced-options"
        data-testid="advanced-options"
      >
        <!-- タグ選択セクション -->
        <div class="form-group" data-testid="tags-section">
          <label class="form-label">タグ選択</label>
          <div class="tags-grid">
            <button
              v-for="tag in availableTags"
              :key="tag"
              type="button"
              :class="[
                'tag-button',
                { selected: selectedTags.includes(tag) }
              ]"
              :data-testid="`tag-${tag}`"
              @click="toggleTag(tag)"
            >
              {{ tag }}
            </button>
          </div>
        </div>

        <!-- フィルターオプション -->
        <div class="filters-grid">
          <!-- 難易度選択 -->
          <div class="form-group">
            <label for="difficulty-select" class="form-label">難易度</label>
            <select
              id="difficulty-select"
              v-model="difficulty"
              class="form-select"
              data-testid="difficulty-select"
            >
              <option value="">すべて</option>
              <option value="beginner">初級</option>
              <option value="intermediate">中級</option>
              <option value="advanced">上級</option>
            </select>
          </div>

          <!-- カテゴリ選択 -->
          <div class="form-group">
            <label for="category-select" class="form-label">カテゴリ</label>
            <select
              id="category-select"
              v-model="category"
              class="form-select"
              data-testid="category-select"
            >
              <option value="">すべて</option>
              <option 
                v-for="cat in availableCategories"
                :key="cat.value"
                :value="cat.value"
              >
                {{ cat.label }}
              </option>
            </select>
          </div>

          <!-- ソート選択 -->
          <div class="form-group">
            <label for="sort-select" class="form-label">並び順</label>
            <select
              id="sort-select"
              v-model="sortBy"
              class="form-select"
              data-testid="sort-select"
            >
              <option value="relevance">関連度</option>
              <option value="date">日付</option>
              <option value="difficulty">難易度</option>
            </select>
          </div>
        </div>

        <!-- 全文検索オプション -->
        <div class="form-group checkbox-group">
          <label class="checkbox-label">
            <input
              v-model="fullTextSearch"
              type="checkbox"
              class="form-checkbox"
              data-testid="fulltext-checkbox"
            />
            <span class="checkbox-text">記事本文も検索対象に含める</span>
          </label>
        </div>
      </div>

      <!-- アクションボタン -->
      <div class="form-actions">
        <button
          type="submit"
          class="btn btn-primary search-btn"
          data-testid="search-button"
          :disabled="isSearching"
        >
          <span v-if="isSearching">検索中...</span>
          <span v-else>検索</span>
        </button>
        
        <button
          type="button"
          class="btn btn-secondary reset-btn"
          data-testid="reset-button"
          @click="handleReset"
          :disabled="isSearching"
        >
          リセット
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { useAdvancedSearch } from '~/composables/useAdvancedSearch'
import SearchSuggestions from '~/components/SearchSuggestions.vue'
import {
  validateSearchFilters,
  generateSearchMeta,
  getDeviceType,
  measurePerformance,
  handleSearchError
} from '~/utils/searchUtils'

// navigateToを動的に取得する関数
const doNavigate = async (path: string) => {
  try {
    const { navigateTo } = await import('#app')
    await navigateTo(path)
  } catch {
    // テスト環境などでモジュールが利用できない場合は警告のみ
    console.warn('navigateTo is not available')
  }
}

interface Props {
  initialKeyword?: string
  initialValue?: string // SearchForm.vue互換性のため
  showAdvancedOptions?: boolean
  isMobile?: boolean
  showHistory?: boolean
}

interface Emits {
  (e: 'search', filters: any): void
  (e: 'reset'): void
}

const props = withDefaults(defineProps<Props>(), {
  initialKeyword: '',
  initialValue: '',
  showAdvancedOptions: true,
  isMobile: false,
  showHistory: true
})

const emit = defineEmits<Emits>()

// Composables
const { 
  searchFilters, 
  setSearchFilters, 
  resetFilters, 
  search, 
  getSuggestions,
  isSearching 
} = useAdvancedSearch()

// State
const keyword = ref(props.initialKeyword || props.initialValue)
const selectedTags = ref<string[]>([])
const difficulty = ref('')
const category = ref('')
const fullTextSearch = ref(false)
const sortBy = ref<'relevance' | 'date' | 'difficulty'>('relevance')
const showSuggestions = ref(false)
const showKeywordError = ref(false)
const suggestionsRef = ref<{
  activeDescendantId: string | undefined
  selectedIndex: number
  handleKeydown: (event: KeyboardEvent) => void
} | null>(null)
const activeSuggestionId = computed(() => suggestionsRef.value?.activeDescendantId)

// カテゴリマッピング（既存のプロジェクト構造に合わせて）
const availableCategories = ref([
  { value: 'frontend', label: 'フロントエンド' },
  { value: 'backend', label: 'バックエンド' },
  { value: 'database', label: 'データベース' },
  { value: 'devops', label: 'DevOps' },
  { value: 'mobile', label: 'モバイル' },
  { value: 'ai', label: 'AI・機械学習' },
  { value: 'security', label: 'セキュリティ' },
  { value: 'performance', label: 'パフォーマンス' },
  { value: 'testing', label: 'テスト' },
  { value: 'design', label: 'デザイン' }
])

// 利用可能なタグ（実際のプロジェクトのタグに合わせる）
const availableTags = ref([
  'Vue.js', 'React', 'TypeScript', 'JavaScript', 'CSS', 'HTML',
  'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'Docker',
  'AWS', 'Git', 'Webpack', 'Vite', 'Nuxt.js', 'Next.js',
  'TailwindCSS', 'SCSS', 'REST API', 'GraphQL', 'Jest',
  'Cypress', 'Storybook', 'ESLint', 'Prettier'
])

// 人気タグ（検索候補用）
const popularTags = computed(() => {
  return availableTags.value.slice(0, 10)
})

// バリデーション
const isValidSearch = computed(() => {
  return keyword.value.trim().length > 0 || selectedTags.value.length > 0
})

// Methods
const toggleTag = (tag: string) => {
  const index = selectedTags.value.indexOf(tag)
  if (index > -1) {
    selectedTags.value.splice(index, 1)
  } else {
    selectedTags.value.push(tag)
  }
  // エラー表示をクリア
  if (selectedTags.value.length > 0) {
    showKeywordError.value = false
  }
}

const removeTag = (tag: string) => {
  const index = selectedTags.value.indexOf(tag)
  if (index > -1) {
    selectedTags.value.splice(index, 1)
  }
}

const selectKeyword = (selectedKeyword: string) => {
  keyword.value = selectedKeyword
  showSuggestions.value = false
  showKeywordError.value = false
}

const selectTag = (tag: string) => {
  if (!selectedTags.value.includes(tag)) {
    selectedTags.value.push(tag)
  }
  showSuggestions.value = false
  showKeywordError.value = false
}

const selectHistory = (historyItem: any) => {
  keyword.value = historyItem.keyword
  selectedTags.value = [...historyItem.tags]
  difficulty.value = historyItem.difficulty
  category.value = historyItem.category
  showSuggestions.value = false
  showKeywordError.value = false
}

const handleInputBlur = () => {
  // 少し遅延させて候補選択の処理を優先
  setTimeout(() => {
    showSuggestions.value = false
  }, 200)
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    suggestionsRef.value?.handleKeydown(event)
    return
  }

  switch (event.key) {
    case 'Enter':
      if ((suggestionsRef.value?.selectedIndex ?? -1) >= 0) {
        suggestionsRef.value?.handleKeydown(event)
        return
      }
      if (event.ctrlKey) {
        event.preventDefault()
        handleSubmit()
      }
      break
    case 'Escape':
      event.preventDefault()
      if (showSuggestions.value) {
        showSuggestions.value = false
      } else {
        handleReset()
      }
      break
  }
}

const handleSubmit = async () => {
  // バリデーション
  if (!isValidSearch.value) {
    showKeywordError.value = true
    await nextTick() // DOM更新を待つ
    return
  }

  showKeywordError.value = false

  // 検索フィルターを設定
  const rawFilters = {
    keyword: keyword.value.trim(),
    tags: selectedTags.value,
    difficulty: difficulty.value,
    category: category.value,
    fullTextSearch: fullTextSearch.value,
    sortBy: sortBy.value
  }

  try {
    // フィルターのバリデーションとサニタイズ
    const validatedFilters = validateSearchFilters(rawFilters)

    // パフォーマンス測定付きで検索実行
    await measurePerformance(async () => {
      setSearchFilters(validatedFilters)
      await search()
    }, 'Advanced search execution')

    // イベント発火
    emit('search', validatedFilters)

    // 既存のSearchForm.vueとの互換性のため、検索結果ページに遷移
    const searchQuery = validatedFilters.keyword || validatedFilters.tags.join(',')
    if (searchQuery) {
      await doNavigate(`/search?q=${encodeURIComponent(searchQuery)}`)
    }
  } catch (error) {
    handleSearchError(error as Error, 'AdvancedSearchForm submission')
  }
}

const handleReset = () => {
  keyword.value = ''
  selectedTags.value = []
  difficulty.value = ''
  category.value = ''
  fullTextSearch.value = false
  sortBy.value = 'relevance'
  showKeywordError.value = false
  
  resetFilters()
  emit('reset')
}

// Watchers
watch(keyword, (newValue) => {
  if (newValue.trim().length > 0) {
    showKeywordError.value = false
  }
})

// Lifecycle
onMounted(() => {
  // 初期値設定
  if (keyword.value) {
    setSearchFilters({ keyword: keyword.value })
  }

  // レスポンシブ対応の初期化
  if (typeof window !== 'undefined') {
    const deviceType = getDeviceType()
    // デバイスタイプに応じた初期設定
    if (deviceType === 'mobile') {
      // モバイル特有の設定があれば追加
    }
  }
})

// Expose methods for testing
defineExpose({
  keyword,
  selectedTags,
  difficulty,
  category,
  fullTextSearch,
  sortBy,
  showSuggestions,
  showKeywordError,
  availableTags,
  handleSubmit,
  handleReset
})
</script>

<style scoped>
.advanced-search-form {
  @apply w-full max-w-4xl mx-auto;
}

.advanced-search-form.mobile {
  @apply px-4;
}

.search-form {
  @apply space-y-6;
}

.form-group {
  @apply space-y-2;
}

.form-label {
  @apply block text-sm font-medium text-gray-700 dark:text-gray-300;
}

.input-wrapper {
  @apply relative;
}

.form-input {
  @apply w-full px-4 py-3 border border-gray-300 rounded-lg;
  @apply focus:ring-2 focus:ring-rose-500 focus:border-rose-500;
  @apply dark:bg-gray-800 dark:border-gray-600 dark:text-white;
  @apply transition-colors duration-200;
}

.keyword-input {
  @apply text-lg;
}

.keyword-help {
  @apply mt-1 text-xs text-gray-500 dark:text-gray-400;
}

.form-select {
  @apply w-full px-3 py-2 border border-gray-300 rounded-lg;
  @apply focus:ring-2 focus:ring-rose-500 focus:border-rose-500;
  @apply dark:bg-gray-800 dark:border-gray-600 dark:text-white;
  @apply transition-colors duration-200;
}

.selected-tags-display {
  @apply bg-rose-50 dark:bg-rose-900/20 p-4 rounded-lg;
}

.selected-tags-label {
  @apply text-sm font-medium text-rose-800 dark:text-rose-200 mb-2;
}

.selected-tags-list {
  @apply flex flex-wrap gap-2;
}

.selected-tag {
  @apply inline-flex items-center px-3 py-1 rounded-full text-sm;
  @apply bg-rose-100 text-rose-800 dark:bg-rose-800 dark:text-rose-100;
}

.remove-tag-btn {
  @apply ml-2 text-rose-600 hover:text-rose-800 font-bold;
  @apply focus:outline-none focus:ring-2 focus:ring-rose-500 rounded;
}

.advanced-options {
  @apply bg-gray-50 dark:bg-gray-800/50 p-6 rounded-lg space-y-6;
}

.tags-grid {
  @apply grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2;
}

.tag-button {
  @apply px-3 py-2 text-sm border border-gray-300 rounded-lg;
  @apply hover:bg-gray-50 focus:ring-2 focus:ring-rose-500;
  @apply transition-all duration-200;
  @apply dark:border-gray-600 dark:hover:bg-gray-700;
}

.tag-button.selected {
  @apply bg-rose-100 border-rose-500 text-rose-700;
  @apply dark:bg-rose-900 dark:border-rose-400 dark:text-rose-300;
}

.filters-grid {
  @apply grid grid-cols-1 md:grid-cols-3 gap-4;
}

.checkbox-group {
  @apply flex items-center;
}

.checkbox-label {
  @apply flex items-center cursor-pointer;
}

.form-checkbox {
  @apply mr-3 h-4 w-4 text-rose-600 rounded;
  @apply focus:ring-2 focus:ring-rose-500;
  @apply border-gray-300 dark:border-gray-600;
}

.checkbox-text {
  @apply text-sm text-gray-700 dark:text-gray-300;
}

.form-actions {
  @apply flex flex-col sm:flex-row gap-4 pt-4;
}

.btn {
  @apply px-6 py-3 rounded-lg font-medium transition-all duration-200;
  @apply focus:outline-none focus:ring-2 focus:ring-offset-2;
  @apply disabled:opacity-50 disabled:cursor-not-allowed;
}

.btn-primary {
  @apply bg-rose-600 text-white hover:bg-rose-700;
  @apply focus:ring-rose-500;
}

.btn-secondary {
  @apply bg-gray-200 text-gray-800 hover:bg-gray-300;
  @apply dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600;
  @apply focus:ring-gray-500;
}

.search-btn {
  @apply flex-1 sm:flex-initial sm:min-w-32;
}

.reset-btn {
  @apply flex-1 sm:flex-initial sm:min-w-24;
}

.error-message {
  @apply text-sm font-medium text-red-700 dark:text-red-300;
  @apply bg-red-100 dark:bg-red-900/30 px-3 py-2 rounded-md;
}

/* レスポンシブ調整 */
@media (max-width: 640px) {
  .advanced-search-form {
    @apply px-4;
  }
  
  .filters-grid {
    @apply grid-cols-1;
  }
  
  .tags-grid {
    @apply grid-cols-2;
  }
  
  .form-actions {
    @apply flex-col;
  }
  
  .btn {
    @apply w-full;
  }
}

/* アニメーション */
.advanced-options {
  @apply transition-all duration-300 ease-in-out;
}

.selected-tags-display {
  animation: slide-in-from-top 200ms ease-out;
}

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

/* フォーカス状態の改善 */
.form-input:focus,
.form-select:focus {
  @apply outline-none;
}

/* ダークモード対応 */
@media (prefers-color-scheme: dark) {
  .advanced-search-form {
    @apply text-gray-100;
  }
}
</style>
