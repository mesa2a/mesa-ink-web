// composables/useProgress.ts
import { computed } from 'vue'
import { useLocalStorage } from './useLocalStorage'

export interface ProgressData {
  readArticles: string[]
  lastRead: Record<string, string> // slug -> timestamp
  categoryProgress: Record<string, { read: number; total: number }>
}

const defaultProgressData: ProgressData = {
  readArticles: [],
  lastRead: {},
  categoryProgress: {}
}

export function useProgress() {
  const {
    data: progress,
    isHydrated,
    loadFromStorage: loadProgressFromStorage
  } = useLocalStorage<ProgressData>(
    'learning-progress',
    defaultProgressData,
    { debounce: 300 } // パフォーマンス改善: 300msデバウンス
  )

  const isRead = (slug: string) => progress.value.readArticles.includes(slug)

  const markAsRead = (slug: string, category?: string) => {
    if (!isRead(slug)) {
      progress.value.readArticles.push(slug)
      progress.value.lastRead[slug] = new Date().toISOString()
      
      if (category) {
        updateCategoryProgress(category, slug, true)
      }
    }
  }

  const markAsUnread = (slug: string, category?: string) => {
    const index = progress.value.readArticles.indexOf(slug)
    if (index > -1) {
      progress.value.readArticles.splice(index, 1)
      delete progress.value.lastRead[slug]
      
      if (category) {
        updateCategoryProgress(category, slug, false)
      }
    }
  }

  const updateCategoryProgress = (category: string, slug: string, isRead: boolean) => {
    if (!progress.value.categoryProgress[category]) {
      progress.value.categoryProgress[category] = { read: 0, total: 0 }
    }
    
    if (isRead) {
      progress.value.categoryProgress[category].read += 1
    } else {
      progress.value.categoryProgress[category].read = Math.max(0, progress.value.categoryProgress[category].read - 1)
    }
  }

  const setCategoryTotal = (category: string, total: number) => {
    if (!progress.value.categoryProgress[category]) {
      progress.value.categoryProgress[category] = { read: 0, total: 0 }
    }
    progress.value.categoryProgress[category].total = total
  }

  const getCategoryProgress = (category: string) => {
    return progress.value.categoryProgress[category] || { read: 0, total: 0 }
  }

  const getProgressPercentage = (category: string) => {
    const categoryData = getCategoryProgress(category)
    if (categoryData.total === 0) return 0
    return Math.round((categoryData.read / categoryData.total) * 100)
  }

  const getReadCount = computed(() => progress.value.readArticles.length)

  const getRecentlyRead = (limit = 5) => {
    return Object.entries(progress.value.lastRead)
      .sort(([, a], [, b]) => new Date(b).getTime() - new Date(a).getTime())
      .slice(0, limit)
      .map(([slug]) => slug)
  }

  const getTotalProgress = (allArticles: any[]) => {
    if (allArticles.length === 0) return 0
    return Math.round((progress.value.readArticles.length / allArticles.length) * 100)
  }

  const initializeCategoryProgress = (articles: any[]) => {
    const categoryTotals: Record<string, number> = {}
    
    articles.forEach(article => {
      const pathParts = article.path?.split('/') || []
      if (pathParts.length >= 3) {
        const category = pathParts[2] // /article/category/slug
        categoryTotals[category] = (categoryTotals[category] || 0) + 1
      }
    })

    Object.entries(categoryTotals).forEach(([category, total]) => {
      setCategoryTotal(category, total)
    })
  }

  return {
    progress,
    isRead,
    markAsRead,
    markAsUnread,
    getCategoryProgress,
    getProgressPercentage,
    getReadCount,
    getRecentlyRead,
    getTotalProgress,
    initializeCategoryProgress,
    /** ハイドレーション完了後にlocalStorageから読み込まれたかどうか */
    isHydrated,
    /** 手動でlocalStorageから読み込む（onMounted等で呼び出す） */
    loadProgressFromStorage
  }
}