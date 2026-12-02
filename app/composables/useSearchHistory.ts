/**
 * 検索履歴とお気に入りを管理するcomposable
 * localStorageに保存してページ間で共有
 */

interface HistoryItem {
  /** モンスター名またはマップ名 */
  name: string
  /** 'monster' | 'map' */
  type: 'monster' | 'map'
  /** 最終検索日時 */
  timestamp: number
}

interface FavoriteItem {
  name: string
  type: 'monster' | 'map'
}

const HISTORY_KEY = 'ro-search-history'
const FAVORITE_KEY = 'ro-search-favorites'
const MAX_HISTORY = 20

export const useSearchHistory = () => {
  // 永続化と保存は useLocalStorage に委譲（data 変更を監視して自動保存）。他タブ変更も取り込む。
  const { data: history, loadFromStorage: loadHistory } = useLocalStorage<HistoryItem[]>(HISTORY_KEY, [], { syncAcrossTabs: true })
  const { data: favorites, loadFromStorage: loadFavorites } = useLocalStorage<FavoriteItem[]>(FAVORITE_KEY, [], { syncAcrossTabs: true })

  /** 検索履歴に追加 */
  const addHistory = (name: string, type: 'monster' | 'map') => {
    if (!name.trim()) return
    // 既存エントリを削除
    history.value = history.value.filter(
      (h) => !(h.name === name && h.type === type)
    )
    // 先頭に追加
    history.value.unshift({ name, type, timestamp: Date.now() })
    // 上限を超えたら古いものを削除
    if (history.value.length > MAX_HISTORY) {
      history.value = history.value.slice(0, MAX_HISTORY)
    }
  }

  /** 履歴を1件削除 */
  const removeHistory = (name: string, type: 'monster' | 'map') => {
    history.value = history.value.filter(
      (h) => !(h.name === name && h.type === type)
    )
  }

  /** 履歴をクリア */
  const clearHistory = () => {
    history.value = []
  }

  /** お気に入りに追加/削除 */
  const toggleFavorite = (name: string, type: 'monster' | 'map') => {
    const idx = favorites.value.findIndex(
      (f) => f.name === name && f.type === type
    )
    if (idx >= 0) {
      favorites.value.splice(idx, 1)
    } else {
      favorites.value.push({ name, type })
    }
  }

  /** お気に入りかどうか判定 */
  const isFavorite = (name: string, type: 'monster' | 'map') => {
    return favorites.value.some(
      (f) => f.name === name && f.type === type
    )
  }

  onMounted(() => {
    loadHistory()
    loadFavorites()
  })

  return {
    history,
    favorites,
    addHistory,
    removeHistory,
    clearHistory,
    toggleFavorite,
    isFavorite,
  }
}
