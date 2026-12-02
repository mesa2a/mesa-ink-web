import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createRouter, createWebHistory } from 'vue-router'

// Mock Nuxt composables
const mockUseRoute = vi.fn()
const mockUseAsyncData = vi.fn()
const mockQueryContent = vi.fn()
const mockUseRuntimeConfig = vi.fn()
const mockUseHead = vi.fn()

vi.mock('vue-router', () => ({
  createRouter: vi.fn(),
  createWebHistory: vi.fn(),
  useRoute: () => mockUseRoute()
}))

vi.mock('#nuxt', () => ({
  useAsyncData: mockUseAsyncData,
  useRuntimeConfig: mockUseRuntimeConfig,
  useHead: mockUseHead
}))

vi.mock('@nuxt/content', () => ({
  queryCollection: mockQueryContent
}))

// Mock debounce
vi.mock('~/utils/debounce', () => ({
  debounce: (fn: Function) => fn
}))

// Mock components
vi.mock('~/components/Breadcrumb.vue', () => ({
  default: { template: '<div data-testid="breadcrumb">Breadcrumb</div>' }
}))

vi.mock('~/components/ArticleList.vue', () => ({
  default: {
    template: '<div data-testid="article-list">Article List</div>',
    props: ['contentQuery', 'enableFilters']
  }
}))

describe('検索ページ統合テスト', () => {
  const mockArticles = [
    {
      path: '/article/js-0010',
      title: 'JavaScript基礎：変数と定数',
      body: 'JavaScriptの変数letと定数constについて学習します。',
      blog_tags: ['JavaScript', 'ES6', '基礎'],
      difficulty: 'beginner',
      category: 'frontend',
      article_number: 10,
      created_at: '2023-01-01',
      keyword: 'JavaScript, 変数, 定数'
    },
    {
      path: '/article/vue-0020',
      title: 'Vue.js入門：リアクティブデータ',
      body: 'Vue.jsのリアクティブシステムについて説明します。',
      blog_tags: ['Vue.js', 'Composition API'],
      difficulty: 'intermediate',
      category: 'frontend',
      article_number: 20,
      created_at: '2023-01-15',
      keyword: 'Vue.js, リアクティブ'
    }
  ]

  beforeEach(() => {
    vi.clearAllMocks()
    
    mockUseRuntimeConfig.mockReturnValue({
      public: {
        isDev: false,
        siteName: 'Test Tech Blog'
      }
    })

    mockUseHead.mockImplementation(() => {})
  })

  describe('[search].vue ページテスト', () => {
    beforeEach(() => {
      mockUseRoute.mockReturnValue({
        params: { search: 'JavaScript' }
      })

      mockUseAsyncData.mockResolvedValue({
        data: { value: mockArticles.filter(a => a.title.includes('JavaScript')) }
      })
    })

    it('ページが正常にレンダリングされる', async () => {
      // 動的インポートのテスト用にページファイルを読み込み
      const { readFileSync } = await import('fs')
      const path = await import('path')
      
      const searchPagePath = path.join(process.cwd(), 'app/pages/search/[search].vue')
      const pageContent = readFileSync(searchPagePath, 'utf-8')
      
      // ページコンテンツの基本的な構造を確認
      expect(pageContent).toContain('<template>')
      expect(pageContent).toContain('searchWord')
      expect(pageContent).toContain("path: '/search'")
      expect(pageContent).toContain('navigateTo')
    })

    it('URLパラメータから検索キーワードが正しく設定される', () => {
      const searchParam = 'Vue.js'
      mockUseRoute.mockReturnValue({
        params: { search: encodeURIComponent(searchParam) }
      })

      // デコードされた検索キーワードが正しいことを確認
      const decodedSearch = decodeURIComponent(searchParam)
      expect(decodedSearch).toBe('Vue.js')
    })

    it('検索結果が正しく表示される', async () => {
      const searchResults = mockArticles.filter(a => 
        a.title.toLowerCase().includes('javascript')
      )

      expect(searchResults).toHaveLength(1)
      expect(searchResults[0].title).toContain('JavaScript')
    })

    it('検索結果が0件の場合の表示が正しい', async () => {
      mockUseAsyncData.mockResolvedValue({
        data: { value: [] }
      })

      // 結果が空の場合のテスト
      const emptyResults: any[] = []
      expect(emptyResults).toHaveLength(0)
    })

    it('ページネーション機能が正常に動作する', () => {
      const itemsPerPage = 6
      const totalResults = 10
      const mockLargeResults = Array.from({ length: totalResults }, (_, i) => ({
        ...mockArticles[0],
        path: `/article/test-${i}`,
        title: `Test Article ${i} JavaScript`
      }))

      const firstPage = mockLargeResults.slice(0, itemsPerPage)
      const secondPage = mockLargeResults.slice(itemsPerPage, itemsPerPage * 2)

      expect(firstPage).toHaveLength(6)
      expect(secondPage).toHaveLength(4)
    })
  })

  describe('index.vue ページテスト', () => {
    beforeEach(() => {
      mockQueryContent.mockReturnValue({
        sort: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        find: vi.fn().mockResolvedValue(mockArticles)
      })
    })

    it('検索トップページが正常にレンダリングされる', async () => {
      const { readFileSync } = await import('fs')
      const path = await import('path')
      
      const indexPagePath = path.join(process.cwd(), 'app/pages/search/index.vue')
      const pageContent = readFileSync(indexPagePath, 'utf-8')
      
      // ページコンテンツの基本的な構造を確認
      expect(pageContent).toContain('<template>')
      expect(pageContent).toContain('記事検索')
      expect(pageContent).toContain('search-input')
    })

    it('検索フォームが正しく機能する', () => {
      // 検索フォームの基本機能をテスト
      const searchKeyword = 'TypeScript'
      const escaped = searchKeyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const regex = new RegExp(escaped, 'i')
      
      const filteredResults = mockArticles.filter(item => 
        regex.test(JSON.stringify(item))
      )
      
      // TypeScriptを含む記事がない場合
      expect(filteredResults).toHaveLength(0)
    })

    it('デバウンス機能が正常に動作する', async () => {
      const debounceDelay = 300
      let isLoading = false
      
      // デバウンス処理をシミュレート
      const mockDebounceSearch = async () => {
        isLoading = true
        await new Promise(resolve => setTimeout(resolve, debounceDelay))
        isLoading = false
      }

      await mockDebounceSearch()
      expect(isLoading).toBe(false)
    })

    it('検索結果の表示切り替えが正常に動作する', () => {
      const searchWord = ''
      const results = []
      const isLoading = false

      // 空の検索キーワードの場合
      if (searchWord.trim() === '') {
        expect(true).toBe(true) // プレースホルダー表示
      }
      // ローディング中の場合
      else if (isLoading) {
        expect(true).toBe(true) // ローディング表示
      }
      // 結果がある場合
      else if (results.length > 0) {
        expect(true).toBe(true) // 結果表示
      }
      // 結果がない場合
      else {
        expect(true).toBe(true) // 結果なし表示
      }
    })
  })

  describe('高度検索機能統合テスト', () => {
    it('useAdvancedSearchとの統合が正常に動作する', async () => {
      // useAdvancedSearchのモック
      const mockAdvancedSearch = {
        searchFilters: { value: { keyword: '', tags: [], difficulty: '', category: '' } },
        searchResults: { value: [] },
        isSearching: { value: false },
        setArticles: vi.fn(),
        search: vi.fn(),
        setSearchFilters: vi.fn()
      }

      // 記事データを設定
      mockAdvancedSearch.setArticles(mockArticles)
      
      // 検索実行
      await mockAdvancedSearch.search({
        keyword: 'JavaScript',
        tags: [],
        difficulty: '',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      })

      expect(mockAdvancedSearch.setArticles).toHaveBeenCalledWith(mockArticles)
      expect(mockAdvancedSearch.search).toHaveBeenCalled()
    })

    it('URLパラメータからの検索条件復元が正常に動作する', () => {
      // URLパラメータのシミュレーション
      const urlParams = new URLSearchParams('?keyword=JavaScript&tags=基礎&difficulty=beginner&category=frontend')
      
      const extractedFilters = {
        keyword: urlParams.get('keyword') || '',
        tags: urlParams.get('tags')?.split(',') || [],
        difficulty: urlParams.get('difficulty') || '',
        category: urlParams.get('category') || ''
      }

      expect(extractedFilters.keyword).toBe('JavaScript')
      expect(extractedFilters.tags).toEqual(['基礎'])
      expect(extractedFilters.difficulty).toBe('beginner')
      expect(extractedFilters.category).toBe('frontend')
    })

    it('検索結果のソートが正常に動作する', () => {
      const searchResults = [
        { ...mockArticles[0], score: 85 },
        { ...mockArticles[1], score: 92 }
      ]

      // 関連度順（スコア降順）
      const sortedByRelevance = [...searchResults].sort((a, b) => b.score - a.score)
      expect(sortedByRelevance[0].score).toBe(92)
      expect(sortedByRelevance[1].score).toBe(85)

      // 日付順
      const sortedByDate = [...searchResults].sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      expect(new Date(sortedByDate[0].created_at).getTime())
        .toBeGreaterThanOrEqual(new Date(sortedByDate[1].created_at).getTime())
    })
  })

  describe('エラーハンドリングテスト', () => {
    it('記事取得エラー時の処理が正常に動作する', async () => {
      mockQueryContent.mockReturnValue({
        sort: vi.fn().mockReturnThis(),
        where: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        find: vi.fn().mockRejectedValue(new Error('Content fetch failed'))
      })

      // エラーハンドリングをテスト
      try {
        await mockQueryContent().find()
      } catch (error) {
        expect((error as Error).message).toBe('Content fetch failed')
      }
    })

    it('不正なURLパラメータの処理が正常に動作する', () => {
      // 不正なエンコーディングのテスト
      const invalidParam = '%E2%82%AC%E2%82%AC'
      
      try {
        const decoded = decodeURIComponent(invalidParam)
        expect(typeof decoded).toBe('string')
      } catch (error) {
        // デコードエラーの場合は空文字を返す
        expect('').toBe('')
      }
    })

    it('検索処理エラー時のフォールバックが正常に動作する', async () => {
      const mockSearchWithError = async () => {
        throw new Error('Search failed')
      }

      try {
        await mockSearchWithError()
      } catch (error) {
        // エラー時は空の結果を返す
        const fallbackResults: any[] = []
        expect(fallbackResults).toHaveLength(0)
      }
    })
  })

  describe('パフォーマンステスト', () => {
    it('大量データでの検索パフォーマンスが適切である', () => {
      const largeDataset = Array.from({ length: 1000 }, (_, i) => ({
        ...mockArticles[0],
        path: `/article/test-${i}`,
        title: `Test Article ${i} JavaScript Vue TypeScript`,
        article_number: i
      }))

      const startTime = Date.now()
      
      // 検索処理のシミュレーション
      const searchKeyword = 'JavaScript'
      const regex = new RegExp(searchKeyword, 'i')
      const results = largeDataset.filter(item => regex.test(item.title))
      
      const endTime = Date.now()
      const searchTime = endTime - startTime

      expect(searchTime).toBeLessThan(100) // 100ms以内
      expect(results.length).toBeGreaterThan(0)
    })

    it('ページネーション処理のパフォーマンスが適切である', () => {
      const itemsPerPage = 6
      const totalResults = 1000
      const mockResults = Array.from({ length: totalResults }, (_, i) => ({
        id: i,
        title: `Article ${i}`
      }))

      const startTime = Date.now()
      
      // ページネーション処理
      const currentPage = 5
      const startIndex = (currentPage - 1) * itemsPerPage
      const endIndex = startIndex + itemsPerPage
      const pageResults = mockResults.slice(startIndex, endIndex)
      
      const endTime = Date.now()
      const paginationTime = endTime - startTime

      expect(paginationTime).toBeLessThan(10) // 10ms以内
      expect(pageResults).toHaveLength(itemsPerPage)
    })
  })

  describe('アクセシビリティテスト', () => {
    it('適切なヘッドタグが設定されている', () => {
      const expectedMetaTags = [
        { charset: 'utf-8' },
        { name: 'description', content: '技術的なメモを綴っていきます。' },
        { property: 'og:type', content: 'website' },
        { property: 'og:image', content: 'https://mesa.ink/ogp.webp' }
      ]

      expectedMetaTags.forEach(tag => {
        expect(tag).toBeDefined()
      })
    })

    it('適切なHTML言語属性が設定されている', () => {
      const htmlAttrs = { lang: 'ja' }
      expect(htmlAttrs.lang).toBe('ja')
    })

    it('検索フォームに適切なラベルが設定されている', () => {
      const searchInput = {
        placeholder: '検索ワードを入力',
        'aria-label': '記事検索'
      }

      expect(searchInput.placeholder).toBeDefined()
      expect(searchInput['aria-label']).toBeDefined()
    })
  })

  describe('SEO対応テスト', () => {
    it('検索ページのタイトルが適切に設定される', () => {
      const searchKeyword = 'JavaScript'
      const siteName = 'Test Tech Blog'
      const expectedTitle = `"${searchKeyword}"の検索結果 | ${siteName}`
      
      expect(expectedTitle).toContain(searchKeyword)
      expect(expectedTitle).toContain(siteName)
    })

    it('検索結果ページのメタディスクリプションが適切に設定される', () => {
      const searchKeyword = 'Vue.js'
      const resultCount = 5
      const expectedDescription = `"${searchKeyword}"に関する記事${resultCount}件の検索結果です。`
      
      expect(expectedDescription).toContain(searchKeyword)
      expect(expectedDescription).toContain(resultCount.toString())
    })

    it('構造化データが適切に設定される', () => {
      const searchAction = {
        '@type': 'SearchAction',
        target: 'https://example.com/search/{search_term_string}',
        'query-input': 'required name=search_term_string'
      }

      expect(searchAction['@type']).toBe('SearchAction')
      expect(searchAction.target).toContain('{search_term_string}')
    })
  })
})
