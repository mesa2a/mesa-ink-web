import { ref, computed } from 'vue'
import { useLocalStorage } from './useLocalStorage'

interface SearchFilters {
  keyword: string
  tags: string[]
  difficulty: string
  category: string
  fullTextSearch: boolean
  sortBy: 'relevance' | 'date' | 'difficulty'
}

interface Article {
  path: string
  title: string
  body?: string
  blog_tags: string[]
  difficulty: string
  category: string
  article_number: number
  created_at: string
  keyword: string
}

interface SearchResult extends Article {
  score: number
  matchedFields: string[]
}

interface SearchHistoryItem {
  keyword: string
  tags: string[]
  difficulty: string
  category: string
  resultCount: number
  timestamp: Date
}

// ストレージ用の型（Dateはstring形式で保存）
interface StoredSearchHistoryItem {
  keyword: string
  tags: string[]
  difficulty: string
  category: string
  resultCount: number
  timestamp: string
}

interface SearchSuggestions {
  keywords: string[]
  tags: string[]
}

// 定数定義
const MAX_SEARCH_HISTORY = 50 // 検索履歴の最大保存件数
const MAX_SUGGESTIONS = 10 // 検索候補の最大表示件数
const SEARCH_HISTORY_DEBOUNCE_MS = 300 // 検索履歴保存のデバウンス時間

export const useAdvancedSearch = () => {
  const articles = ref<Article[]>([])
  const searchResults = ref<SearchResult[]>([])
  const isSearching = ref(false)

  // useLocalStorageを使用して検索履歴を管理
  const { data: storedHistory, clear: clearStoredHistory } = useLocalStorage<StoredSearchHistoryItem[]>(
    'advanced-search-history',
    [],
    { debounce: SEARCH_HISTORY_DEBOUNCE_MS }
  )

  // ストレージ形式から内部形式への変換用のヘルパー
  const getSearchHistoryInternal = (): SearchHistoryItem[] => {
    return storedHistory.value.map(item => ({
      ...item,
      timestamp: new Date(item.timestamp)
    }))
  }

  // 内部形式からストレージ形式への変換して保存
  const setSearchHistoryInternal = (history: SearchHistoryItem[]) => {
    storedHistory.value = history.map(item => ({
      ...item,
      timestamp: item.timestamp.toISOString()
    }))
  }

  const searchFilters = ref<SearchFilters>({
    keyword: '',
    tags: [],
    difficulty: '',
    category: '',
    fullTextSearch: false,
    sortBy: 'relevance'
  })

  // 記事データを設定
  const setArticles = (newArticles: Article[]) => {
    articles.value = newArticles
  }

  // 検索フィルターを設定
  const setSearchFilters = (filters: Partial<SearchFilters>) => {
    searchFilters.value = { ...searchFilters.value, ...filters }
  }

  // フィルターをリセット
  const resetFilters = () => {
    searchFilters.value = {
      keyword: '',
      tags: [],
      difficulty: '',
      category: '',
      fullTextSearch: false,
      sortBy: 'relevance'
    }
  }

  // キーワードマッチング（部分一致、大文字小文字無視）
  const matchKeyword = (text: string, keyword: string): number => {
    if (!keyword.trim()) return 0
    if (!text || typeof text !== 'string') return 0
    
    const normalizedText = text.toLowerCase()
    const normalizedKeyword = keyword.toLowerCase()
    
    if (normalizedText.includes(normalizedKeyword)) {
      // 完全一致の場合はスコアが高い
      if (normalizedText === normalizedKeyword) return 100
      
      // 単語の境界での一致
      const wordBoundaryRegex = new RegExp(`\\b${normalizedKeyword}\\b`, 'i')
      if (wordBoundaryRegex.test(text)) return 80
      
      // 部分一致
      return 50
    }
    
    return 0
  }

  // タグマッチング
  const matchTags = (articleTags: string[], searchTags: string[]): number => {
    if (searchTags.length === 0) return 0
    if (!Array.isArray(articleTags)) return 0
    
    const matchCount = searchTags.filter(tag => 
      articleTags.some(articleTag => 
        typeof articleTag === 'string' && typeof tag === 'string' && 
        articleTag.toLowerCase().includes(tag.toLowerCase())
      )
    ).length
    
    return (matchCount / searchTags.length) * 100
  }

  // 難易度マッチング
  const matchDifficulty = (articleDifficulty: string, searchDifficulty: string): number => {
    if (!searchDifficulty) return 0
    return articleDifficulty === searchDifficulty ? 100 : 0
  }

  // カテゴリマッチング
  const matchCategory = (articleCategory: string, searchCategory: string): number => {
    if (!searchCategory) return 0
    return articleCategory === searchCategory ? 100 : 0
  }

  // 関連度スコア計算
  const calculateRelevanceScore = (article: Article, filters: SearchFilters): { score: number; matchedFields: string[] } => {
    let totalScore = 0
    const matchedFields: string[] = []
    const weights = {
      title: 0.4,
      tags: 0.3,
      content: 0.2,
      difficulty: 0.05,
      category: 0.05
    }

    // タイトルマッチング
    const titleScore = matchKeyword(article.title || '', filters.keyword)
    if (titleScore > 0) {
      totalScore += titleScore * weights.title
      matchedFields.push('title')
    }

    // タグマッチング
    const tagScore = matchTags(article.blog_tags, filters.tags)
    if (tagScore > 0) {
      totalScore += tagScore * weights.tags
      matchedFields.push('tags')
    }

    // 全文検索
    if (filters.fullTextSearch && article.body) {
      const contentScore = matchKeyword(article.body || '', filters.keyword)
      if (contentScore > 0) {
        totalScore += contentScore * weights.content
        matchedFields.push('content')
      }
    }

    // キーワードフィールドマッチング
    if (article.keyword) {
      const keywordScore = matchKeyword(article.keyword || '', filters.keyword)
      if (keywordScore > 0) {
        totalScore += keywordScore * weights.content
        matchedFields.push('keyword')
      }
    }

    // 難易度マッチング
    const difficultyScore = matchDifficulty(article.difficulty, filters.difficulty)
    if (difficultyScore > 0) {
      totalScore += difficultyScore * weights.difficulty
      matchedFields.push('difficulty')
    }

    // カテゴリマッチング
    const categoryScore = matchCategory(article.category, filters.category)
    if (categoryScore > 0) {
      totalScore += categoryScore * weights.category
      matchedFields.push('category')
    }

    // 最低スコアの保証（フィルター条件を満たしている場合）
    if (totalScore === 0 && (
      (!filters.keyword && filters.tags.length === 0) ||
      (!filters.difficulty && !filters.category)
    )) {
      totalScore = 1
    }

    return { score: totalScore, matchedFields }
  }

  // ソート機能
  const sortResults = (results: SearchResult[], sortBy: string): SearchResult[] => {
    const sorted = [...results]

    switch (sortBy) {
      case 'relevance':
        return sorted.sort((a, b) => b.score - a.score)

      case 'date':
        return sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

      case 'difficulty':
        const difficultyOrder = ['beginner', 'intermediate', 'advanced']
        return sorted.sort((a, b) => {
          const aIndex = difficultyOrder.indexOf(a.difficulty)
          const bIndex = difficultyOrder.indexOf(b.difficulty)
          return aIndex - bIndex
        })

      default:
        return sorted
    }
  }

  /**
   * 記事がフィルター条件に一致するかチェック
   */
  const filterArticle = (article: Article, filters: SearchFilters): boolean => {
    // 難易度フィルター
    if (filters.difficulty && article.difficulty !== filters.difficulty) {
      return false
    }

    // カテゴリフィルター
    if (filters.category && article.category !== filters.category) {
      return false
    }

    // タグフィルター（AND検索）
    if (filters.tags.length > 0) {
      const hasAllTags = filters.tags.every(tag =>
        Array.isArray(article.blog_tags) && article.blog_tags.some(articleTag =>
          typeof articleTag === 'string' && typeof tag === 'string' &&
          articleTag.toLowerCase().includes(tag.toLowerCase())
        )
      )
      if (!hasAllTags) {
        return false
      }
    }

    // キーワード検索
    if (filters.keyword.trim()) {
      const hasKeyword =
        matchKeyword(article.title || '', filters.keyword) > 0 ||
        (filters.fullTextSearch && article.body && matchKeyword(article.body || '', filters.keyword) > 0) ||
        (article.keyword && matchKeyword(article.keyword || '', filters.keyword) > 0)

      if (!hasKeyword) {
        return false
      }
    }

    return true
  }

  /**
   * 記事にスコアを付与してSearchResultを生成
   */
  const scoreArticle = (article: Article, filters: SearchFilters): SearchResult | null => {
    const { score, matchedFields } = calculateRelevanceScore(article, filters)

    // スコアがある、またはキーワード/タグが指定されていない場合は結果に含める
    if (score > 0 || (!filters.keyword && filters.tags.length === 0)) {
      return {
        ...article,
        score: Math.max(score, 1),
        matchedFields
      }
    }

    return null
  }

  // メイン検索機能
  const search = async (filters?: Partial<SearchFilters>) => {
    if (filters) {
      setSearchFilters(filters)
    }

    isSearching.value = true

    try {
      const currentFilters = searchFilters.value
      const results: SearchResult[] = []

      // フィルタリング → スコア計算
      for (const article of articles.value) {
        if (filterArticle(article, currentFilters)) {
          const scoredResult = scoreArticle(article, currentFilters)
          if (scoredResult) {
            results.push(scoredResult)
          }
        }
      }

      // ソート
      searchResults.value = sortResults(results, currentFilters.sortBy)

      // 検索履歴に追加
      if (currentFilters.keyword || currentFilters.tags.length > 0) {
        addToSearchHistory(currentFilters, results.length)
      }
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      isSearching.value = false
    }
  }

  // 検索履歴に追加
  const addToSearchHistory = (filters: SearchFilters, resultCount: number) => {
    const historyItem: SearchHistoryItem = {
      keyword: filters.keyword,
      tags: [...filters.tags],
      difficulty: filters.difficulty,
      category: filters.category,
      resultCount,
      timestamp: new Date()
    }

    const currentHistory = getSearchHistoryInternal()

    // 重複チェック（同じ検索条件は更新）
    const existingIndex = currentHistory.findIndex(item =>
      item.keyword === filters.keyword &&
      JSON.stringify([...item.tags].sort()) === JSON.stringify([...filters.tags].sort()) &&
      item.difficulty === filters.difficulty &&
      item.category === filters.category
    )

    if (existingIndex >= 0) {
      currentHistory[existingIndex] = historyItem
    } else {
      currentHistory.unshift(historyItem)
    }

    // 履歴は最大件数まで
    const trimmedHistory = currentHistory.slice(0, MAX_SEARCH_HISTORY)

    // useLocalStorageが自動的に保存
    setSearchHistoryInternal(trimmedHistory)
  }

  // 検索履歴取得
  const getSearchHistory = (): SearchHistoryItem[] => {
    return getSearchHistoryInternal()
  }

  // 検索履歴クリア
  const clearSearchHistory = () => {
    clearStoredHistory()
  }

  // 検索候補生成
  const getSuggestions = (input: string): SearchSuggestions => {
    const normalizedInput = input.toLowerCase()
    const keywordSet = new Set<string>()
    const tagSet = new Set<string>()

    // 1回のループでキーワードとタグの両方を収集
    articles.value.forEach(article => {
      // タイトルからキーワード候補を抽出
      const title = article.title || ''
      if (typeof title === 'string') {
        title.split(/\s+/).forEach(word => {
          if (word.toLowerCase().includes(normalizedInput) && word.length > 2) {
            keywordSet.add(word)
          }
        })
      }

      // キーワードフィールドから候補を抽出
      if (article.keyword && typeof article.keyword === 'string') {
        article.keyword.split(',').forEach(keyword => {
          const trimmed = keyword.trim()
          if (trimmed.toLowerCase().includes(normalizedInput) && trimmed.length > 1) {
            keywordSet.add(trimmed)
          }
        })
      }

      // タグ候補を抽出
      if (Array.isArray(article.blog_tags)) {
        article.blog_tags.forEach(tag => {
          if (typeof tag === 'string' && tag.toLowerCase().includes(normalizedInput)) {
            tagSet.add(tag)
          }
        })
      }
    })

    return {
      keywords: Array.from(keywordSet).slice(0, MAX_SUGGESTIONS),
      tags: Array.from(tagSet).slice(0, MAX_SUGGESTIONS)
    }
  }

  return {
    // State
    searchFilters: computed(() => searchFilters.value),
    searchResults: computed(() => searchResults.value),
    isSearching: computed(() => isSearching.value),

    // Methods
    setArticles,
    setSearchFilters,
    resetFilters,
    search,
    getSearchHistory,
    clearSearchHistory,
    getSuggestions
  }
}