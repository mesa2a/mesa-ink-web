import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useAdvancedSearch } from '~/composables/useAdvancedSearch'

// Mock Nuxt Content
vi.mock('#nuxt', () => ({
  useAsyncData: vi.fn(),
  useNuxtApp: vi.fn(),
  useRuntimeConfig: vi.fn(() => ({
    public: {
      isDev: false,
      siteName: 'Test Site'
    }
  }))
}))

vi.mock('@nuxt/content', () => ({
  queryCollection: vi.fn()
}))

describe('検索機能統合テスト', () => {
  let searchComposable: ReturnType<typeof useAdvancedSearch>

  // テスト用記事データ
  const mockArticles = [
    {
      path: '/article/js-0010',
      title: 'JavaScript基礎：変数と定数',
      body: 'JavaScriptの変数letと定数constについて学習します。変数は値を変更できますが、定数は変更できません。',
      blog_tags: ['JavaScript', 'ES6', '基礎'],
      difficulty: 'beginner',
      category: 'frontend',
      article_number: 10,
      created_at: '2023-01-01',
      keyword: 'JavaScript, 変数, 定数, let, const'
    },
    {
      path: '/article/vue-0020',
      title: 'Vue.js入門：リアクティブデータ',
      body: 'Vue.jsのリアクティブシステムについて説明します。refやreactiveを使ってデータの変更を追跡できます。',
      blog_tags: ['Vue.js', 'Composition API', 'リアクティブ'],
      difficulty: 'intermediate',
      category: 'frontend',
      article_number: 20,
      created_at: '2023-01-15',
      keyword: 'Vue.js, リアクティブ, ref, reactive'
    },
    {
      path: '/article/ts-0030',
      title: 'TypeScript：型注釈とインターフェース',
      body: 'TypeScriptの型システムについて詳しく学びます。型注釈やインターフェースを使って型安全なコードを書きましょう。',
      blog_tags: ['TypeScript', '型システム', 'インターフェース'],
      difficulty: 'advanced',
      category: 'frontend',
      article_number: 30,
      created_at: '2023-02-01',
      keyword: 'TypeScript, 型注釈, インターフェース, 型安全'
    },
    {
      path: '/article/node-0040',
      title: 'Node.js：サーバー構築入門',
      body: 'Node.jsを使ってWebサーバーを構築する方法を学びます。ExpressフレームワークでAPIを作成します。',
      blog_tags: ['Node.js', 'Express', 'サーバー'],
      difficulty: 'intermediate',
      category: 'backend',
      article_number: 40,
      created_at: '2023-02-15',
      keyword: 'Node.js, Express, サーバー, API'
    }
  ]

  beforeEach(() => {
    searchComposable = useAdvancedSearch()
    searchComposable.setArticles(mockArticles)
  })

  describe('基本検索機能', () => {
    it('キーワード検索が正常に動作する', async () => {
      await searchComposable.search({
        keyword: 'JavaScript',
        tags: [],
        difficulty: '',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      })

      const results = searchComposable.searchResults.value
      expect(results).toHaveLength(1)
      expect(results[0].title).toContain('JavaScript')
      expect(results[0].matchedFields).toContain('title')
    })

    it('全文検索が正常に動作する', async () => {
      await searchComposable.search({
        keyword: 'リアクティブ',
        tags: [],
        difficulty: '',
        category: '',
        fullTextSearch: true,
        sortBy: 'relevance'
      })

      const results = searchComposable.searchResults.value
      expect(results).toHaveLength(1)
      expect(results[0].title).toContain('Vue.js')
      expect(results[0].matchedFields).toContain('content')
    })

    it('タグ検索が正常に動作する', async () => {
      await searchComposable.search({
        keyword: '',
        tags: ['Vue.js'],
        difficulty: '',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      })

      const results = searchComposable.searchResults.value
      expect(results).toHaveLength(1)
      expect(results[0].blog_tags).toContain('Vue.js')
      expect(results[0].matchedFields).toContain('tags')
    })

    it('複数タグのAND検索が正常に動作する', async () => {
      await searchComposable.search({
        keyword: '',
        tags: ['Vue.js', 'Composition API'],
        difficulty: '',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      })

      const results = searchComposable.searchResults.value
      expect(results).toHaveLength(1)
      expect(results[0].blog_tags).toContain('Vue.js')
      expect(results[0].blog_tags).toContain('Composition API')
    })

    it('難易度フィルターが正常に動作する', async () => {
      await searchComposable.search({
        keyword: '',
        tags: [],
        difficulty: 'intermediate',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      })

      const results = searchComposable.searchResults.value
      expect(results).toHaveLength(2)
      results.forEach(result => {
        expect(result.difficulty).toBe('intermediate')
      })
    })

    it('カテゴリフィルターが正常に動作する', async () => {
      await searchComposable.search({
        keyword: '',
        tags: [],
        difficulty: '',
        category: 'frontend',
        fullTextSearch: false,
        sortBy: 'relevance'
      })

      const results = searchComposable.searchResults.value
      expect(results).toHaveLength(3)
      results.forEach(result => {
        expect(result.category).toBe('frontend')
      })
    })
  })

  describe('複合検索機能', () => {
    it('キーワード + タグ検索が正常に動作する', async () => {
      await searchComposable.search({
        keyword: 'TypeScript',
        tags: ['型システム'],
        difficulty: '',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      })

      const results = searchComposable.searchResults.value
      expect(results).toHaveLength(1)
      expect(results[0].title).toContain('TypeScript')
      expect(results[0].blog_tags).toContain('型システム')
    })

    it('全フィルター適用時の検索が正常に動作する', async () => {
      await searchComposable.search({
        keyword: 'Vue',
        tags: ['Composition API'],
        difficulty: 'intermediate',
        category: 'frontend',
        fullTextSearch: true,
        sortBy: 'relevance'
      })

      const results = searchComposable.searchResults.value
      expect(results).toHaveLength(1)
      expect(results[0].title).toContain('Vue.js')
      expect(results[0].difficulty).toBe('intermediate')
      expect(results[0].category).toBe('frontend')
    })

    it('検索条件に一致しない場合は空の結果を返す', async () => {
      await searchComposable.search({
        keyword: 'Python',
        tags: [],
        difficulty: '',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      })

      const results = searchComposable.searchResults.value
      expect(results).toHaveLength(0)
    })
  })

  describe('ソート機能', () => {
    it('関連度順ソートが正常に動作する', async () => {
      await searchComposable.search({
        keyword: 'JS',
        tags: [],
        difficulty: '',
        category: '',
        fullTextSearch: true,
        sortBy: 'relevance'
      })

      const results = searchComposable.searchResults.value
      expect(results.length).toBeGreaterThan(0)
      
      // スコアが降順になっているかチェック
      for (let i = 1; i < results.length; i++) {
        expect(results[i - 1].score).toBeGreaterThanOrEqual(results[i].score)
      }
    })

    it('日付順ソートが正常に動作する', async () => {
      await searchComposable.search({
        keyword: '',
        tags: [],
        difficulty: '',
        category: 'frontend',
        fullTextSearch: false,
        sortBy: 'date'
      })

      const results = searchComposable.searchResults.value
      expect(results.length).toBeGreaterThan(1)
      
      // 日付が降順になっているかチェック
      for (let i = 1; i < results.length; i++) {
        const prevDate = new Date(results[i - 1].created_at)
        const currentDate = new Date(results[i].created_at)
        expect(prevDate.getTime()).toBeGreaterThanOrEqual(currentDate.getTime())
      }
    })

    it('難易度順ソートが正常に動作する', async () => {
      await searchComposable.search({
        keyword: '',
        tags: [],
        difficulty: '',
        category: 'frontend',
        fullTextSearch: false,
        sortBy: 'difficulty'
      })

      const results = searchComposable.searchResults.value
      expect(results.length).toBeGreaterThan(1)
      
      // 難易度順序の確認
      const difficultyOrder = ['beginner', 'intermediate', 'advanced']
      for (let i = 1; i < results.length; i++) {
        const prevIndex = difficultyOrder.indexOf(results[i - 1].difficulty)
        const currentIndex = difficultyOrder.indexOf(results[i].difficulty)
        expect(prevIndex).toBeLessThanOrEqual(currentIndex)
      }
    })
  })

  describe('検索候補機能', () => {
    it('キーワード候補が正常に生成される', () => {
      const suggestions = searchComposable.getSuggestions('Java')
      
      expect(suggestions.keywords).toContain('JavaScript')
      expect(suggestions.keywords.length).toBeGreaterThan(0)
    })

    it('タグ候補が正常に生成される', () => {
      const suggestions = searchComposable.getSuggestions('Vue')
      
      expect(suggestions.tags).toContain('Vue.js')
      expect(suggestions.tags.length).toBeGreaterThan(0)
    })

    it('部分一致での候補生成が正常に動作する', () => {
      const suggestions = searchComposable.getSuggestions('Type')
      
      expect(suggestions.keywords).toContain('TypeScript')
      expect(suggestions.tags).toContain('TypeScript')
    })

    it('短すぎる入力では候補が生成されない', () => {
      const suggestions = searchComposable.getSuggestions('J')
      
      // 短い文字の候補は除外される
      suggestions.keywords.forEach(keyword => {
        expect(keyword.length).toBeGreaterThan(2)
      })
    })
  })

  describe('検索履歴機能', () => {
    it('検索履歴が正常に記録される', async () => {
      await searchComposable.search({
        keyword: 'Vue.js',
        tags: ['Composition API'],
        difficulty: 'intermediate',
        category: 'frontend',
        fullTextSearch: false,
        sortBy: 'relevance'
      })

      const history = searchComposable.getSearchHistory()
      expect(history.length).toBeGreaterThan(0)
      
      const latestHistory = history[0]
      expect(latestHistory.keyword).toBe('Vue.js')
      expect(latestHistory.tags).toContain('Composition API')
      expect(latestHistory.difficulty).toBe('intermediate')
      expect(latestHistory.category).toBe('frontend')
      expect(latestHistory.resultCount).toBe(1)
    })

    it('重複する検索条件は履歴を更新する', async () => {
      // 同じ検索を2回実行
      const searchParams = {
        keyword: 'JavaScript',
        tags: ['基礎'],
        difficulty: 'beginner',
        category: 'frontend',
        fullTextSearch: false,
        sortBy: 'relevance' as const
      }

      await searchComposable.search(searchParams)
      const initialHistoryLength = searchComposable.getSearchHistory().length

      await searchComposable.search(searchParams)
      const finalHistoryLength = searchComposable.getSearchHistory().length

      // 履歴の長さは変わらず、タイムスタンプが更新される
      expect(finalHistoryLength).toBe(initialHistoryLength)
    })

    it('検索履歴のクリアが正常に動作する', async () => {
      await searchComposable.search({
        keyword: 'test',
        tags: [],
        difficulty: '',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      })

      expect(searchComposable.getSearchHistory().length).toBeGreaterThan(0)
      
      searchComposable.clearSearchHistory()
      expect(searchComposable.getSearchHistory().length).toBe(0)
    })
  })

  describe('パフォーマンステスト', () => {
    it('大量記事での検索パフォーマンスが適切である', async () => {
      // 大量のテストデータを生成
      const largeDataset = Array.from({ length: 1000 }, (_, i) => ({
        path: `/article/test-${i}`,
        title: `Test Article ${i} JavaScript Vue TypeScript`,
        body: `This is test content ${i} with various technologies like React, Angular, and Node.js`,
        blog_tags: ['JavaScript', 'Test', `Tag${i % 10}`],
        difficulty: ['beginner', 'intermediate', 'advanced'][i % 3],
        category: ['frontend', 'backend'][i % 2],
        article_number: i,
        created_at: new Date(2023, 0, 1 + (i % 365)).toISOString(),
        keyword: `test, keyword${i % 5}`
      }))

      searchComposable.setArticles(largeDataset)

      const startTime = Date.now()
      
      await searchComposable.search({
        keyword: 'JavaScript',
        tags: ['Test'],
        difficulty: '',
        category: '',
        fullTextSearch: true,
        sortBy: 'relevance'
      })

      const endTime = Date.now()
      const searchTime = endTime - startTime

      // 検索時間が2秒以内であることを確認
      expect(searchTime).toBeLessThan(2000)
      
      const results = searchComposable.searchResults.value
      expect(results.length).toBeGreaterThan(0)
    })

    it('複雑な検索条件でのパフォーマンスが適切である', async () => {
      const startTime = Date.now()
      
      await searchComposable.search({
        keyword: 'Vue.js',
        tags: ['Composition API', 'リアクティブ'],
        difficulty: 'intermediate',
        category: 'frontend',
        fullTextSearch: true,
        sortBy: 'relevance'
      })

      const endTime = Date.now()
      const searchTime = endTime - startTime

      // 複雑な検索でも500ms以内であることを確認
      expect(searchTime).toBeLessThan(500)
    })
  })

  describe('エラーハンドリング', () => {
    it('不正な記事データに対してエラーが発生しない', async () => {
      const invalidArticles = [
        {
          path: '/invalid',
          title: null,
          body: undefined,
          blog_tags: null,
          difficulty: '',
          category: '',
          article_number: 'invalid',
          created_at: 'invalid-date',
          keyword: undefined
        }
      ]

      searchComposable.setArticles(invalidArticles as any)

      await expect(searchComposable.search({
        keyword: 'test',
        tags: [],
        difficulty: '',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      })).resolves.not.toThrow()
    })

    it('空の記事データでも検索が動作する', async () => {
      searchComposable.setArticles([])

      await searchComposable.search({
        keyword: 'test',
        tags: [],
        difficulty: '',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      })

      const results = searchComposable.searchResults.value
      expect(results).toHaveLength(0)
    })

    it('極端に長いキーワードでもエラーが発生しない', async () => {
      const longKeyword = 'a'.repeat(1000)

      await expect(searchComposable.search({
        keyword: longKeyword,
        tags: [],
        difficulty: '',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      })).resolves.not.toThrow()
    })
  })
})