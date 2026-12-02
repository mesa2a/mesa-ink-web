import { useLocalStorage } from './useLocalStorage'

interface OGPData {
  title: string
  description: string
  image: string
  siteName?: string
  url: string
  timestamp: number
}

const CACHE_DURATION = 7 * 24 * 60 * 60 * 1000 // 7日間

export const useOGPCache = () => {
  // useLocalStorageを使用してOGPキャッシュを管理
  const { data: cache, clear: clearStorage, loadFromStorage } = useLocalStorage<Record<string, OGPData>>(
    'ogp-cache',
    {},
    { debounce: 500 }
  )

  // localStorageからキャッシュを復元
  if (import.meta.client) {
    loadFromStorage()
  }

  const get = (url: string): OGPData | null => {
    const cached = cache.value[url]

    if (!cached) return null

    // キャッシュの有効期限をチェック
    if (Date.now() - cached.timestamp > CACHE_DURATION) {
      const newCache = { ...cache.value }
      delete newCache[url]
      cache.value = newCache
      return null
    }

    return cached
  }

  const set = (url: string, data: Omit<OGPData, 'timestamp'>) => {
    cache.value = {
      ...cache.value,
      [url]: {
        ...data,
        timestamp: Date.now()
      }
    }
    // useLocalStorageが自動的に保存
  }

  const clear = () => {
    clearStorage()
  }

  // 古いキャッシュを削除
  const cleanup = () => {
    const now = Date.now()
    let hasChanges = false
    const newCache = { ...cache.value }

    for (const [url, data] of Object.entries(newCache)) {
      if (now - data.timestamp > CACHE_DURATION) {
        delete newCache[url]
        hasChanges = true
      }
    }

    if (hasChanges) {
      cache.value = newCache
      // useLocalStorageが自動的に保存
    }
  }

  // 起動時に古いキャッシュエントリを削除（useOGPの各インスタンスではなくここで1回だけ）
  if (import.meta.client) {
    cleanup()
  }

  return {
    get,
    set,
    clear,
    cleanup
  }
}
