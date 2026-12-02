import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { ref, nextTick } from 'vue'
import SearchSuggestions from '../../app/components/SearchSuggestions.vue'

// useAdvancedSearchモックの設定
const mockGetSuggestions = vi.fn()
const mockGetSearchHistory = vi.fn()

vi.mock('../../app/composables/useAdvancedSearch', () => ({
  useAdvancedSearch: () => ({
    getSuggestions: mockGetSuggestions,
    getSearchHistory: mockGetSearchHistory
  })
}))

describe('SearchSuggestions', () => {
  let wrapper: any

  beforeEach(() => {
    // モックの初期化
    mockGetSuggestions.mockReturnValue({
      keywords: ['Vue', 'JavaScript', 'TypeScript'],
      tags: ['frontend', 'framework', 'web']
    })
    
    mockGetSearchHistory.mockReturnValue([
      {
        keyword: 'Vue 3',
        tags: ['vue'],
        difficulty: 'intermediate',
        category: 'frontend',
        resultCount: 15,
        timestamp: new Date('2024-01-01')
      },
      {
        keyword: 'React',
        tags: ['react'],
        difficulty: 'beginner',
        category: 'frontend',
        resultCount: 8,
        timestamp: new Date('2023-12-31')
      }
    ])
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
    vi.clearAllMocks()
  })

  describe('基本的なレンダリング', () => {
    it('コンポーネントが正常にマウントされること', () => {
      wrapper = mount(SearchSuggestions, {
        props: {
          modelValue: '',
          visible: false
        }
      })

      expect(wrapper.exists()).toBe(true)
    })

    it('visibleがfalseの場合、ドロップダウンが表示されないこと', () => {
      wrapper = mount(SearchSuggestions, {
        props: {
          modelValue: '',
          visible: false
        }
      })

      const dropdown = wrapper.find('[data-testid="suggestions-dropdown"]')
      expect(dropdown.exists()).toBe(false)
    })

    it('visibleがtrueの場合、ドロップダウンが表示されること', () => {
      wrapper = mount(SearchSuggestions, {
        props: {
          modelValue: 'test',
          visible: true
        }
      })

      const dropdown = wrapper.find('[data-testid="suggestions-dropdown"]')
      expect(dropdown.exists()).toBe(true)
    })

    it('インスタンスごとに指定された一意のIDを使用すること', async () => {
      wrapper = mount(SearchSuggestions, {
        props: {
          id: 'header-search-suggestions',
          modelValue: 'test',
          visible: true
        }
      })

      await nextTick()

      const dropdown = wrapper.find('[data-testid="suggestions-dropdown"]')
      expect(dropdown.attributes('id')).toBe('header-search-suggestions')
      expect(wrapper.find('#header-search-suggestions-option-0').exists()).toBe(true)
    })

    it('表示時に現在の入力フォーカスを奪わないこと', async () => {
      const input = document.createElement('input')
      document.body.appendChild(input)
      input.focus()

      wrapper = mount(SearchSuggestions, {
        attachTo: document.body,
        props: {
          modelValue: 'test',
          visible: false
        }
      })

      await wrapper.setProps({ visible: true })
      await nextTick()

      expect(document.activeElement).toBe(input)
      input.remove()
    })

    it('候補群をlistbox内のgroupとして公開すること', async () => {
      wrapper = mount(SearchSuggestions, {
        props: { modelValue: 'vue', visible: true, debounceTime: 0 }
      })
      await new Promise(resolve => setTimeout(resolve, 0))
      await nextTick()

      expect(wrapper.get('[role="listbox"]').exists()).toBe(true)
      expect(wrapper.findAll('[role="group"]').length).toBeGreaterThan(0)
      expect(wrapper.findAll('ul[role="presentation"]').length).toBeGreaterThan(0)
    })
  })

  describe('検索候補機能', () => {
    beforeEach(() => {
      wrapper = mount(SearchSuggestions, {
        props: {
          modelValue: 'vue',
          visible: true
        }
      })
    })

    it('入力値に基づいて検索候補が表示されること', async () => {
      await nextTick()

      const keywordSuggestions = wrapper.findAll('[data-testid="keyword-suggestion"]')
      expect(keywordSuggestions).toHaveLength(3)
      expect(keywordSuggestions[0].text()).toBe('Vue')
      expect(keywordSuggestions[1].text()).toBe('JavaScript')
      expect(keywordSuggestions[2].text()).toBe('TypeScript')
    })

    it('タグ候補が表示されること', async () => {
      await nextTick()

      const tagSuggestions = wrapper.findAll('[data-testid="tag-suggestion"]')
      expect(tagSuggestions).toHaveLength(3)
      expect(tagSuggestions[0].text()).toBe('frontend')
      expect(tagSuggestions[1].text()).toBe('framework')
      expect(tagSuggestions[2].text()).toBe('web')
    })

    it('キーワード候補をクリックした時にselect-keywordイベントが発火されること', async () => {
      await nextTick()

      const keywordSuggestion = wrapper.find('[data-testid="keyword-suggestion"]')
      await keywordSuggestion.trigger('mousedown')

      expect(wrapper.emitted('select-keyword')).toBeTruthy()
      expect(wrapper.emitted('select-keyword')[0]).toEqual(['Vue'])
    })

    it('タグ候補をクリックした時にselect-tagイベントが発火されること', async () => {
      await nextTick()

      const tagSuggestion = wrapper.find('[data-testid="tag-suggestion"]')
      await tagSuggestion.trigger('mousedown')

      expect(wrapper.emitted('select-tag')).toBeTruthy()
      expect(wrapper.emitted('select-tag')[0]).toEqual(['frontend'])
    })
  })

  describe('検索履歴機能', () => {
    beforeEach(() => {
      wrapper = mount(SearchSuggestions, {
        props: {
          modelValue: '',
          visible: true,
          showHistory: true
        }
      })
    })

    it('検索履歴が表示されること', async () => {
      await nextTick()

      const historyItems = wrapper.findAll('[data-testid="history-item"]')
      expect(historyItems).toHaveLength(2)
    })

    it('検索履歴のキーワードが正しく表示されること', async () => {
      await nextTick()

      const historyItems = wrapper.findAll('[data-testid="history-item"]')
      expect(historyItems[0].text()).toContain('Vue 3')
      expect(historyItems[1].text()).toContain('React')
    })

    it('検索履歴をクリックした時にselect-historyイベントが発火されること', async () => {
      await nextTick()

      const historyItem = wrapper.find('[data-testid="history-item"]')
      await historyItem.trigger('mousedown')

      expect(wrapper.emitted('select-history')).toBeTruthy()
      expect(wrapper.emitted('select-history')[0][0]).toMatchObject({
        keyword: 'Vue 3',
        tags: ['vue'],
        difficulty: 'intermediate',
        category: 'frontend'
      })
    })
  })

  describe('人気タグ機能', () => {
    beforeEach(() => {
      wrapper = mount(SearchSuggestions, {
        props: {
          modelValue: '',
          visible: true,
          popularTags: ['Vue', 'React', 'TypeScript', 'JavaScript', 'CSS']
        }
      })
    })

    it('人気タグが表示されること', async () => {
      await nextTick()

      const popularTags = wrapper.findAll('[data-testid="popular-tag"]')
      expect(popularTags).toHaveLength(5)
    })

    it('人気タグをクリックした時にselect-tagイベントが発火されること', async () => {
      await nextTick()

      const popularTag = wrapper.find('[data-testid="popular-tag"]')
      await popularTag.trigger('mousedown')

      expect(wrapper.emitted('select-tag')).toBeTruthy()
      expect(wrapper.emitted('select-tag')[0]).toEqual(['Vue'])
    })
  })

  describe('キーボードナビゲーション', () => {
    beforeEach(() => {
      wrapper = mount(SearchSuggestions, {
        props: {
          modelValue: 'vue',
          visible: true
        }
      })
    })

    it('ArrowDownキーで次の候補にフォーカスが移ること', async () => {
      await nextTick()

      const dropdown = wrapper.find('[data-testid="suggestions-dropdown"]')
      await dropdown.trigger('keydown', { key: 'ArrowDown' })

      expect(wrapper.vm.selectedIndex).toBe(0)
      expect(dropdown.attributes('aria-activedescendant')).toBe(`${dropdown.attributes('id')}-option-0`)
      expect(wrapper.find(`#${dropdown.attributes('id')}-option-0`).attributes('aria-selected')).toBe('true')
    })

    it('ArrowUpキーで前の候補にフォーカスが移ること', async () => {
      await nextTick()

      wrapper.vm.selectedIndex = 1
      await nextTick()

      const dropdown = wrapper.find('[data-testid="suggestions-dropdown"]')
      await dropdown.trigger('keydown', { key: 'ArrowUp' })

      expect(wrapper.vm.selectedIndex).toBe(0)
      expect(dropdown.attributes('aria-activedescendant')).toBe(`${dropdown.attributes('id')}-option-0`)
    })

    it('Enterキーで選択されている候補が選択されること', async () => {
      await nextTick()

      wrapper.vm.selectedIndex = 0
      await nextTick()

      const dropdown = wrapper.find('[data-testid="suggestions-dropdown"]')
      await dropdown.trigger('keydown', { key: 'Enter' })

      expect(wrapper.emitted('select-keyword')).toBeTruthy()
      expect(wrapper.emitted('select-keyword')[0]).toEqual(['Vue'])
    })

    it('Escapeキーでドロップダウンが閉じられること', async () => {
      await nextTick()

      const dropdown = wrapper.find('[data-testid="suggestions-dropdown"]')
      await dropdown.trigger('keydown', { key: 'Escape' })

      expect(wrapper.emitted('close')).toBeTruthy()
    })

    it('選択インデックスが範囲外になった場合に適切に調整されること', async () => {
      await nextTick()

      // 最大インデックスを超えた場合
      wrapper.vm.selectedIndex = 10
      await wrapper.vm.adjustSelectedIndex()
      expect(wrapper.vm.selectedIndex).toBe(5) // キーワード3 + タグ3 - 1

      // 未選択状態は維持され、候補を勝手に選ばない
      wrapper.vm.selectedIndex = -1
      await wrapper.vm.adjustSelectedIndex()
      expect(wrapper.vm.selectedIndex).toBe(-1)
    })
  })

  describe('デバウンス機能', () => {
    beforeEach(() => {
      vi.useFakeTimers()
      wrapper = mount(SearchSuggestions, {
        props: {
          modelValue: '',
          visible: true,
          debounceTime: 300
        }
      })
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('入力変更時にデバウンス処理が適用されること', async () => {
      mockGetSuggestions.mockClear()

      await wrapper.setProps({ modelValue: 'v' })
      expect(mockGetSuggestions).not.toHaveBeenCalled()

      vi.advanceTimersByTime(150)
      expect(mockGetSuggestions).not.toHaveBeenCalled()

      vi.advanceTimersByTime(200)
      expect(mockGetSuggestions).toHaveBeenCalledWith('v')
    })

    it('短時間での連続入力時に最後の入力のみが処理されること', async () => {
      mockGetSuggestions.mockClear()

      await wrapper.setProps({ modelValue: 'v' })
      vi.advanceTimersByTime(100)
      await wrapper.setProps({ modelValue: 'vu' })
      vi.advanceTimersByTime(100)
      await wrapper.setProps({ modelValue: 'vue' })
      vi.advanceTimersByTime(300)

      expect(mockGetSuggestions).toHaveBeenCalledTimes(1)
      expect(mockGetSuggestions).toHaveBeenCalledWith('vue')
    })
  })

  describe('レスポンシブデザイン', () => {
    it('モバイル向けのクラスが適用されること', () => {
      wrapper = mount(SearchSuggestions, {
        props: {
          modelValue: 'test',
          visible: true,
          isMobile: true
        }
      })

      const dropdown = wrapper.find('[data-testid="suggestions-dropdown"]')
      expect(dropdown.classes()).toContain('mobile')
    })

    it('デスクトップ向けのクラスが適用されること', () => {
      wrapper = mount(SearchSuggestions, {
        props: {
          modelValue: 'test',
          visible: true,
          isMobile: false
        }
      })

      const dropdown = wrapper.find('[data-testid="suggestions-dropdown"]')
      expect(dropdown.classes()).not.toContain('mobile')
    })
  })

  describe('エラーハンドリング', () => {
    it('getSuggestionsでエラーが発生した場合、コンポーネントがクラッシュしないこと', async () => {
      mockGetSuggestions.mockImplementation(() => {
        throw new Error('Test error')
      })

      wrapper = mount(SearchSuggestions, {
        props: {
          modelValue: 'test',
          visible: true
        }
      })

      await nextTick()
      expect(wrapper.exists()).toBe(true)
    })

    it('getSearchHistoryでエラーが発生した場合、コンポーネントがクラッシュしないこと', async () => {
      mockGetSearchHistory.mockImplementation(() => {
        throw new Error('Test error')
      })

      wrapper = mount(SearchSuggestions, {
        props: {
          modelValue: '',
          visible: true,
          showHistory: true
        }
      })

      await nextTick()
      expect(wrapper.exists()).toBe(true)
    })
  })

  describe('空の状態', () => {
    beforeEach(() => {
      mockGetSuggestions.mockReturnValue({
        keywords: [],
        tags: []
      })
      mockGetSearchHistory.mockReturnValue([])
    })

    it('候補が空の場合、適切なメッセージが表示されること', () => {
      wrapper = mount(SearchSuggestions, {
        props: {
          modelValue: 'nonexistent',
          visible: true
        }
      })

      const noResults = wrapper.find('[data-testid="no-suggestions"]')
      expect(noResults.exists()).toBe(true)
      expect(noResults.text()).toContain('候補が見つかりませんでした')
    })

    it('検索履歴が空の場合、適切なメッセージが表示されること', () => {
      wrapper = mount(SearchSuggestions, {
        props: {
          modelValue: '',
          visible: true,
          showHistory: true
        }
      })

      const noHistory = wrapper.find('[data-testid="no-history"]')
      expect(noHistory.exists()).toBe(true)
      expect(noHistory.text()).toContain('検索履歴がありません')
    })
  })

  describe('プロパティのバリデーション', () => {
    it('必須プロパティが不足している場合、警告が表示されること', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      
      mount(SearchSuggestions, {
        props: {
          // modelValueとvisibleが不足
        } as any
      })

      expect(consoleSpy).toHaveBeenCalled()
      consoleSpy.mockRestore()
    })

    it('不正な型のプロパティが渡された場合、警告が表示されること', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      
      mount(SearchSuggestions, {
        props: {
          modelValue: 123 as any, // 文字列であるべき
          visible: 'true' as any // ブール値であるべき
        }
      })

      expect(consoleSpy).toHaveBeenCalled()
      consoleSpy.mockRestore()
    })
  })
})
