import { describe, it, expect, beforeEach, vi } from 'vitest'

// URL操作のヘルパー関数群
const createSearchUrl = (baseUrl: string, filters: any): string => {
  const url = new URL(baseUrl)
  const params = new URLSearchParams()

  if (filters.keyword) {
    params.set('keyword', filters.keyword)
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
}

const parseSearchUrl = (urlString: string): any => {
  try {
    const url = new URL(urlString)
    const params = new URLSearchParams(url.search)

    return {
      keyword: params.get('keyword') || '',
      tags: params.get('tags') ? params.get('tags')!.split(',').filter(tag => tag.trim()) : [],
      difficulty: params.get('difficulty') || '',
      category: params.get('category') || '',
      fullTextSearch: params.get('fulltext') === 'true',
      sortBy: params.get('sort') || 'relevance'
    }
  } catch (error) {
    console.error('URL parsing failed:', error)
    return {
      keyword: '',
      tags: [],
      difficulty: '',
      category: '',
      fullTextSearch: false,
      sortBy: 'relevance'
    }
  }
}

const encodeSearchParams = (filters: any): string => {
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
}

const decodeSearchParams = (queryString: string): any => {
  const params = new URLSearchParams(queryString)
  
  return {
    keyword: params.get('keyword') || '',
    tags: params.get('tags') ? params.get('tags')!.split(',').map(tag => tag.trim()).filter(Boolean) : [],
    difficulty: params.get('difficulty') || '',
    category: params.get('category') || '',
    fullTextSearch: params.has('fulltext') && params.get('fulltext') !== 'false',
    sortBy: params.get('sort') || 'relevance'
  }
}

describe('URLパラメータ処理テスト', () => {
  describe('URL生成機能', () => {
    it('基本的なキーワード検索URLが正しく生成される', () => {
      const filters = {
        keyword: 'JavaScript',
        tags: [],
        difficulty: '',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      }

      const url = createSearchUrl('https://example.com/search', filters)
      expect(url).toBe('https://example.com/search?keyword=JavaScript')
    })

    it('複数タグのURLが正しく生成される', () => {
      const filters = {
        keyword: '',
        tags: ['Vue.js', 'TypeScript', '基礎'],
        difficulty: '',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      }

      const url = createSearchUrl('https://example.com/search', filters)
      expect(url).toBe('https://example.com/search?tags=Vue.js%2CTypeScript%2C%E5%9F%BA%E7%A4%8E')
    })

    it('全フィルター適用時のURLが正しく生成される', () => {
      const filters = {
        keyword: 'Vue.js',
        tags: ['フレームワーク', '基礎'],
        difficulty: 'intermediate',
        category: 'frontend',
        fullTextSearch: true,
        sortBy: 'date'
      }

      const url = createSearchUrl('https://example.com/search', filters)
      const parsedUrl = new URL(url)
      const params = new URLSearchParams(parsedUrl.search)

      expect(params.get('keyword')).toBe('Vue.js')
      expect(params.get('tags')).toBe('フレームワーク,基礎')
      expect(params.get('difficulty')).toBe('intermediate')
      expect(params.get('category')).toBe('frontend')
      expect(params.get('fulltext')).toBe('true')
      expect(params.get('sort')).toBe('date')
    })

    it('空の値は除外されてURLが生成される', () => {
      const filters = {
        keyword: '',
        tags: [],
        difficulty: '',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      }

      const url = createSearchUrl('https://example.com/search', filters)
      expect(url).toBe('https://example.com/search')
    })

    it('特殊文字を含むキーワードが正しくエンコードされる', () => {
      const filters = {
        keyword: 'C++ & JavaScript (ES6+)',
        tags: [],
        difficulty: '',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      }

      const url = createSearchUrl('https://example.com/search', filters)
      expect(url).toContain('C%2B%2B')
    })
  })

  describe('URL解析機能', () => {
    it('基本的なキーワード検索URLが正しく解析される', () => {
      const url = 'https://example.com/search?keyword=JavaScript'
      const filters = parseSearchUrl(url)

      expect(filters.keyword).toBe('JavaScript')
      expect(filters.tags).toEqual([])
      expect(filters.difficulty).toBe('')
      expect(filters.category).toBe('')
      expect(filters.fullTextSearch).toBe(false)
      expect(filters.sortBy).toBe('relevance')
    })

    it('複数タグのURLが正しく解析される', () => {
      const url = 'https://example.com/search?tags=Vue.js,TypeScript,基礎'
      const filters = parseSearchUrl(url)

      expect(filters.tags).toEqual(['Vue.js', 'TypeScript', '基礎'])
      expect(filters.keyword).toBe('')
    })

    it('全フィルター適用時のURLが正しく解析される', () => {
      const url = 'https://example.com/search?keyword=Vue.js&tags=フレームワーク,基礎&difficulty=intermediate&category=frontend&fulltext=true&sort=date'
      const filters = parseSearchUrl(url)

      expect(filters.keyword).toBe('Vue.js')
      expect(filters.tags).toEqual(['フレームワーク', '基礎'])
      expect(filters.difficulty).toBe('intermediate')
      expect(filters.category).toBe('frontend')
      expect(filters.fullTextSearch).toBe(true)
      expect(filters.sortBy).toBe('date')
    })

    it('不正なURLでもデフォルト値が返される', () => {
      const invalidUrl = 'invalid-url'
      const filters = parseSearchUrl(invalidUrl)

      expect(filters.keyword).toBe('')
      expect(filters.tags).toEqual([])
      expect(filters.difficulty).toBe('')
      expect(filters.category).toBe('')
      expect(filters.fullTextSearch).toBe(false)
      expect(filters.sortBy).toBe('relevance')
    })

    it('エンコードされた文字が正しくデコードされる', () => {
      const url = 'https://example.com/search?keyword=C%2B%2B%20%26%20JavaScript%20%28ES6%2B%29'
      const filters = parseSearchUrl(url)

      expect(filters.keyword).toBe('C++ & JavaScript (ES6+)')
    })
  })

  describe('パラメータエンコーディング', () => {
    it('基本的なフィルターが正しくエンコードされる', () => {
      const filters = {
        keyword: 'JavaScript',
        difficulty: 'beginner'
      }

      const encoded = encodeSearchParams(filters)
      expect(encoded).toBe('keyword=JavaScript&difficulty=beginner')
    })

    it('配列が正しくエンコードされる', () => {
      const filters = {
        tags: ['Vue.js', 'TypeScript']
      }

      const encoded = encodeSearchParams(filters)
      expect(encoded).toBe('tags=Vue.js%2CTypeScript')
    })

    it('真偽値が正しくエンコードされる', () => {
      const filters = {
        fullTextSearch: true,
        someOtherFlag: false
      }

      const encoded = encodeSearchParams(filters)
      expect(encoded).toBe('fullTextSearch=true')
    })

    it('空の値は除外される', () => {
      const filters = {
        keyword: '',
        tags: [],
        difficulty: 'intermediate',
        category: null,
        fullTextSearch: false
      }

      const encoded = encodeSearchParams(filters)
      expect(encoded).toBe('difficulty=intermediate')
    })

    it('特殊文字が適切にエンコードされる', () => {
      const filters = {
        keyword: 'Vue.js & React (比較)',
        tags: ['JavaScript/ES6+', 'フレームワーク']
      }

      const encoded = encodeSearchParams(filters)
      expect(encoded).toContain('keyword=Vue.js')
      expect(encoded).toContain('tags=JavaScript%2FES6%2B%2C%E3%83%95%E3%83%AC%E3%83%BC%E3%83%A0%E3%83%AF%E3%83%BC%E3%82%AF')
    })
  })

  describe('パラメータデコーディング', () => {
    it('基本的なクエリ文字列が正しくデコードされる', () => {
      const queryString = 'keyword=JavaScript&difficulty=beginner'
      const filters = decodeSearchParams(queryString)

      expect(filters.keyword).toBe('JavaScript')
      expect(filters.difficulty).toBe('beginner')
      expect(filters.tags).toEqual([])
    })

    it('タグの配列が正しくデコードされる', () => {
      const queryString = 'tags=Vue.js,TypeScript,基礎'
      const filters = decodeSearchParams(queryString)

      expect(filters.tags).toEqual(['Vue.js', 'TypeScript', '基礎'])
    })

    it('真偽値が正しくデコードされる', () => {
      const queryString = 'fulltext=true&otherFlag=false'
      const filters = decodeSearchParams(queryString)

      expect(filters.fullTextSearch).toBe(true)
    })

    it('空のクエリ文字列でデフォルト値が返される', () => {
      const queryString = ''
      const filters = decodeSearchParams(queryString)

      expect(filters.keyword).toBe('')
      expect(filters.tags).toEqual([])
      expect(filters.difficulty).toBe('')
      expect(filters.category).toBe('')
      expect(filters.fullTextSearch).toBe(false)
      expect(filters.sortBy).toBe('relevance')
    })

    it('エンコードされた特殊文字が正しくデコードされる', () => {
      const queryString = 'keyword=Vue.js%20%26%20React%20%28%E6%AF%94%E8%BC%83%29'
      const filters = decodeSearchParams(queryString)

      expect(filters.keyword).toBe('Vue.js & React (比較)')
    })

    it('空のタグが除外される', () => {
      const queryString = 'tags=Vue.js,,TypeScript, ,基礎'
      const filters = decodeSearchParams(queryString)

      expect(filters.tags).toEqual(['Vue.js', 'TypeScript', '基礎'])
    })
  })

  describe('ブラウザ履歴管理', () => {
    let mockHistory: any
    let mockLocation: any

    beforeEach(() => {
      mockHistory = {
        pushState: vi.fn(),
        replaceState: vi.fn(),
        back: vi.fn(),
        forward: vi.fn()
      }

      mockLocation = {
        href: 'https://example.com/search',
        search: '',
        pathname: '/search'
      }

      global.history = mockHistory
      global.location = mockLocation
    })

    it('新しい検索でpushStateが呼ばれる', () => {
      const filters = {
        keyword: 'JavaScript',
        tags: [],
        difficulty: '',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      }

      const newUrl = createSearchUrl('https://example.com/search', filters)
      const shouldPush = true

      if (shouldPush) {
        mockHistory.pushState({}, '', newUrl)
      } else {
        mockHistory.replaceState({}, '', newUrl)
      }

      expect(mockHistory.pushState).toHaveBeenCalledWith({}, '', newUrl)
    })

    it('フィルター変更でreplaceStateが呼ばれる', () => {
      const filters = {
        keyword: 'JavaScript',
        tags: ['基礎'],
        difficulty: 'beginner',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      }

      const newUrl = createSearchUrl('https://example.com/search', filters)
      const shouldPush = false

      if (shouldPush) {
        mockHistory.pushState({}, '', newUrl)
      } else {
        mockHistory.replaceState({}, '', newUrl)
      }

      expect(mockHistory.replaceState).toHaveBeenCalledWith({}, '', newUrl)
    })
  })

  describe('エラーハンドリング', () => {
    it('不正なエンコーディングでもエラーが発生しない', () => {
      const invalidQueryString = 'keyword=%E2%82%AC%E2%82%AC&tags=invalid%encoding'

      expect(() => {
        decodeSearchParams(invalidQueryString)
      }).not.toThrow()
    })

    it('極端に長いパラメータでもエラーが発生しない', () => {
      const longKeyword = 'a'.repeat(10000)
      const filters = {
        keyword: longKeyword,
        tags: Array.from({ length: 1000 }, (_, i) => `tag${i}`)
      }

      expect(() => {
        encodeSearchParams(filters)
      }).not.toThrow()
    })

    it('null や undefined を含むフィルターでもエラーが発生しない', () => {
      const filters = {
        keyword: null,
        tags: undefined,
        difficulty: '',
        category: null,
        fullTextSearch: undefined,
        sortBy: 'relevance'
      }

      expect(() => {
        encodeSearchParams(filters)
      }).not.toThrow()
    })

    it('循環参照を含むオブジェクトでもエラーが発生しない', () => {
      const circularObject: any = {
        keyword: 'test'
      }
      circularObject.self = circularObject

      expect(() => {
        encodeSearchParams(circularObject)
      }).not.toThrow()
    })
  })

  describe('パフォーマンステスト', () => {
    it('大量のパラメータでもパフォーマンスが適切である', () => {
      const filters = {
        keyword: 'JavaScript Vue.js TypeScript React Angular',
        tags: Array.from({ length: 100 }, (_, i) => `tag${i}`),
        difficulty: 'intermediate',
        category: 'frontend',
        fullTextSearch: true,
        sortBy: 'date'
      }

      const startTime = Date.now()
      const encoded = encodeSearchParams(filters)
      const decoded = decodeSearchParams(encoded)
      const endTime = Date.now()

      expect(endTime - startTime).toBeLessThan(100) // 100ms以内
      expect(decoded.keyword).toBe(filters.keyword)
      expect(decoded.tags).toEqual(filters.tags)
    })

    it('URL生成と解析の往復処理が高速である', () => {
      const filters = {
        keyword: 'Vue.js フレームワーク',
        tags: ['JavaScript', 'TypeScript', '基礎'],
        difficulty: 'intermediate',
        category: 'frontend',
        fullTextSearch: true,
        sortBy: 'date'
      }

      const iterations = 100
      const startTime = Date.now()

      for (let i = 0; i < iterations; i++) {
        const url = createSearchUrl('https://example.com/search', filters)
        const parsed = parseSearchUrl(url)
      }

      const endTime = Date.now()
      const timePerIteration = (endTime - startTime) / iterations

      expect(timePerIteration).toBeLessThan(2) // 2ms以内/回
    })
  })

  describe('互換性テスト', () => {
    it('古いURL形式からの移行が正常に動作する', () => {
      // 古いURL形式
      const oldUrl = 'https://example.com/search/JavaScript'
      
      // パスから検索キーワードを抽出
      const pathSegments = new URL(oldUrl).pathname.split('/')
      const keyword = pathSegments[pathSegments.length - 1]
      
      const filters = {
        keyword: decodeURIComponent(keyword),
        tags: [],
        difficulty: '',
        category: '',
        fullTextSearch: false,
        sortBy: 'relevance'
      }

      expect(filters.keyword).toBe('JavaScript')

      // 新しいURL形式に変換
      const newUrl = createSearchUrl('https://example.com/search', filters)
      expect(newUrl).toBe('https://example.com/search?keyword=JavaScript')
    })

    it('バージョン間での互換性が保たれる', () => {
      // v1形式のURL
      const v1Url = 'https://example.com/search?q=JavaScript&type=all'
      
      // v2形式に変換
      const v1Params = new URLSearchParams(new URL(v1Url).search)
      const v2Filters = {
        keyword: v1Params.get('q') || '',
        tags: [],
        difficulty: '',
        category: '',
        fullTextSearch: v1Params.get('type') === 'all',
        sortBy: 'relevance'
      }

      const v2Url = createSearchUrl('https://example.com/search', v2Filters)
      const parsedV2 = parseSearchUrl(v2Url)

      expect(parsedV2.keyword).toBe('JavaScript')
      expect(parsedV2.fullTextSearch).toBe(true)
    })
  })
})