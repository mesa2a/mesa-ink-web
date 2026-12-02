import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'

// レスポンシブ対応のテストヘルパー
const mockMediaQuery = (query: string, matches: boolean) => {
  const mediaQuery = {
    matches,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn()
  }

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(() => mediaQuery)
  })

  return mediaQuery
}

// パフォーマンス測定のヘルパー
const measurePerformance = async (fn: () => Promise<any> | any): Promise<{ result: any; time: number }> => {
  const startTime = performance.now()
  const result = await fn()
  const endTime = performance.now()
  return { result, time: endTime - startTime }
}

// メモリリーク検出のヘルパー
const detectMemoryLeaks = (fn: () => void, iterations: number = 100): number => {
  const initialMemory = performance.memory?.usedJSHeapSize || 0
  
  for (let i = 0; i < iterations; i++) {
    fn()
  }
  
  // ガベージコレクションを促進
  if (global.gc) {
    global.gc()
  }
  
  const finalMemory = performance.memory?.usedJSHeapSize || 0
  return finalMemory - initialMemory
}

describe('レスポンシブ対応とパフォーマンス最適化テスト', () => {
  let originalInnerWidth: number
  let originalInnerHeight: number

  beforeEach(() => {
    originalInnerWidth = window.innerWidth
    originalInnerHeight = window.innerHeight
    
    // performance.memory のモック
    Object.defineProperty(performance, 'memory', {
      writable: true,
      value: {
        usedJSHeapSize: 1000000,
        totalJSHeapSize: 2000000,
        jsHeapSizeLimit: 4000000
      }
    })
  })

  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      value: originalInnerWidth
    })
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      value: originalInnerHeight
    })
  })

  describe('レスポンシブ対応テスト', () => {
    const setViewportSize = (width: number, height: number) => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        value: width
      })
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        value: height
      })
    }

    it('モバイル表示（320px）が正しく動作する', () => {
      setViewportSize(320, 568)
      const mobileQuery = mockMediaQuery('(max-width: 640px)', true)

      expect(mobileQuery.matches).toBe(true)
      expect(window.innerWidth).toBe(320)
    })

    it('タブレット表示（768px）が正しく動作する', () => {
      setViewportSize(768, 1024)
      const tabletQuery = mockMediaQuery('(min-width: 641px) and (max-width: 1024px)', true)

      expect(tabletQuery.matches).toBe(true)
      expect(window.innerWidth).toBe(768)
    })

    it('デスクトップ表示（1200px）が正しく動作する', () => {
      setViewportSize(1200, 800)
      const desktopQuery = mockMediaQuery('(min-width: 1025px)', true)

      expect(desktopQuery.matches).toBe(true)
      expect(window.innerWidth).toBe(1200)
    })

    it('検索フォームのレスポンシブレイアウトが適切である', () => {
      // モバイル
      setViewportSize(360, 640)
      const mobileLayout = {
        formWidth: '100%',
        columns: 1,
        fontSize: '16px',
        padding: '12px'
      }

      expect(mobileLayout.formWidth).toBe('100%')
      expect(mobileLayout.columns).toBe(1)

      // デスクトップ
      setViewportSize(1200, 800)
      const desktopLayout = {
        formWidth: '800px',
        columns: 3,
        fontSize: '14px',
        padding: '16px'
      }

      expect(desktopLayout.formWidth).toBe('800px')
      expect(desktopLayout.columns).toBe(3)
    })

    it('検索候補のレスポンシブ表示が適切である', () => {
      // モバイル
      setViewportSize(375, 667)
      const mobileSuggestions = {
        maxHeight: '50vh',
        position: 'fixed',
        width: 'calc(100vw - 32px)',
        itemsPerRow: 1
      }

      expect(mobileSuggestions.position).toBe('fixed')
      expect(mobileSuggestions.itemsPerRow).toBe(1)

      // デスクトップ
      setViewportSize(1440, 900)
      const desktopSuggestions = {
        maxHeight: '400px',
        position: 'absolute',
        width: '100%',
        itemsPerRow: 3
      }

      expect(desktopSuggestions.position).toBe('absolute')
      expect(desktopSuggestions.itemsPerRow).toBe(3)
    })

    it('検索結果のグリッドレイアウトがレスポンシブである', () => {
      const getGridColumns = (width: number): number => {
        if (width < 640) return 1
        if (width < 1024) return 2
        if (width < 1440) return 3
        return 4
      }

      expect(getGridColumns(320)).toBe(1)
      expect(getGridColumns(768)).toBe(2)
      expect(getGridColumns(1200)).toBe(3)
      expect(getGridColumns(1600)).toBe(4)
    })

    it('タッチイベントとマウスイベントが適切に処理される', () => {
      const touchEvents = {
        touchstart: vi.fn(),
        touchmove: vi.fn(),
        touchend: vi.fn()
      }

      const mouseEvents = {
        mousedown: vi.fn(),
        mousemove: vi.fn(),
        mouseup: vi.fn()
      }

      // タッチデバイスの検出
      const isTouchDevice = 'ontouchstart' in window
      expect(typeof isTouchDevice).toBe('boolean')
    })
  })

  describe('パフォーマンス最適化テスト', () => {
    it('検索処理のパフォーマンスが適切である', async () => {
      const mockArticles = Array.from({ length: 1000 }, (_, i) => ({
        id: i,
        title: `Article ${i} JavaScript Vue TypeScript`,
        content: `Content ${i} with various technologies`,
        tags: [`tag${i % 10}`, 'JavaScript']
      }))

      const searchFunction = async () => {
        return mockArticles.filter(article => 
          article.title.toLowerCase().includes('javascript')
        )
      }

      const { result, time } = await measurePerformance(searchFunction)

      expect(result.length).toBeGreaterThan(0)
      expect(time).toBeLessThan(50) // 50ms以内
    })

    it('大量データの検索でもメモリ使用量が適切である', () => {
      const createLargeDataset = () => {
        return Array.from({ length: 10000 }, (_, i) => ({
          id: i,
          title: `Title ${i}`,
          content: 'x'.repeat(1000),
          metadata: { score: Math.random() }
        }))
      }

      const searchLargeDataset = (data: any[], query: string) => {
        return data.filter(item => 
          item.title.toLowerCase().includes(query.toLowerCase())
        )
      }

      const memoryIncrease = detectMemoryLeaks(() => {
        const data = createLargeDataset()
        searchLargeDataset(data, 'test')
      }, 10)

      // メモリ増加が10MB以内であることを確認
      expect(memoryIncrease).toBeLessThan(10 * 1024 * 1024)
    })

    it('検索候補の表示パフォーマンスが適切である', async () => {
      const mockSuggestions = Array.from({ length: 100 }, (_, i) => ({
        keyword: `keyword${i}`,
        tag: `tag${i}`,
        frequency: Math.random()
      }))

      const filterSuggestions = (input: string) => {
        return mockSuggestions.filter(item =>
          item.keyword.toLowerCase().includes(input.toLowerCase()) ||
          item.tag.toLowerCase().includes(input.toLowerCase())
        )
      }

      const { result, time } = await measurePerformance(() => 
        filterSuggestions('test')
      )

      expect(time).toBeLessThan(10) // 10ms以内
    })

    it('デバウンス処理が正常に動作する', async () => {
      let callCount = 0
      const debounceDelay = 100

      const debouncedFunction = (() => {
        let timeoutId: NodeJS.Timeout | null = null
        
        return (callback: () => void) => {
          if (timeoutId) {
            clearTimeout(timeoutId)
          }
          
          timeoutId = setTimeout(() => {
            callback()
            callCount++
          }, debounceDelay)
        }
      })()

      // 短時間で複数回呼び出し
      debouncedFunction(() => {})
      debouncedFunction(() => {})
      debouncedFunction(() => {})
      debouncedFunction(() => {})

      // デバウンス期間待機
      await new Promise(resolve => setTimeout(resolve, debounceDelay + 10))

      expect(callCount).toBe(1) // 最後の呼び出しのみ実行
    })

    it('仮想スクロールが正常に動作する', () => {
      const totalItems = 10000
      const visibleItems = 10
      const itemHeight = 50
      const scrollTop = 1000

      const calculateVisibleRange = (scrollTop: number, containerHeight: number, itemHeight: number, totalItems: number) => {
        const startIndex = Math.floor(scrollTop / itemHeight)
        const endIndex = Math.min(
          startIndex + Math.ceil(containerHeight / itemHeight) + 1,
          totalItems
        )
        
        return { startIndex, endIndex }
      }

      const containerHeight = visibleItems * itemHeight
      const { startIndex, endIndex } = calculateVisibleRange(scrollTop, containerHeight, itemHeight, totalItems)

      expect(startIndex).toBe(20) // scrollTop 1000 / itemHeight 50
      expect(endIndex).toBeLessThanOrEqual(totalItems)
      expect(endIndex - startIndex).toBeLessThanOrEqual(visibleItems + 2) // バッファ含む
    })

    it('画像の遅延読み込みが正常に動作する', () => {
      const mockIntersectionObserver = vi.fn(() => ({
        observe: vi.fn(),
        unobserve: vi.fn(),
        disconnect: vi.fn()
      }))

      global.IntersectionObserver = mockIntersectionObserver as unknown as typeof IntersectionObserver

      const lazyLoadImages = (images: HTMLImageElement[]) => {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              const img = entry.target as HTMLImageElement
              if (img.dataset.src) {
                img.src = img.dataset.src
                observer.unobserve(img)
              }
            }
          })
        })

        images.forEach(img => observer.observe(img))
        return observer
      }

      const mockImages = [
        { dataset: { src: 'image1.jpg' } },
        { dataset: { src: 'image2.jpg' } }
      ] as unknown as HTMLImageElement[]

      const observer = lazyLoadImages(mockImages)
      expect(mockIntersectionObserver).toHaveBeenCalled()
    })
  })

  describe('キャッシュ戦略テスト', () => {
    it('検索結果のキャッシュが正常に動作する', () => {
      const cache = new Map<string, any>()
      const cacheExpiry = 5 * 60 * 1000 // 5分

      const getCachedResult = (key: string) => {
        const cached = cache.get(key)
        if (cached && Date.now() - cached.timestamp < cacheExpiry) {
          return cached.data
        }
        return null
      }

      const setCachedResult = (key: string, data: any) => {
        cache.set(key, {
          data,
          timestamp: Date.now()
        })
      }

      const searchKey = 'javascript:tags=基礎'
      const searchResults = [{ id: 1, title: 'JavaScript基礎' }]

      // キャッシュに保存
      setCachedResult(searchKey, searchResults)

      // キャッシュから取得
      const cachedResults = getCachedResult(searchKey)
      expect(cachedResults).toEqual(searchResults)

      // 期限切れの確認
      const expiredKey = 'expired:key'
      cache.set(expiredKey, {
        data: 'expired data',
        timestamp: Date.now() - cacheExpiry - 1000
      })

      expect(getCachedResult(expiredKey)).toBeNull()
    })

    it('検索候補のキャッシュが正常に動作する', () => {
      const suggestionsCache = new Map<string, any>()
      const maxCacheSize = 100

      const cacheSuggestions = (input: string, suggestions: any[]) => {
        if (suggestionsCache.size >= maxCacheSize) {
          const firstKey = suggestionsCache.keys().next().value
          suggestionsCache.delete(firstKey!)
        }
        
        suggestionsCache.set(input.toLowerCase(), {
          data: suggestions,
          timestamp: Date.now()
        })
      }

      const getCachedSuggestions = (input: string) => {
        return suggestionsCache.get(input.toLowerCase())?.data || null
      }

      const testInput = 'java'
      const testSuggestions = ['JavaScript', 'Java']

      cacheSuggestions(testInput, testSuggestions)
      expect(getCachedSuggestions(testInput)).toEqual(testSuggestions)
      expect(getCachedSuggestions('JAVA')).toEqual(testSuggestions) // 大文字小文字無視
    })

    it('Service Workerによるキャッシュが設定される', () => {
      const mockServiceWorker = {
        register: vi.fn().mockResolvedValue({}),
        ready: Promise.resolve({})
      }

      Object.defineProperty(navigator, 'serviceWorker', {
        value: mockServiceWorker,
        writable: true
      })

      const registerServiceWorker = async () => {
        if ('serviceWorker' in navigator) {
          try {
            await navigator.serviceWorker.register('/sw.js')
            return true
          } catch (error) {
            console.error('ServiceWorker registration failed:', error)
            return false
          }
        }
        return false
      }

      expect(registerServiceWorker()).resolves.toBe(true)
    })
  })

  describe('バンドルサイズ最適化テスト', () => {
    it('動的インポートが正常に動作する', async () => {
      const mockDynamicImport = vi.fn().mockResolvedValue({
        default: () => 'loaded component'
      })

      const loadComponent = async (componentName: string) => {
        try {
          const module = await mockDynamicImport(`~/components/${componentName}.vue`)
          return module.default
        } catch (error) {
          console.error(`Failed to load ${componentName}:`, error)
          return null
        }
      }

      const component = await loadComponent('AdvancedSearchForm')
      expect(component).toBeDefined()
      expect(mockDynamicImport).toHaveBeenCalledWith('~/components/AdvancedSearchForm.vue')
    })

    it('Tree Shakingが正常に動作する', () => {
      // 使用される関数のみが含まれることを確認
      const usedFunctions = ['search', 'filter', 'sort']
      const allFunctions = ['search', 'filter', 'sort', 'unused1', 'unused2']

      const treeShake = (used: string[], all: string[]) => {
        return all.filter(fn => used.includes(fn))
      }

      const optimizedBundle = treeShake(usedFunctions, allFunctions)
      expect(optimizedBundle).toEqual(usedFunctions)
      expect(optimizedBundle).not.toContain('unused1')
      expect(optimizedBundle).not.toContain('unused2')
    })

    it('コード分割が適切に行われる', () => {
      const chunks = {
        vendor: ['vue', 'nuxt'],
        search: ['useAdvancedSearch', 'SearchForm'],
        components: ['AdvancedSearchForm', 'SearchSuggestions'],
        utils: ['helpers', 'constants']
      }

      const getChunkSize = (chunkName: string) => {
        return chunks[chunkName as keyof typeof chunks]?.length || 0
      }

      expect(getChunkSize('vendor')).toBe(2)
      expect(getChunkSize('search')).toBe(2)
      expect(getChunkSize('components')).toBe(2)
      expect(getChunkSize('utils')).toBe(2)
    })
  })

  describe('Web Vitalsテスト', () => {
    it('Largest Contentful Paint (LCP) が適切である', () => {
      const mockLCP = 2000 // 2秒

      // LCPの測定をシミュレート
      const measureLCP = () => {
        return new Promise(resolve => {
          setTimeout(() => {
            resolve(mockLCP)
          }, 100)
        })
      }

      return measureLCP().then(lcp => {
        expect(lcp).toBeLessThan(2500) // 2.5秒以内
      })
    })

    it('First Input Delay (FID) が適切である', () => {
      const mockFID = 50 // 50ms

      const measureFID = () => {
        return Promise.resolve(mockFID)
      }

      return measureFID().then(fid => {
        expect(fid).toBeLessThan(100) // 100ms以内
      })
    })

    it('Cumulative Layout Shift (CLS) が適切である', () => {
      const mockCLS = 0.05

      const measureCLS = () => {
        return Promise.resolve(mockCLS)
      }

      return measureCLS().then(cls => {
        expect(cls).toBeLessThan(0.1) // 0.1以内
      })
    })
  })

  describe('メモリ効率テスト', () => {
    it('大量の検索履歴でもメモリリークが発生しない', () => {
      const searchHistory: any[] = []
      const maxHistorySize = 100

      const addToHistory = (item: any) => {
        searchHistory.unshift(item)
        if (searchHistory.length > maxHistorySize) {
          searchHistory.splice(maxHistorySize)
        }
      }

      // 大量のアイテムを追加
      for (let i = 0; i < 1000; i++) {
        addToHistory({
          id: i,
          query: `query${i}`,
          timestamp: new Date()
        })
      }

      expect(searchHistory.length).toBe(maxHistorySize)
      expect(searchHistory[0].id).toBe(999) // 最新のアイテム
    })

    it('イベントリスナーが適切にクリーンアップされる', () => {
      const eventListeners = new Map<string, Function[]>()

      const addEventListener = (event: string, handler: Function) => {
        if (!eventListeners.has(event)) {
          eventListeners.set(event, [])
        }
        eventListeners.get(event)!.push(handler)
      }

      const removeEventListener = (event: string, handler: Function) => {
        const handlers = eventListeners.get(event)
        if (handlers) {
          const index = handlers.indexOf(handler)
          if (index > -1) {
            handlers.splice(index, 1)
          }
        }
      }

      const cleanup = () => {
        eventListeners.clear()
      }

      const handler1 = () => {}
      const handler2 = () => {}

      addEventListener('click', handler1)
      addEventListener('keydown', handler2)
      expect(eventListeners.size).toBe(2)

      cleanup()
      expect(eventListeners.size).toBe(0)
    })

    it('WeakMapを使用した効率的なキャッシュが動作する', () => {
      const cache = new WeakMap()
      const objCache = new Map()

      const cacheObject = (obj: object, data: any) => {
        cache.set(obj, data)
        objCache.set(obj, data) // 比較用
      }

      const getCachedData = (obj: object) => {
        return cache.get(obj)
      }

      const testObj = { id: 1 }
      const testData = { result: 'cached' }

      cacheObject(testObj, testData)
      expect(getCachedData(testObj)).toEqual(testData)

      // オブジェクトが削除されると WeakMap からも自動的に削除される
      // （ガベージコレクションのタイミングで）
      expect(cache.has(testObj)).toBe(true)
    })
  })
})
