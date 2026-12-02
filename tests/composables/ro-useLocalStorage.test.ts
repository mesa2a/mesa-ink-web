import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'

// jsdomのネイティブlocalStorageを使用（モック差し替えではなくspyで監視）
describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  describe('基本機能', () => {
    it('初期値を返すこと（localStorageにデータがない場合）', async () => {
      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data } = useLocalStorage('test-key', { count: 0 })
      expect(data.value).toEqual({ count: 0 })
    })

    it('loadFromStorage呼び出し後にlocalStorageから既存のデータを読み込むこと', async () => {
      localStorage.setItem('test-key', JSON.stringify({ count: 5 }))

      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data, loadFromStorage } = useLocalStorage('test-key', { count: 0 })

      expect(data.value).toEqual({ count: 0 })

      loadFromStorage()
      expect(data.value).toEqual({ count: 5 })
    })

    it('データ変更時にlocalStorageに保存すること', async () => {
      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data, loadFromStorage } = useLocalStorage('test-key', { count: 0 })

      // isHydratedをtrueにする（watchがsaveするための前提条件）
      loadFromStorage()

      const spy = vi.spyOn(Storage.prototype, 'setItem')

      data.value = { count: 10 }
      await nextTick()

      expect(spy).toHaveBeenCalledWith('test-key', JSON.stringify({ count: 10 }))
      spy.mockRestore()
    })

    it('配列データを正しく処理すること', async () => {
      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data, loadFromStorage } = useLocalStorage<string[]>('favorites', [])

      loadFromStorage()

      const spy = vi.spyOn(Storage.prototype, 'setItem')

      data.value = ['item1', 'item2']
      await nextTick()

      expect(spy).toHaveBeenCalledWith('favorites', JSON.stringify(['item1', 'item2']))
      spy.mockRestore()
    })
  })

  describe('エラーハンドリング', () => {
    it('不正なJSONの場合はデフォルト値を使用すること', async () => {
      localStorage.setItem('test-key', 'invalid-json')

      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data, loadFromStorage } = useLocalStorage('test-key', { count: 0 })

      loadFromStorage()
      expect(data.value).toEqual({ count: 0 })
    })

    it('localStorageエラー時もクラッシュしないこと', async () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('Storage error')
      })

      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')

      expect(() => {
        const { loadFromStorage } = useLocalStorage('test-key', { count: 0 })
        loadFromStorage()
      }).not.toThrow()

      vi.restoreAllMocks()
    })

    it('カスタムvalidatorで不正な保存データを破棄すること', async () => {
      localStorage.setItem('validated-key', JSON.stringify({ count: 'broken' }))

      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data, loadFromStorage } = useLocalStorage(
        'validated-key',
        { count: 0 },
        {
          validator: (value): value is { count: number } =>
            typeof value === 'object'
            && value !== null
            && typeof (value as { count?: unknown }).count === 'number',
        },
      )

      loadFromStorage()
      expect(data.value).toEqual({ count: 0 })
    })
  })

  describe('デバウンス保存', () => {
    it('debounceオプションが指定された場合、保存をデバウンスすること', async () => {
      vi.useFakeTimers()

      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data, loadFromStorage } = useLocalStorage('test-key', { count: 0 }, { debounce: 300 })

      loadFromStorage()

      const spy = vi.spyOn(Storage.prototype, 'setItem')

      data.value = { count: 1 }
      data.value = { count: 2 }
      data.value = { count: 3 }

      await nextTick()

      // デバウンス前は保存されない
      expect(spy).not.toHaveBeenCalled()

      // デバウンス時間経過後に保存
      vi.advanceTimersByTime(300)
      await nextTick()

      expect(spy).toHaveBeenCalledTimes(1)
      expect(spy).toHaveBeenCalledWith('test-key', JSON.stringify({ count: 3 }))

      spy.mockRestore()
      vi.useRealTimers()
    })
  })

  describe('SSR対応', () => {
    it('loadFromStorageが未呼出の場合、localStorageに自動アクセスしないこと', async () => {
      const spy = vi.spyOn(Storage.prototype, 'getItem')

      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data } = useLocalStorage('test-key', { count: 0 })

      expect(spy).not.toHaveBeenCalled()
      expect(data.value).toEqual({ count: 0 })
      spy.mockRestore()
    })

    it('ハイドレーション時は常にデフォルト値を返し、isHydratedがfalseであること', async () => {
      localStorage.setItem('hydration-test', JSON.stringify({ count: 10 }))

      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data, isHydrated } = useLocalStorage('hydration-test', { count: 0 })

      expect(data.value).toEqual({ count: 0 })
      expect(isHydrated.value).toBe(false)
    })

    it('loadFromStorageを呼び出すとlocalStorageからデータを読み込み、isHydratedがtrueになること', async () => {
      localStorage.setItem('hydration-load', JSON.stringify({ count: 20 }))

      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data, isHydrated, loadFromStorage } = useLocalStorage('hydration-load', { count: 0 })

      expect(data.value).toEqual({ count: 0 })
      expect(isHydrated.value).toBe(false)

      loadFromStorage()

      expect(data.value).toEqual({ count: 20 })
      expect(isHydrated.value).toBe(true)
    })
  })

  describe('ユーティリティメソッド', () => {
    it('clearでデータをリセットできること', async () => {
      localStorage.setItem('clear-test', JSON.stringify({ count: 5 }))

      const { useLocalStorage } = await import('../../app/composables/useLocalStorage')
      const { data, clear, loadFromStorage } = useLocalStorage('clear-test', { count: 0 })

      loadFromStorage()
      expect(data.value).toEqual({ count: 5 })

      const spy = vi.spyOn(Storage.prototype, 'removeItem')

      clear()
      await nextTick()

      expect(data.value).toEqual({ count: 0 })
      expect(spy).toHaveBeenCalledWith('clear-test')
      spy.mockRestore()
    })
  })
})
