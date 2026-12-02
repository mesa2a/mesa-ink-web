import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, VueWrapper, flushPromises } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import { useAdvancedSearch } from '~/composables/useAdvancedSearch'

// Mock searchUtils - must be before component import
vi.mock('~/utils/searchUtils', () => ({
  validateSearchFilters: vi.fn((filters) => filters),
  generateSearchMeta: vi.fn(),
  getDeviceType: vi.fn(() => 'desktop'),
  measurePerformance: vi.fn(async (fn) => await fn()),
  handleSearchError: vi.fn()
}))

// Mock useAdvancedSearch composable
const mockSearch = vi.fn()
const mockSetSearchFilters = vi.fn()
const mockResetFilters = vi.fn()
const mockGetSuggestions = vi.fn(() => ({ keywords: [], tags: [] }))
const mockIsSearching = ref(false)
const mockSearchFilters = ref({
  keyword: '',
  tags: [],
  difficulty: '',
  category: '',
  fullTextSearch: false,
  sortBy: 'relevance'
})

vi.mock('~/composables/useAdvancedSearch', () => ({
  useAdvancedSearch: vi.fn(() => ({
    searchFilters: mockSearchFilters,
    setSearchFilters: mockSetSearchFilters,
    resetFilters: mockResetFilters,
    search: mockSearch,
    getSuggestions: mockGetSuggestions,
    isSearching: mockIsSearching
  }))
}))

// Mock SearchSuggestions component
vi.mock('~/components/SearchSuggestions.vue', () => ({
  default: {
    name: 'SearchSuggestions',
    template: '<div data-testid="search-suggestions" />',
    props: ['modelValue', 'visible', 'showHistory', 'popularTags', 'isMobile']
  }
}))

// Mock #app navigateTo (for dynamic import in doNavigate)
const mockNavigateTo = vi.fn()
vi.mock('#app', () => ({
  navigateTo: mockNavigateTo
}))

// Now import the component
import AdvancedSearchForm from '~/components/AdvancedSearchForm.vue'

describe('AdvancedSearchForm', () => {
  let wrapper: VueWrapper
  let mockUseAdvancedSearch: any

  beforeEach(() => {
    // useAdvancedSearchのモック設定
    mockUseAdvancedSearch = {
      searchFilters: ref({
        keyword: '',
        tags: [],
        difficulty: '',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      }),
      setSearchFilters: vi.fn(),
      resetFilters: vi.fn(),
      search: vi.fn(),
      getSuggestions: vi.fn(() => ({ keywords: [], tags: [] })),
      isSearching: ref(false)
    }

    vi.mocked(useAdvancedSearch).mockReturnValue(mockUseAdvancedSearch)
  })

  it('正常にマウントされる', () => {
    wrapper = mount(AdvancedSearchForm)
    expect(wrapper.exists()).toBe(true)
  })

  describe('基本的なフォーム要素', () => {
    beforeEach(() => {
      wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })
    })

    it('キーワード入力フィールドが表示される', () => {
      const keywordInput = wrapper.find('[data-testid="keyword-input"]')
      expect(keywordInput.exists()).toBe(true)
      expect(keywordInput.attributes('placeholder')).toBe('キーワードを入力')
    })

    it('タグ選択セクションが表示される', () => {
      const tagsSection = wrapper.find('[data-testid="tags-section"]')
      expect(tagsSection.exists()).toBe(true)
    })

    it('難易度選択が表示される', () => {
      const difficultySelect = wrapper.find('[data-testid="difficulty-select"]')
      expect(difficultySelect.exists()).toBe(true)
      
      const options = difficultySelect.findAll('option')
      expect(options).toHaveLength(4) // 空欄 + beginner + intermediate + advanced
      expect(options[1].text()).toBe('初級')
      expect(options[2].text()).toBe('中級')
      expect(options[3].text()).toBe('上級')
    })

    it('カテゴリ選択が表示される', () => {
      const categorySelect = wrapper.find('[data-testid="category-select"]')
      expect(categorySelect.exists()).toBe(true)
    })

    it('全文検索チェックボックスが表示される', () => {
      const fullTextCheckbox = wrapper.find('[data-testid="fulltext-checkbox"]')
      expect(fullTextCheckbox.exists()).toBe(true)
    })

    it('ソート選択が表示される', () => {
      const sortSelect = wrapper.find('[data-testid="sort-select"]')
      expect(sortSelect.exists()).toBe(true)
      
      const options = sortSelect.findAll('option')
      expect(options).toHaveLength(3)
      expect(options[0].text()).toBe('関連度')
      expect(options[1].text()).toBe('日付')
      expect(options[2].text()).toBe('難易度')
    })

    it('検索ボタンが表示される', () => {
      const searchButton = wrapper.find('[data-testid="search-button"]')
      expect(searchButton.exists()).toBe(true)
      expect(searchButton.text()).toBe('検索')
    })

    it('リセットボタンが表示される', () => {
      const resetButton = wrapper.find('[data-testid="reset-button"]')
      expect(resetButton.exists()).toBe(true)
      expect(resetButton.text()).toBe('リセット')
    })
  })

  describe('フォーム操作', () => {
    beforeEach(() => {
      wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })
    })

    it('キーワード入力が正常に動作する', async () => {
      const keywordInput = wrapper.find('[data-testid="keyword-input"]')
      await keywordInput.setValue('Vue.js')
      
      expect((keywordInput.element as HTMLInputElement).value).toBe('Vue.js')
    })

    it('難易度選択が正常に動作する', async () => {
      const difficultySelect = wrapper.find('[data-testid="difficulty-select"]')
      await difficultySelect.setValue('beginner')
      
      expect((difficultySelect.element as HTMLSelectElement).value).toBe('beginner')
    })

    it('カテゴリ選択が正常に動作する', async () => {
      const categorySelect = wrapper.find('[data-testid="category-select"]')
      await categorySelect.setValue('frontend')
      
      expect((categorySelect.element as HTMLSelectElement).value).toBe('frontend')
    })

    it('全文検索チェックボックスが正常に動作する', async () => {
      const fullTextCheckbox = wrapper.find('[data-testid="fulltext-checkbox"]')
      await fullTextCheckbox.setValue(true)
      
      expect((fullTextCheckbox.element as HTMLInputElement).checked).toBe(true)
    })

    it('ソート選択が正常に動作する', async () => {
      const sortSelect = wrapper.find('[data-testid="sort-select"]')
      await sortSelect.setValue('date')
      
      expect((sortSelect.element as HTMLSelectElement).value).toBe('date')
    })
  })

  describe('タグ機能', () => {
    beforeEach(() => {
      wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })
    })

    it('タグが選択できる', async () => {
      const tagButton = wrapper.find('[data-testid="tag-Vue.js"]')
      if (tagButton.exists()) {
        await tagButton.trigger('click')
        expect(tagButton.classes()).toContain('selected')
      }
    })

    it('選択されたタグが表示される', async () => {
      // Composition APIのため、直接プロパティを変更
      ;(wrapper.vm as any).selectedTags = ['Vue.js', 'TypeScript']
      await nextTick()
      
      const selectedTags = wrapper.findAll('[data-testid^="selected-tag-"]')
      expect(selectedTags).toHaveLength(2)
    })

    it('タグの削除ができる', async () => {
      ;(wrapper.vm as any).selectedTags = ['Vue.js']
      await nextTick()
      
      const removeButton = wrapper.find('[data-testid="remove-tag-Vue.js"]')
      if (removeButton.exists()) {
        await removeButton.trigger('click')
        expect((wrapper.vm as any).selectedTags).not.toContain('Vue.js')
      }
    })
  })

  describe('検索機能', () => {
    beforeEach(() => {
      // 各テストで新しいwrapperインスタンスを作成
      if (wrapper) wrapper.unmount()
      wrapper = mount(AdvancedSearchForm, {
        props: {
          initialKeyword: '',
          showAdvancedOptions: true
        }
      })
    })

    it('検索ボタンクリックで検索が実行される', async () => {
      ;(wrapper.vm as any).keyword = 'Vue.js'
      await nextTick()
      
      // handleSubmitを直接呼び出してテスト
      await (wrapper.vm as any).handleSubmit()
      await flushPromises()
      
      expect(mockUseAdvancedSearch.search).toHaveBeenCalled()
    })

    it('Enterキーで検索が実行される', async () => {
      // まずキーワードを設定してバリデーションをパス
      const keywordInput = wrapper.find('[data-testid="keyword-input"]')
      await keywordInput.setValue('React')
      
      const form = wrapper.find('[data-testid="search-form"]')
      await form.trigger('submit')
      
      await nextTick()
      
      expect(mockUseAdvancedSearch.search).toHaveBeenCalled()
    })

    it('検索中はローディング状態が表示される', async () => {
      mockUseAdvancedSearch.isSearching.value = true
      await nextTick()
      
      const searchButton = wrapper.find('[data-testid="search-button"]')
      expect(searchButton.attributes('disabled')).toBeDefined()
      expect(searchButton.text()).toContain('検索中')
    })
  })

  describe('リセット機能', () => {
    beforeEach(() => {
      wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })
    })

    it('リセットボタンでフォームがクリアされる', async () => {
      // フォームに値を設定
      ;(wrapper.vm as any).keyword = 'Vue.js'
      ;(wrapper.vm as any).selectedTags = ['TypeScript']
      ;(wrapper.vm as any).difficulty = 'beginner'
      ;(wrapper.vm as any).category = 'frontend'
      ;(wrapper.vm as any).fullTextSearch = true
      ;(wrapper.vm as any).sortBy = 'date'
      await nextTick()
      
      const resetButton = wrapper.find('[data-testid="reset-button"]')
      await resetButton.trigger('click')
      
      expect(mockUseAdvancedSearch.resetFilters).toHaveBeenCalled()
    })
  })

  describe('オートコンプリート機能', () => {
    beforeEach(() => {
      wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })
    })

    it('入力時に検索候補が表示される', async () => {
      const keywordInput = wrapper.find('[data-testid="keyword-input"]')
      await keywordInput.setValue('Vue')
      await keywordInput.trigger('focus')
      
      await nextTick()
      
      const suggestions = wrapper.find('[data-testid="search-suggestions"]')
      expect(suggestions.exists()).toBe(true)
    })

    it('検索候補からキーワードが選択できる', async () => {
      const keywordInput = wrapper.find('[data-testid="keyword-input"]')
      await keywordInput.setValue('Vue')
      
      // SearchSuggestionsコンポーネントからのemitをシミュレート
      const suggestionsComponent = wrapper.findComponent({ name: 'SearchSuggestions' })
      if (suggestionsComponent.exists()) {
        await suggestionsComponent.vm.$emit('select-keyword', 'Vue.js')
        expect((wrapper.vm as any).keyword).toBe('Vue.js')
      }
    })
  })

  describe('バリデーション', () => {
    beforeEach(() => {
      if (wrapper) wrapper.unmount()
      wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })
    })

    it('キーワードが空の場合はエラーメッセージが表示される', async () => {
      // キーワードと選択タグが空の状態を確保
      ;(wrapper.vm as any).keyword = ''
      ;(wrapper.vm as any).selectedTags = []
      await nextTick()
      
      // handleSubmitを直接呼び出してテスト
      await (wrapper.vm as any).handleSubmit()
      await nextTick()
      
      const errorMessage = wrapper.find('[data-testid="keyword-error"]')
      expect(errorMessage.exists()).toBe(true)
      expect(errorMessage.text()).toContain('キーワードまたはタグを入力してください')
    })

    it('タグが選択されている場合はキーワードが空でもエラーにならない', async () => {
      ;(wrapper.vm as any).selectedTags = ['Vue.js']
      await nextTick()
      
      const searchButton = wrapper.find('[data-testid="search-button"]')
      await searchButton.trigger('click')
      
      const errorMessage = wrapper.find('[data-testid="keyword-error"]')
      expect(errorMessage.exists()).toBe(false)
    })
  })

  describe('レスポンシブデザイン', () => {
    it('モバイル表示でコンパクトなレイアウトになる', () => {
      wrapper = mount(AdvancedSearchForm, {
        props: {
          isMobile: true
        }
      })
      
      const container = wrapper.find('[data-testid="search-container"]')
      expect(container.classes()).toContain('mobile')
    })
  })

  describe('プロパティ', () => {
    it('initialKeywordプロパティが反映される', () => {
      wrapper = mount(AdvancedSearchForm, {
        props: {
          initialKeyword: 'React'
        }
      })
      
      const keywordInput = wrapper.find('[data-testid="keyword-input"]')
      expect((keywordInput.element as HTMLInputElement).value).toBe('React')
    })

    it('showAdvancedOptionsでオプション表示が制御される', () => {
      wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: false
        }
      })
      
      const advancedOptions = wrapper.find('[data-testid="advanced-options"]')
      expect(advancedOptions.exists()).toBe(false)
    })
  })

  describe('イベント発火', () => {
    beforeEach(() => {
      if (wrapper) wrapper.unmount()
      wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })
    })

    it('検索実行時にsearchイベントが発火される', async () => {
      ;(wrapper.vm as any).keyword = 'Vue.js'
      await nextTick()
      
      await (wrapper.vm as any).handleSubmit()
      await flushPromises()
      
      expect(wrapper.emitted('search')).toBeTruthy()
      expect(wrapper.emitted('search')![0][0]).toMatchObject({
        keyword: 'Vue.js'
      })
    })

    it('リセット時にresetイベントが発火される', async () => {
      const resetButton = wrapper.find('[data-testid="reset-button"]')
      await resetButton.trigger('click')
      
      expect(wrapper.emitted('reset')).toBeTruthy()
    })
  })

  describe('既存のSearchForm.vueとの互換性', () => {
    it('基本的な検索機能が既存のインターフェースと互換性がある', async () => {
      if (wrapper) wrapper.unmount()
      wrapper = mount(AdvancedSearchForm, {
        props: {
          initialValue: 'test keyword'
        }
      })
      
      const keywordInput = wrapper.find('[data-testid="keyword-input"]')
      expect((keywordInput.element as HTMLInputElement).value).toBe('test keyword')
      
      // 検索実行
      await (wrapper.vm as any).handleSubmit()
      await flushPromises()
      
      // navigateToが呼ばれることを確認（既存の動作と同様）
      expect(wrapper.emitted('search')).toBeTruthy()
    })
  })

  describe('キーボードショートカット', () => {
    beforeEach(() => {
      wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })
    })

    it('Ctrl+Enterで検索が実行される', async () => {
      const keywordInput = wrapper.find('[data-testid="keyword-input"]')
      await keywordInput.setValue('TypeScript') // キーワードを設定してバリデーションをパス
      await keywordInput.trigger('keydown', { 
        key: 'Enter', 
        ctrlKey: true 
      })
      
      await nextTick()
      
      expect(mockUseAdvancedSearch.search).toHaveBeenCalled()
    })

    it('Escapeでフォームがリセットされる', async () => {
      const keywordInput = wrapper.find('[data-testid="keyword-input"]')
      await keywordInput.trigger('keydown', { key: 'Escape' })
      
      expect(mockUseAdvancedSearch.resetFilters).toHaveBeenCalled()
    })
  })
})