// composables/useCategoryProgress.ts
import { computed } from 'vue'
import { useLocalStorage } from './useLocalStorage'

export interface CategoryProgressData {
  lastReadPath: string | null
  lastReadPosition: number
  lastReadDate: string | null
  readArticles: string[]
  totalArticles: number
  currentCategory: string
}

export function useCategoryProgress() {
  // useLocalStorageを使用して統一的なストレージ管理
  const { data: progressData, clear: clearAllProgress } = useLocalStorage<Record<string, CategoryProgressData>>(
    'category-progress',
    {},
    { debounce: 300 }
  )

  /**
   * 後方互換性のためのloadProgress関数
   * useLocalStorageが初期化時に自動的にデータを読み込むため、何もしない
   * @deprecated useLocalStorageの自動読み込みを使用
   */
  const loadProgress = () => {}

  // カテゴリの進捗を取得
  const getCategoryProgress = (category: string): CategoryProgressData => {
    if (!progressData.value[category]) {
      progressData.value[category] = {
        lastReadPath: null,
        lastReadPosition: 0,
        lastReadDate: null,
        readArticles: [],
        totalArticles: 0,
        currentCategory: category
      }
    }
    return progressData.value[category]
  }

  // 記事を読了済みとしてマーク
  const markArticleAsRead = (category: string, articlePath: string) => {
    const progress = getCategoryProgress(category)
    if (!progress.readArticles.includes(articlePath)) {
      progress.readArticles.push(articlePath)
      progress.lastReadPath = articlePath
      progress.lastReadDate = new Date().toISOString()
      // useLocalStorageが自動的に保存する
    }
  }

  // 最後に読んだ位置を更新
  const updateLastReadPosition = (category: string, articlePath: string, position: number) => {
    const progress = getCategoryProgress(category)
    progress.lastReadPath = articlePath
    progress.lastReadPosition = position
    progress.lastReadDate = new Date().toISOString()
    // useLocalStorageが自動的に保存する
  }

  // カテゴリの総記事数を設定
  const setTotalArticles = (category: string, total: number) => {
    const progress = getCategoryProgress(category)
    progress.totalArticles = total
    // useLocalStorageが自動的に保存する
  }

  // 次に読むべき記事を取得
  const getNextArticle = (category: string, articles: any[]): any => {
    const progress = getCategoryProgress(category)
    
    // 記事を番号順にソート
    const sortedArticles = [...articles].sort((a, b) => 
      (a.article_number || 0) - (b.article_number || 0)
    )

    // 最後に読んだ記事のインデックスを探す
    const lastReadIndex = progress.lastReadPath 
      ? sortedArticles.findIndex(a => a.path === progress.lastReadPath)
      : -1

    // 次の未読記事を探す
    for (let i = lastReadIndex + 1; i < sortedArticles.length; i++) {
      if (!progress.readArticles.includes(sortedArticles[i].path)) {
        return sortedArticles[i]
      }
    }

    // 全て読了している場合は最初の記事を返す（復習モード）
    return sortedArticles[0]
  }

  // 学習状態を判定
  const getLearningStatus = (category: string): 'new' | 'progress' | 'complete' => {
    const progress = getCategoryProgress(category)
    
    if (progress.readArticles.length === 0) {
      return 'new'
    } else if (progress.readArticles.length < progress.totalArticles) {
      return 'progress'
    } else {
      return 'complete'
    }
  }

  // 進捗率を計算
  const getProgressPercentage = (category: string): number => {
    const progress = getCategoryProgress(category)
    if (progress.totalArticles === 0) return 0
    return Math.round((progress.readArticles.length / progress.totalArticles) * 100)
  }

  // 推定残り時間を計算（1記事あたり10分と仮定）
  const getEstimatedTime = (category: string): number => {
    const progress = getCategoryProgress(category)
    const remainingArticles = progress.totalArticles - progress.readArticles.length
    return remainingArticles * 10 // 分
  }

  // カテゴリの進捗をリセット
  const resetCategoryProgress = (category: string) => {
    progressData.value[category] = {
      lastReadPath: null,
      lastReadPosition: 0,
      lastReadDate: null,
      readArticles: [],
      totalArticles: progressData.value[category]?.totalArticles || 0,
      currentCategory: category
    }
    // useLocalStorageが自動的に保存する
  }

  return {
    getCategoryProgress,
    markArticleAsRead,
    updateLastReadPosition,
    setTotalArticles,
    getNextArticle,
    getLearningStatus,
    getProgressPercentage,
    getEstimatedTime,
    resetCategoryProgress,
    loadProgress
  }
}