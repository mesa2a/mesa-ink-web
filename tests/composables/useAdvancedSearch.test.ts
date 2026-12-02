import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useAdvancedSearch } from '~/composables/useAdvancedSearch'

// モックデータ
const mockArticles = [
  {
    path: '/article/htmlv2/html-0010',
    title: 'HTML基礎講座第1回',
    body: 'HTMLの基本的な構造について学びます。タグの使い方や要素の概念を理解しましょう。',
    blog_tags: ['HTML', '基礎', '初心者'],
    difficulty: 'beginner',
    category: 'htmlv2',
    article_number: 1.01,
    created_at: '2024-01-01',
    keyword: 'HTML,基礎,タグ'
  },
  {
    path: '/article/css_basic/css-0010',
    title: 'CSS基礎講座第1回',
    body: 'CSSでスタイリングの基本を学びます。セレクタやプロパティの使い方を覚えましょう。',
    blog_tags: ['CSS', '基礎', 'スタイル'],
    difficulty: 'beginner',
    category: 'css_basic',
    article_number: 2.01,
    created_at: '2024-01-02',
    keyword: 'CSS,基礎,スタイル'
  },
  {
    path: '/article/JavaScriptLap1/js-0010',
    title: 'JavaScript入門第1回',
    body: 'JavaScriptプログラミングの基礎を学びます。変数や関数の概念を理解しましょう。',
    blog_tags: ['JavaScript', '基礎', 'プログラミング'],
    difficulty: 'intermediate',
    category: 'JavaScriptLap1',
    article_number: 3.01,
    created_at: '2024-01-03',
    keyword: 'JavaScript,基礎,プログラミング'
  },
  {
    path: '/article/TypeScript/ts-0010',
    title: 'TypeScript応用講座',
    body: 'TypeScriptの高度な機能を学びます。型システムやジェネリクスを理解しましょう。',
    blog_tags: ['TypeScript', '応用', '型システム'],
    difficulty: 'advanced',
    category: 'TypeScript',
    article_number: 4.01,
    created_at: '2024-01-04',
    keyword: 'TypeScript,応用,型'
  }
]

describe('useAdvancedSearch', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // ローカルストレージをクリア
    localStorage.clear()
  })

  it('高度な検索機能が正しく初期化されること', () => {
    const { searchFilters, searchResults, isSearching } = useAdvancedSearch()
    
    expect(searchFilters.value).toEqual({
      keyword: '',
      tags: [],
      difficulty: '',
      category: '',
      fullTextSearch: false,
      sortBy: 'relevance'
    })
    expect(searchResults.value).toEqual([])
    expect(isSearching.value).toBe(false)
  })

  it('キーワード検索が正しく動作すること', async () => {
    const { setArticles, search, searchResults } = useAdvancedSearch()
    
    setArticles(mockArticles)
    
    await search({
      keyword: 'HTML',
      tags: [],
      difficulty: '',
      category: '',
      fullTextSearch: false,
      sortBy: 'relevance'
    })
    
    expect(searchResults.value).toHaveLength(1)
    expect(searchResults.value[0].title).toBe('HTML基礎講座第1回')
  })

  it('タグの組み合わせ検索が正しく動作すること', async () => {
    const { setArticles, search, searchResults } = useAdvancedSearch()
    
    setArticles(mockArticles)
    
    // 複数タグでのAND検索
    await search({
      keyword: '',
      tags: ['基礎', 'HTML'],
      difficulty: '',
      category: '',
      fullTextSearch: false,
      sortBy: 'relevance'
    })
    
    expect(searchResults.value).toHaveLength(1)
    expect(searchResults.value[0].title).toBe('HTML基礎講座第1回')
    
    // 「基礎」タグで検索（複数記事がマッチ）
    await search({
      keyword: '',
      tags: ['基礎'],
      difficulty: '',
      category: '',
      fullTextSearch: false,
      sortBy: 'relevance'
    })
    
    expect(searchResults.value).toHaveLength(3)
  })

  it('難易度フィルタが正しく動作すること', async () => {
    const { setArticles, search, searchResults } = useAdvancedSearch()
    
    setArticles(mockArticles)
    
    await search({
      keyword: '',
      tags: [],
      difficulty: 'beginner',
      category: '',
      fullTextSearch: false,
      sortBy: 'relevance'
    })
    
    expect(searchResults.value).toHaveLength(2)
    expect(searchResults.value.every(article => article.difficulty === 'beginner')).toBe(true)
  })

  it('カテゴリフィルタが正しく動作すること', async () => {
    const { setArticles, search, searchResults } = useAdvancedSearch()
    
    setArticles(mockArticles)
    
    await search({
      keyword: '',
      tags: [],
      difficulty: '',
      category: 'htmlv2',
      fullTextSearch: false,
      sortBy: 'relevance'
    })
    
    expect(searchResults.value).toHaveLength(1)
    expect(searchResults.value[0].category).toBe('htmlv2')
  })

  it('全文検索が正しく動作すること', async () => {
    const { setArticles, search, searchResults } = useAdvancedSearch()
    
    setArticles(mockArticles)
    
    // bodyフィールドの内容で検索
    await search({
      keyword: 'セレクタ',
      tags: [],
      difficulty: '',
      category: '',
      fullTextSearch: true,
      sortBy: 'relevance'
    })
    
    expect(searchResults.value).toHaveLength(1)
    expect(searchResults.value[0].title).toBe('CSS基礎講座第1回')
  })

  it('複合検索が正しく動作すること', async () => {
    const { setArticles, search, searchResults } = useAdvancedSearch()
    
    setArticles(mockArticles)
    
    // キーワード + タグ + 難易度の複合検索
    await search({
      keyword: '基礎',
      tags: ['基礎'],
      difficulty: 'beginner',
      category: '',
      fullTextSearch: false,
      sortBy: 'relevance'
    })
    
    expect(searchResults.value).toHaveLength(2)
    expect(searchResults.value.every(article => 
      article.difficulty === 'beginner' && 
      article.blog_tags.includes('基礎')
    )).toBe(true)
  })

  it('検索結果のソート機能が正しく動作すること', async () => {
    const { setArticles, search, searchResults } = useAdvancedSearch()
    
    setArticles(mockArticles)
    
    // 関連度順でソート
    await search({
      keyword: '基礎',
      tags: [],
      difficulty: '',
      category: '',
      fullTextSearch: false,
      sortBy: 'relevance'
    })
    
    const relevanceResults = [...searchResults.value]
    
    // 作成日順でソート
    await search({
      keyword: '基礎',
      tags: [],
      difficulty: '',
      category: '',
      fullTextSearch: false,
      sortBy: 'date'
    })
    
    expect(searchResults.value[0].created_at >= searchResults.value[1].created_at).toBe(true)
    
    // 難易度順でソート
    await search({
      keyword: '基礎',
      tags: [],
      difficulty: '',
      category: '',
      fullTextSearch: false,
      sortBy: 'difficulty'
    })
    
    const difficultyOrder = ['beginner', 'intermediate', 'advanced']
    for (let i = 0; i < searchResults.value.length - 1; i++) {
      const currentIndex = difficultyOrder.indexOf(searchResults.value[i].difficulty)
      const nextIndex = difficultyOrder.indexOf(searchResults.value[i + 1].difficulty)
      expect(currentIndex <= nextIndex).toBe(true)
    }
  })

  it('検索履歴が正しく記録されること', async () => {
    const { setArticles, search, getSearchHistory, clearSearchHistory } = useAdvancedSearch()
    
    setArticles(mockArticles)
    
    await search({
      keyword: 'HTML',
      tags: ['基礎'],
      difficulty: 'beginner',
      category: '',
      fullTextSearch: false,
      sortBy: 'relevance'
    })
    
    const history = getSearchHistory()
    
    expect(history).toHaveLength(1)
    expect(history[0].keyword).toBe('HTML')
    expect(history[0].tags).toEqual(['基礎'])
    expect(history[0].resultCount).toBe(1)
    expect(history[0].timestamp).toBeDefined()
    
    // 履歴クリア
    clearSearchHistory()
    expect(getSearchHistory()).toHaveLength(0)
  })

  it('検索候補が正しく生成されること', () => {
    const { setArticles, getSuggestions } = useAdvancedSearch()
    
    setArticles(mockArticles)
    
    // キーワード候補
    const keywordSuggestions = getSuggestions('H')
    expect(keywordSuggestions.keywords).toContain('HTML')
    
    // タグ候補
    const tagSuggestions = getSuggestions('基')
    expect(tagSuggestions.tags).toContain('基礎')
    
    // 部分一致での候補
    const partialSuggestions = getSuggestions('Script')
    expect(partialSuggestions.keywords).toContain('JavaScript')
    expect(partialSuggestions.keywords).toContain('TypeScript')
  })

  it('検索パフォーマンスの最適化が動作すること', async () => {
    const { setArticles, search, searchResults } = useAdvancedSearch()
    
    // 大量のデータでテスト
    const largeDataset = Array.from({ length: 1000 }, (_, i) => ({
      ...mockArticles[0],
      path: `/article/test/test-${i}`,
      title: `Test Article ${i}`,
      article_number: i
    }))
    
    setArticles(largeDataset)
    
    const startTime = Date.now()
    
    await search({
      keyword: 'Test',
      tags: [],
      difficulty: '',
      category: '',
      fullTextSearch: false,
      sortBy: 'relevance'
    })
    
    const endTime = Date.now()
    const searchTime = endTime - startTime
    
    // 検索時間が合理的な範囲内であることを確認（1秒未満）
    expect(searchTime).toBeLessThan(1000)
    expect(searchResults.value.length).toBeGreaterThan(0)
  })

  it('検索フィルターのリセット機能が正しく動作すること', () => {
    const { searchFilters, setSearchFilters, resetFilters } = useAdvancedSearch()
    
    setSearchFilters({
      keyword: 'test',
      tags: ['HTML', 'CSS'],
      difficulty: 'beginner',
      category: 'htmlv2',
      fullTextSearch: true,
      sortBy: 'date'
    })
    
    expect(searchFilters.value.keyword).toBe('test')
    expect(searchFilters.value.tags).toEqual(['HTML', 'CSS'])
    
    resetFilters()
    
    expect(searchFilters.value).toEqual({
      keyword: '',
      tags: [],
      difficulty: '',
      category: '',
      fullTextSearch: false,
      sortBy: 'relevance'
    })
  })
})