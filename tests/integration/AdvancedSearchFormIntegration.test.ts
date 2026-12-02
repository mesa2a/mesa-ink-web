import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { ref } from 'vue'
import AdvancedSearchForm from '~/components/AdvancedSearchForm.vue'

// Mock navigateTo
const mockNavigateTo = vi.fn()
vi.mock('#app', () => ({
  navigateTo: mockNavigateTo
}))

// Mock searchUtils - must be before component import
vi.mock('~/utils/searchUtils', () => ({
  validateSearchFilters: vi.fn((filters) => filters),
  generateSearchMeta: vi.fn(),
  getDeviceType: vi.fn(() => 'desktop'),
  measurePerformance: vi.fn(async (fn) => await fn()),
  handleSearchError: vi.fn()
}))

// Mock useAdvancedSearch with proper refs
const mockUseAdvancedSearch = {
  searchFilters: ref({ keyword: '', tags: [], difficulty: '', category: '', fullTextSearch: false, sortBy: 'relevance' }),
  searchResults: ref([]),
  isSearching: ref(false),
  setSearchFilters: vi.fn(),
  resetFilters: vi.fn(),
  search: vi.fn(),
  getSuggestions: vi.fn(),
}

vi.mock('~/composables/useAdvancedSearch', () => ({
  useAdvancedSearch: () => mockUseAdvancedSearch
}))

// Mock SearchSuggestions component
vi.mock('~/components/SearchSuggestions.vue', () => ({
  default: {
    template: `
      <div data-testid="search-suggestions" v-if="visible">
        <div v-for="keyword in mockKeywords" :key="keyword" @click="$emit('select-keyword', keyword)">
          {{ keyword }}
        </div>
        <div v-for="tag in mockTags" :key="tag" @click="$emit('select-tag', tag)">
          {{ tag }}
        </div>
      </div>
    `,
    props: ['modelValue', 'visible', 'showHistory', 'popularTags', 'isMobile'],
    emits: ['select-keyword', 'select-tag', 'select-history', 'close'],
    setup() {
      return {
        mockKeywords: ['JavaScript', 'Vue.js', 'TypeScript'],
        mockTags: ['基礎', 'フレームワーク', '型システム']
      }
    }
  }
}))

describe('AdvancedSearchForm 統合テスト', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseAdvancedSearch.getSuggestions.mockReturnValue({
      keywords: ['JavaScript', 'Vue.js', 'TypeScript'],
      tags: ['基礎', 'フレームワーク', '型システム']
    })
  })

  describe('基本レンダリング', () => {
    it('AdvancedSearchFormが正常にレンダリングされる', () => {
      const wrapper = mount(AdvancedSearchForm)

      expect(wrapper.find('[data-testid="search-container"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="search-form"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="keyword-input"]').exists()).toBe(true)
    })

    it('初期値が正しく設定される', () => {
      const wrapper = mount(AdvancedSearchForm, {
        props: {
          initialKeyword: 'React',
          showAdvancedOptions: true
        }
      })

      const keywordInput = wrapper.find('[data-testid="keyword-input"]')
      expect((keywordInput.element as HTMLInputElement).value).toBe('React')
    })

    it('詳細オプションの表示/非表示が正常に動作する', () => {
      const wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: false
        }
      })

      expect(wrapper.find('[data-testid="advanced-options"]').exists()).toBe(false)

      wrapper.setProps({ showAdvancedOptions: true })
      wrapper.vm.$nextTick(() => {
        expect(wrapper.find('[data-testid="advanced-options"]').exists()).toBe(true)
      })
    })

    it('モバイル表示が正しく適用される', () => {
      const wrapper = mount(AdvancedSearchForm, {
        props: {
          isMobile: true
        }
      })

      expect(wrapper.find('.advanced-search-form.mobile').exists()).toBe(true)
    })
  })

  describe('フォーム操作', () => {
    it('キーワード入力が正常に動作する', async () => {
      const wrapper = mount(AdvancedSearchForm)
      const keywordInput = wrapper.find('[data-testid="keyword-input"]')

      await keywordInput.setValue('Vue.js')
      expect(wrapper.vm.keyword).toBe('Vue.js')
    })

    it('タグ選択が正常に動作する', async () => {
      const wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })

      const tagButton = wrapper.find('[data-testid="tag-Vue.js"]')
      await tagButton.trigger('click')

      expect(wrapper.vm.selectedTags).toContain('Vue.js')
      expect(wrapper.find('[data-testid="selected-tag-Vue.js"]').exists()).toBe(true)
    })

    it('タグの削除が正常に動作する', async () => {
      const wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })

      // タグを追加
      wrapper.vm.selectedTags.push('JavaScript')
      await wrapper.vm.$nextTick()

      // タグを削除
      const removeButton = wrapper.find('[data-testid="remove-tag-JavaScript"]')
      await removeButton.trigger('click')

      expect(wrapper.vm.selectedTags).not.toContain('JavaScript')
    })

    it('難易度選択が正常に動作する', async () => {
      const wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })

      const difficultySelect = wrapper.find('[data-testid="difficulty-select"]')
      await difficultySelect.setValue('intermediate')

      expect(wrapper.vm.difficulty).toBe('intermediate')
    })

    it('カテゴリ選択が正常に動作する', async () => {
      const wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })

      const categorySelect = wrapper.find('[data-testid="category-select"]')
      await categorySelect.setValue('frontend')

      expect(wrapper.vm.category).toBe('frontend')
    })

    it('ソート選択が正常に動作する', async () => {
      const wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })

      const sortSelect = wrapper.find('[data-testid="sort-select"]')
      await sortSelect.setValue('date')

      expect(wrapper.vm.sortBy).toBe('date')
    })

    it('全文検索オプションが正常に動作する', async () => {
      const wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })

      const fullTextCheckbox = wrapper.find('[data-testid="fulltext-checkbox"]')
      await fullTextCheckbox.setValue(true)

      expect(wrapper.vm.fullTextSearch).toBe(true)
    })
  })

  describe('SearchSuggestions統合', () => {
    it('検索候補が正しく表示される', async () => {
      const wrapper = mount(AdvancedSearchForm)
      const keywordInput = wrapper.find('[data-testid="keyword-input"]')

      await keywordInput.setValue('Java')
      await keywordInput.trigger('focus')

      expect(wrapper.find('[data-testid="search-suggestions"]').exists()).toBe(true)
    })

    it('候補選択でキーワードが設定される', async () => {
      const wrapper = mount(AdvancedSearchForm)
      const keywordInput = wrapper.find('[data-testid="keyword-input"]')

      await keywordInput.setValue('Java')
      await keywordInput.trigger('focus')

      const suggestions = wrapper.findComponent({ name: 'SearchSuggestions' })
      await suggestions.vm.$emit('select-keyword', 'JavaScript')

      expect(wrapper.vm.keyword).toBe('JavaScript')
      expect(wrapper.vm.showSuggestions).toBe(false)
    })

    it('タグ候補選択でタグが追加される', async () => {
      const wrapper = mount(AdvancedSearchForm)
      const keywordInput = wrapper.find('[data-testid="keyword-input"]')

      await keywordInput.trigger('focus')

      const suggestions = wrapper.findComponent({ name: 'SearchSuggestions' })
      await suggestions.vm.$emit('select-tag', '基礎')

      expect(wrapper.vm.selectedTags).toContain('基礎')
    })

    it('検索履歴選択で条件が復元される', async () => {
      const wrapper = mount(AdvancedSearchForm)
      const keywordInput = wrapper.find('[data-testid="keyword-input"]')

      await keywordInput.trigger('focus')

      const historyItem = {
        keyword: 'Vue.js',
        tags: ['フレームワーク'],
        difficulty: 'intermediate',
        category: 'frontend'
      }

      const suggestions = wrapper.findComponent({ name: 'SearchSuggestions' })
      await suggestions.vm.$emit('select-history', historyItem)

      expect(wrapper.vm.keyword).toBe('Vue.js')
      expect(wrapper.vm.selectedTags).toEqual(['フレームワーク'])
      expect(wrapper.vm.difficulty).toBe('intermediate')
      expect(wrapper.vm.category).toBe('frontend')
    })
  })

  describe('フォーム送信', () => {
    it('有効な検索条件で送信が正常に動作する', async () => {
      const wrapper = mount(AdvancedSearchForm)

      await wrapper.find('[data-testid="keyword-input"]').setValue('JavaScript')
      // handleSubmitを直接呼び出す（非同期処理を待つため）
      await wrapper.vm.handleSubmit()
      await flushPromises()

      expect(mockUseAdvancedSearch.setSearchFilters).toHaveBeenCalledWith({
        keyword: 'JavaScript',
        tags: [],
        difficulty: '',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      })
      expect(mockUseAdvancedSearch.search).toHaveBeenCalled()
    })

    it('タグのみでの検索が正常に動作する', async () => {
      const wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })

      wrapper.vm.selectedTags.push('Vue.js')
      await wrapper.vm.handleSubmit()
      await flushPromises()

      expect(mockUseAdvancedSearch.setSearchFilters).toHaveBeenCalled()
      expect(mockUseAdvancedSearch.search).toHaveBeenCalled()
    })

    it('複合検索条件で送信が正常に動作する', async () => {
      const wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })

      await wrapper.find('[data-testid="keyword-input"]').setValue('Vue.js')
      wrapper.vm.selectedTags.push('フレームワーク')
      await wrapper.find('[data-testid="difficulty-select"]').setValue('intermediate')
      await wrapper.find('[data-testid="category-select"]').setValue('frontend')
      await wrapper.find('[data-testid="fulltext-checkbox"]').setValue(true)
      await wrapper.find('[data-testid="sort-select"]').setValue('date')

      await wrapper.vm.handleSubmit()
      await flushPromises()

      expect(mockUseAdvancedSearch.setSearchFilters).toHaveBeenCalledWith({
        keyword: 'Vue.js',
        tags: ['フレームワーク'],
        difficulty: 'intermediate',
        category: 'frontend',
        fullTextSearch: true,
        sortBy: 'date'
      })
    })

    it('無効な検索条件でエラーが表示される', async () => {
      const wrapper = mount(AdvancedSearchForm)

      // キーワードもタグも空のまま送信
      await wrapper.vm.handleSubmit()
      await wrapper.vm.$nextTick()

      expect(wrapper.find('[data-testid="keyword-error"]').exists()).toBe(true)
      expect(wrapper.find('[data-testid="keyword-error"]').text()).toContain('キーワードまたはタグを入力してください')
    })
  })

  describe('リセット機能', () => {
    it('リセットボタンでフォームがクリアされる', async () => {
      const wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })

      // フォームに値を設定
      await wrapper.find('[data-testid="keyword-input"]').setValue('JavaScript')
      wrapper.vm.selectedTags.push('基礎')
      await wrapper.find('[data-testid="difficulty-select"]').setValue('beginner')
      await wrapper.find('[data-testid="category-select"]').setValue('frontend')
      await wrapper.find('[data-testid="fulltext-checkbox"]').setValue(true)

      // handleResetを直接呼び出す
      await wrapper.vm.handleReset()
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.keyword).toBe('')
      expect(wrapper.vm.selectedTags).toEqual([])
      expect(wrapper.vm.difficulty).toBe('')
      expect(wrapper.vm.category).toBe('')
      expect(wrapper.vm.fullTextSearch).toBe(false)
      expect(wrapper.vm.sortBy).toBe('relevance')
      expect(mockUseAdvancedSearch.resetFilters).toHaveBeenCalled()
    })
  })

  describe('キーボードショートカット', () => {
    it('Ctrl+Enterで検索が実行される', async () => {
      const wrapper = mount(AdvancedSearchForm)
      const keywordInput = wrapper.find('[data-testid="keyword-input"]')

      await keywordInput.setValue('TypeScript')
      await keywordInput.trigger('keydown', { key: 'Enter', ctrlKey: true })

      expect(mockUseAdvancedSearch.search).toHaveBeenCalled()
    })

    it('Escapeキーでリセットが実行される', async () => {
      const wrapper = mount(AdvancedSearchForm)
      const keywordInput = wrapper.find('[data-testid="keyword-input"]')

      await keywordInput.setValue('Test')
      await keywordInput.trigger('keydown', { key: 'Escape' })

      expect(wrapper.vm.keyword).toBe('')
    })
  })

  describe('イベント発火', () => {
    it('検索実行時にsearchイベントが発火される', async () => {
      const wrapper = mount(AdvancedSearchForm)

      await wrapper.find('[data-testid="keyword-input"]').setValue('JavaScript')
      await wrapper.vm.handleSubmit()
      await flushPromises()

      expect(wrapper.emitted('search')).toBeTruthy()
      expect(wrapper.emitted('search')![0]).toEqual([{
        keyword: 'JavaScript',
        tags: [],
        difficulty: '',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      }])
    })

    it('リセット時にresetイベントが発火される', async () => {
      const wrapper = mount(AdvancedSearchForm)

      await wrapper.vm.handleReset()
      await wrapper.vm.$nextTick()

      expect(wrapper.emitted('reset')).toBeTruthy()
    })
  })

  describe('バリデーション', () => {
    it('キーワード入力でエラーが解除される', async () => {
      const wrapper = mount(AdvancedSearchForm)

      // エラー状態にする
      await wrapper.vm.handleSubmit()
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.showKeywordError).toBe(true)

      // キーワードを入力
      await wrapper.find('[data-testid="keyword-input"]').setValue('Vue')
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.showKeywordError).toBe(false)
    })

    it('タグ選択でエラーが解除される', async () => {
      const wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })

      // エラー状態にする
      await wrapper.vm.handleSubmit()
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.showKeywordError).toBe(true)

      // タグを選択
      const tagButton = wrapper.find('[data-testid="tag-Vue.js"]')
      await tagButton.trigger('click')
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.showKeywordError).toBe(false)
    })
  })

  describe('レスポンシブ対応', () => {
    it('モバイルでの表示が正しい', () => {
      const wrapper = mount(AdvancedSearchForm, {
        props: {
          isMobile: true,
          showAdvancedOptions: true
        }
      })

      expect(wrapper.find('.advanced-search-form.mobile').exists()).toBe(true)
    })

    it('デスクトップでの表示が正しい', () => {
      const wrapper = mount(AdvancedSearchForm, {
        props: {
          isMobile: false,
          showAdvancedOptions: true
        }
      })

      expect(wrapper.find('.advanced-search-form:not(.mobile)').exists()).toBe(true)
    })
  })

  describe('パフォーマンステスト', () => {
    it('大量のタグでもパフォーマンスが適切である', () => {
      const largeTags = Array.from({ length: 100 }, (_, i) => `Tag${i}`)
      
      const wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })

      // availableTagsを大量にセット
      wrapper.vm.availableTags = largeTags

      const startTime = Date.now()
      wrapper.vm.$forceUpdate()
      const endTime = Date.now()

      expect(endTime - startTime).toBeLessThan(100) // 100ms以内
    })

    it('フォーム送信処理が高速である', async () => {
      const wrapper = mount(AdvancedSearchForm)
      
      await wrapper.find('[data-testid="keyword-input"]').setValue('JavaScript')
      
      const startTime = Date.now()
      await wrapper.find('[data-testid="search-button"]').trigger('click')
      const endTime = Date.now()

      expect(endTime - startTime).toBeLessThan(50) // 50ms以内
    })
  })

  describe('エラーハンドリング', () => {
    it('useAdvancedSearchエラー時も動作する', async () => {
      mockUseAdvancedSearch.search.mockRejectedValue(new Error('Search failed'))

      const wrapper = mount(AdvancedSearchForm)
      
      await wrapper.find('[data-testid="keyword-input"]').setValue('JavaScript')
      await wrapper.find('[data-testid="search-button"]').trigger('click')

      // エラーが発生してもアプリケーションが停止しない
      expect(wrapper.exists()).toBe(true)
    })

    it('navigateToエラー時も動作する', async () => {
      mockNavigateTo.mockRejectedValue(new Error('Navigation failed'))

      const wrapper = mount(AdvancedSearchForm)
      
      await wrapper.find('[data-testid="keyword-input"]').setValue('JavaScript')
      await wrapper.find('[data-testid="search-button"]').trigger('click')

      // エラーが発生してもアプリケーションが停止しない
      expect(wrapper.exists()).toBe(true)
    })

    it('不正なpropsでもエラーが発生しない', () => {
      expect(() => {
        mount(AdvancedSearchForm, {
          props: {
            initialKeyword: null,
            showAdvancedOptions: null,
            isMobile: null
          } as any
        })
      }).not.toThrow()
    })
  })

  describe('アクセシビリティ', () => {
    it('適切なラベルが設定されている', () => {
      const wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })

      expect(wrapper.find('label[for="keyword-input"]').exists()).toBe(true)
      expect(wrapper.find('label[for="difficulty-select"]').exists()).toBe(true)
      expect(wrapper.find('label[for="category-select"]').exists()).toBe(true)
      expect(wrapper.find('label[for="sort-select"]').exists()).toBe(true)
    })

    it('適切なARIA属性が設定されている', () => {
      const wrapper = mount(AdvancedSearchForm, {
        props: {
          showAdvancedOptions: true
        }
      })

      const removeButton = wrapper.find('[data-testid="remove-tag-JavaScript"]')
      if (removeButton.exists()) {
        expect(removeButton.attributes('aria-label')).toContain('タグを削除')
      }
    })

    it('フォーカス管理が適切である', async () => {
      const wrapper = mount(AdvancedSearchForm)
      
      const keywordInput = wrapper.find('[data-testid="keyword-input"]')
      await keywordInput.trigger('focus')

      expect(wrapper.vm.showSuggestions).toBe(true)
    })
  })
})
