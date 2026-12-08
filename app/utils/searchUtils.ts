// 検索関連のユーティリティ関数

export interface SearchFilters {
  keyword: string
  tags: string[]
  difficulty: string
  category: string
  fullTextSearch: boolean
  sortBy: 'relevance' | 'date' | 'difficulty'
}

/**
 * 検索フィルターからURLを生成
 */
export const createSearchUrl = (baseUrl: string, filters: SearchFilters): string => {
  try {
    const url = new URL(baseUrl)
    const params = new URLSearchParams()

    if (filters.keyword?.trim()) {
      params.set('keyword', filters.keyword.trim())
    }
    if (filters.tags && filters.tags.length > 0) {
      params.set('tags', filters.tags.join(','))
    }
    if (filters.difficulty) {
      params.set('difficulty', filters.difficulty)
    }
    if (filters.category) {
      params.set('category', filters.category)
    }
    if (filters.fullTextSearch) {
      params.set('fulltext', 'true')
    }
    if (filters.sortBy && filters.sortBy !== 'relevance') {
      params.set('sort', filters.sortBy)
    }

    url.search = params.toString()
    return url.toString()
  } catch (error) {
    console.error('Failed to create search URL:', error)
    return baseUrl
  }
}

/**
 * URLから検索フィルターを解析
 */
export const parseSearchUrl = (urlString: string): SearchFilters => {
  const defaultFilters: SearchFilters = {
    keyword: '',
    tags: [],
    difficulty: '',
    category: '',
    fullTextSearch: false,
    sortBy: 'relevance'
  }

  try {
    const url = new URL(urlString)
    const params = new URLSearchParams(url.search)

    return {
      keyword: params.get('keyword') || '',
      tags: params.get('tags') 
        ? params.get('tags')!.split(',').filter(tag => tag.trim()).map(tag => tag.trim())
        : [],
      difficulty: params.get('difficulty') || '',
      category: params.get('category') || '',
      fullTextSearch: params.get('fulltext') === 'true',
      sortBy: (params.get('sort') as 'relevance' | 'date' | 'difficulty') || 'relevance'
    }
  } catch (error) {
    console.error('Failed to parse search URL:', error)
    return defaultFilters
  }
}

/**
 * 検索フィルターをクエリ文字列にエンコード
 */
export const encodeSearchParams = (filters: SearchFilters): string => {
  try {
    const params = new URLSearchParams()

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '' && 
          !(Array.isArray(value) && value.length === 0)) {
        if (Array.isArray(value)) {
          params.set(key, value.join(','))
        } else if (typeof value === 'boolean') {
          if (value) params.set(key, 'true')
        } else {
          params.set(key, String(value))
        }
      }
    })

    return params.toString()
  } catch (error) {
    console.error('Failed to encode search params:', error)
    return ''
  }
}

/**
 * クエリ文字列から検索フィルターをデコード
 */
export const decodeSearchParams = (queryString: string): SearchFilters => {
  const defaultFilters: SearchFilters = {
    keyword: '',
    tags: [],
    difficulty: '',
    category: '',
    fullTextSearch: false,
    sortBy: 'relevance'
  }

  try {
    const params = new URLSearchParams(queryString)
    
    return {
      keyword: params.get('keyword') || '',
      tags: params.get('tags') 
        ? params.get('tags')!.split(',').map(tag => tag.trim()).filter(Boolean)
        : [],
      difficulty: params.get('difficulty') || '',
      category: params.get('category') || '',
      fullTextSearch: params.has('fulltext') && params.get('fulltext') !== 'false',
      sortBy: (params.get('sort') as 'relevance' | 'date' | 'difficulty') || 'relevance'
    }
  } catch (error) {
    console.error('Failed to decode search params:', error)
    return defaultFilters
  }
}

/**
 * 検索キーワードのサニタイズ
 */
export const sanitizeSearchKeyword = (keyword: string): string => {
  if (!keyword || typeof keyword !== 'string') {
    return ''
  }

  return keyword
    .trim()
    .replace(/[<>\"'&]/g, '') // XSS対策
    .slice(0, 100) // 長さ制限
}

/**
 * タグ名のサニタイズ
 */
export const sanitizeTagName = (tag: string): string => {
  if (!tag || typeof tag !== 'string') {
    return ''
  }

  return tag
    .trim()
    .replace(/[<>\"'&,]/g, '') // XSS対策、カンマも除去
    .slice(0, 50) // 長さ制限
}

/**
 * 検索フィルターのバリデーション
 */
export const validateSearchFilters = (filters: Record<string, unknown>): SearchFilters => {
  const validatedFilters: SearchFilters = {
    keyword: '',
    tags: [],
    difficulty: '',
    category: '',
    fullTextSearch: false,
    sortBy: 'relevance'
  }

  try {
    if (typeof filters.keyword === 'string' && filters.keyword) {
      validatedFilters.keyword = sanitizeSearchKeyword(filters.keyword)
    }

    if (Array.isArray(filters.tags)) {
      validatedFilters.tags = filters.tags
        .map((tag: string) => sanitizeTagName(tag))
        .filter(Boolean)
        .slice(0, 10) // タグ数制限
    }

    if (typeof filters.difficulty === 'string' && ['beginner', 'intermediate', 'advanced'].includes(filters.difficulty)) {
      validatedFilters.difficulty = filters.difficulty
    }

    if (filters.category && typeof filters.category === 'string') {
      validatedFilters.category = filters.category.slice(0, 50)
    }

    if (typeof filters.fullTextSearch === 'boolean') {
      validatedFilters.fullTextSearch = filters.fullTextSearch
    }

    if (
      typeof filters.sortBy === 'string' &&
      ['relevance', 'date', 'difficulty'].includes(filters.sortBy)
    ) {
      validatedFilters.sortBy = filters.sortBy as SearchFilters['sortBy']
    }

    return validatedFilters
  } catch (error) {
    console.error('Failed to validate search filters:', error)
    return validatedFilters
  }
}

/**
 * ブラウザ履歴の管理
 */
export const updateBrowserHistory = (
  url: string, 
  title: string = '', 
  replace: boolean = false
): void => {
  try {
    if (typeof window === 'undefined') return

    const state = { timestamp: Date.now() }
    
    if (replace) {
      window.history.replaceState(state, title, url)
    } else {
      window.history.pushState(state, title, url)
    }
  } catch (error) {
    console.error('Failed to update browser history:', error)
  }
}

/**
 * 検索結果のキャッシュキー生成
 */
export const generateCacheKey = (filters: SearchFilters): string => {
  try {
    const normalizedFilters = {
      ...filters,
      keyword: filters.keyword.toLowerCase().trim(),
      tags: filters.tags.map(tag => tag.toLowerCase().trim()).sort()
    }
    
    return btoa(JSON.stringify(normalizedFilters))
  } catch (error) {
    console.error('Failed to generate cache key:', error)
    return Math.random().toString(36)
  }
}

/**
 * 検索条件の比較
 */
export const compareSearchFilters = (filters1: SearchFilters, filters2: SearchFilters): boolean => {
  try {
    return (
      filters1.keyword === filters2.keyword &&
      JSON.stringify([...filters1.tags].sort()) === JSON.stringify([...filters2.tags].sort()) &&
      filters1.difficulty === filters2.difficulty &&
      filters1.category === filters2.category &&
      filters1.fullTextSearch === filters2.fullTextSearch &&
      filters1.sortBy === filters2.sortBy
    )
  } catch (error) {
    console.error('Failed to compare search filters:', error)
    return false
  }
}

/**
 * レスポンシブ対応の検出
 */
export const getDeviceType = (): 'mobile' | 'tablet' | 'desktop' => {
  if (typeof window === 'undefined') return 'desktop'

  const width = window.innerWidth
  
  if (width < 768) return 'mobile'
  if (width < 1024) return 'tablet'
  return 'desktop'
}

/**
 * パフォーマンス測定
 */
export const measurePerformance = async <T>(
  operation: () => Promise<T> | T,
  label: string = 'operation'
): Promise<{ result: T; duration: number }> => {
  const startTime = performance.now()
  
  try {
    const result = await operation()
    const endTime = performance.now()
    const duration = endTime - startTime
    
    
    return { result, duration }
  } catch (error) {
    const endTime = performance.now()
    const duration = endTime - startTime
    
    console.error(`${label} failed after ${duration.toFixed(2)}ms:`, error)
    throw error
  }
}

/**
 * エラーハンドリング
 */
export const handleSearchError = (error: Error, context: string = 'search'): void => {
  console.error(`Search error in ${context}:`, {
    message: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString()
  })

  // エラー追跡サービスに送信（実装時に追加）
  // trackError(error, context)
}

/**
 * SEO用のメタ情報生成
 */
export const generateSearchMeta = (
  keyword: string,
  resultCount: number,
  siteName: string = 'Tech Blog'
) => {
  const title = keyword 
    ? `"${keyword}"の検索結果 | ${siteName}`
    : `記事検索 | ${siteName}`
    
  const description = keyword
    ? `"${keyword}"に関する記事${resultCount}件の検索結果です。`
    : '技術記事を検索できます。キーワード、タグ、難易度などで絞り込み検索が可能です。'

  return {
    title,
    description,
    keywords: keyword ? keyword.split(' ').join(', ') : '',
    ogTitle: title,
    ogDescription: description
  }
}
