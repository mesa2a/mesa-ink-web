import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { ref, nextTick } from 'vue'

// localStorage のモック
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key]
    }),
    clear: vi.fn(() => {
      store = {}
    }),
    get store() {
      return store
    }
  }
})()

Object.defineProperty(global, 'localStorage', {
  value: localStorageMock,
  writable: true
})

// process.client をモック
Object.defineProperty(process, 'client', {
  value: true,
  writable: true
})

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorageMock.clear()
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('基本機能', () => {
    it('初期値を返すこと（localStorageにデータがない場合）', async () => {
      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')

      const { data } = useLocalStorage('test-key', { count: 0 })

      expect(data.value).toEqual({ count: 0 })
    })

    it('loadFromStorage呼び出し後にlocalStorageから既存のデータを読み込むこと', async () => {
      localStorageMock.setItem('test-key', JSON.stringify({ count: 5 }))

      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data, loadFromStorage } = useLocalStorage('test-key', { count: 0 })

      // 初期状態はデフォルト値
      expect(data.value).toEqual({ count: 0 })

      // loadFromStorageを呼び出すと読み込まれる
      loadFromStorage()
      expect(data.value).toEqual({ count: 5 })
    })

    it('データ変更時にlocalStorageに保存すること（ハイドレーション後）', async () => {
      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data, loadFromStorage } = useLocalStorage('test-key', { count: 0 })

      // ハイドレーション完了させてから変更（既存データの上書き防止仕様）
      loadFromStorage()

      data.value = { count: 10 }
      await nextTick()

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'test-key',
        JSON.stringify({ count: 10 })
      )
    })

    it('配列データを正しく処理すること（ハイドレーション後）', async () => {
      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data, loadFromStorage } = useLocalStorage<string[]>('favorites', [])

      loadFromStorage()

      data.value = ['item1', 'item2']
      await nextTick()

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'favorites',
        JSON.stringify(['item1', 'item2'])
      )
    })

    it('ハイドレーション前の変更は保存しない（既存データの上書き防止）', async () => {
      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data } = useLocalStorage('test-key', { count: 0 })

      // loadFromStorage を呼ばずに変更
      data.value = { count: 99 }
      await nextTick()

      // setItem は呼ばれない
      expect(localStorageMock.setItem).not.toHaveBeenCalled()
    })
  })

  describe('エラーハンドリング', () => {
    it('不正なJSONの場合はデフォルト値を使用すること', async () => {
      localStorageMock.setItem('test-key', 'invalid-json')

      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data } = useLocalStorage('test-key', { count: 0 })

      expect(data.value).toEqual({ count: 0 })
    })

    it('localStorageエラー時もクラッシュしないこと', async () => {
      vi.spyOn(localStorageMock, 'getItem').mockImplementation(() => {
        throw new Error('Storage error')
      })

      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')

      expect(() => {
        useLocalStorage('test-key', { count: 0 })
      }).not.toThrow()
    })
  })

  describe('デバウンス保存', () => {
    it('debounceオプションが指定された場合、保存をデバウンスすること', async () => {
      vi.useFakeTimers()

      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data, loadFromStorage } = useLocalStorage('test-key', { count: 0 }, { debounce: 300 })

      // ハイドレーション完了させてから変更
      loadFromStorage()

      data.value = { count: 1 }
      data.value = { count: 2 }
      data.value = { count: 3 }

      await nextTick()

      // デバウンス前は保存されない
      expect(localStorageMock.setItem).not.toHaveBeenCalled()

      // デバウンス時間経過後に保存
      vi.advanceTimersByTime(300)
      await nextTick()

      expect(localStorageMock.setItem).toHaveBeenCalledTimes(1)
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'test-key',
        JSON.stringify({ count: 3 })
      )

      vi.useRealTimers()
    })
  })

  describe('SSR対応', () => {
    it('process.clientがfalseの場合、localStorageにアクセスしないこと', async () => {
      Object.defineProperty(process, 'client', { value: false, writable: true })

      // モジュールキャッシュをクリア
      vi.resetModules()

      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data } = useLocalStorage('test-key', { count: 0 })

      expect(localStorageMock.getItem).not.toHaveBeenCalled()
      expect(data.value).toEqual({ count: 0 })

      // 元に戻す
      Object.defineProperty(process, 'client', { value: true, writable: true })
    })

    it('ハイドレーション時は常にデフォルト値を返し、isHydratedがfalseであること', async () => {
      // localStorageに既存データを設定
      localStorageMock.setItem('hydration-test', JSON.stringify({ count: 10 }))

      vi.resetModules()
      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data, isHydrated } = useLocalStorage('hydration-test', { count: 0 })

      // 初期状態では常にデフォルト値（ハイドレーションミスマッチ防止）
      expect(data.value).toEqual({ count: 0 })
      expect(isHydrated.value).toBe(false)
    })

    it('loadFromStorageを呼び出すとlocalStorageからデータを読み込み、isHydratedがtrueになること', async () => {
      // ユニークなキーを使用
      const testKey = 'hydration-test-load-' + Date.now()

      // localStorageモックを直接セットアップ
      const mockStore: Record<string, string> = {
        [testKey]: JSON.stringify({ count: 20 })
      }

      const mockLocalStorage = {
        getItem: vi.fn((key: string) => mockStore[key] || null),
        setItem: vi.fn((key: string, value: string) => {
          mockStore[key] = value
        }),
        removeItem: vi.fn((key: string) => {
          delete mockStore[key]
        }),
        clear: vi.fn()
      }

      Object.defineProperty(global, 'localStorage', {
        value: mockLocalStorage,
        writable: true
      })

      vi.resetModules()
      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data, isHydrated, loadFromStorage } = useLocalStorage(testKey, { count: 0 })

      // 初期状態はデフォルト値
      expect(data.value).toEqual({ count: 0 })
      expect(isHydrated.value).toBe(false)

      // loadFromStorageを呼び出すとデータが読み込まれる
      loadFromStorage()

      expect(data.value).toEqual({ count: 20 })
      expect(isHydrated.value).toBe(true)

      // 元のlocalStorageMockに戻す
      Object.defineProperty(global, 'localStorage', {
        value: localStorageMock,
        writable: true
      })
    })
  })

  describe('ユーティリティメソッド', () => {
    it('clearでデータをリセットできること', async () => {
      // このテストは独立して実行される必要があるため、
      // 直接localStorageをモックして確認する
      const testKey = 'clear-test-key-' + Date.now()

      // localStorageに直接データをセット
      const mockStore: Record<string, string> = {
        [testKey]: JSON.stringify({ count: 5 })
      }

      const mockLocalStorage = {
        getItem: vi.fn((key: string) => mockStore[key] || null),
        setItem: vi.fn((key: string, value: string) => {
          mockStore[key] = value
        }),
        removeItem: vi.fn((key: string) => {
          delete mockStore[key]
        }),
        clear: vi.fn()
      }

      Object.defineProperty(global, 'localStorage', {
        value: mockLocalStorage,
        writable: true
      })

      vi.resetModules()
      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data, clear, loadFromStorage } = useLocalStorage(testKey, { count: 0 })

      // loadFromStorageを呼び出してデータを読み込む
      loadFromStorage()
      expect(data.value).toEqual({ count: 5 })

      clear()
      await nextTick()

      expect(data.value).toEqual({ count: 0 })
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith(testKey)

      // 元のlocalStorageMockに戻す
      Object.defineProperty(global, 'localStorage', {
        value: localStorageMock,
        writable: true
      })
    })
  })
})
