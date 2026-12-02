// composables/useBookmarks.ts
import { computed } from 'vue'
import { useLocalStorage } from './useLocalStorage'
import {
  MAX_BOOKMARK_IMPORT_BYTES,
  validateBookmarkImport,
} from '~/utils/bookmarkImportValidation'

export interface BookmarkItem {
  slug: string
  title: string
  category: string
  addedAt: string
  lastVisited?: string
  memo?: string
  tags: string[]
  customCategory?: string
  priority: 'high' | 'medium' | 'low'
  color?: string
}

export interface BookmarkCategory {
  id: string
  name: string
  color: string
  icon: string
  description?: string
}

// デフォルトカテゴリ
// icon フィールドは互換性のため残しているが、表示は使わず category.name のみを使う方針。
// color はサイト基調のローズの濃淡で揃え、見出しの色アクセントとして使われる。
const defaultCategories: BookmarkCategory[] = [
  { id: 'study', name: '読んでる途中', color: '#e11d48', icon: '', description: '読みかけの記事' },
  { id: 'reference', name: 'リファレンス', color: '#be185d', icon: '', description: '後で参照する記事' },
  { id: 'favorite', name: 'お気に入り', color: '#e11d48', icon: '', description: 'お気に入りの記事' },
  { id: 'later', name: '後で読む', color: '#9d174d', icon: '', description: '時間があるときに読む' },
  { id: 'important', name: '重要', color: '#9f1239', icon: '', description: '重要な記事' }
]

export function useBookmarks() {
  const { data: bookmarks } = useLocalStorage<BookmarkItem[]>(
    'enhanced-bookmarks',
    [],
    { debounce: 300 }
  )

  const { data: customCategories } = useLocalStorage<BookmarkCategory[]>(
    'bookmark-categories',
    [],
    { debounce: 300 }
  )

  const allCategories = computed(() => [...defaultCategories, ...customCategories.value])

  const isBookmarked = (slug: string) => {
    return bookmarks.value.some(bookmark => bookmark.slug === slug)
  }

  const getBookmark = (slug: string) => {
    return bookmarks.value.find(bookmark => bookmark.slug === slug)
  }

  const addBookmark = (item: Partial<BookmarkItem>) => {
    if (!item.slug || isBookmarked(item.slug)) return false

    const newBookmark: BookmarkItem = {
      slug: item.slug,
      title: item.title || '',
      category: item.category || '',
      addedAt: new Date().toISOString(),
      memo: item.memo || '',
      tags: item.tags || [],
      customCategory: item.customCategory || 'favorite',
      priority: item.priority || 'medium',
      color: item.color || '#3b82f6'
    }

    bookmarks.value.push(newBookmark)
    return true
  }

  const removeBookmark = (slug: string) => {
    const index = bookmarks.value.findIndex(bookmark => bookmark.slug === slug)
    if (index > -1) {
      bookmarks.value.splice(index, 1)
      return true
    }
    return false
  }

  const updateBookmark = (slug: string, updates: Partial<BookmarkItem>) => {
    const bookmark = getBookmark(slug)
    if (bookmark) {
      Object.assign(bookmark, updates)
      return true
    }
    return false
  }

  const updateVisitTime = (slug: string) => {
    const bookmark = getBookmark(slug)
    if (bookmark) {
      bookmark.lastVisited = new Date().toISOString()
    }
  }

  const getBookmarksByCategory = (categoryId: string) => {
    return bookmarks.value.filter(bookmark => bookmark.customCategory === categoryId)
  }

  const getBookmarksByPriority = (priority: BookmarkItem['priority']) => {
    return bookmarks.value.filter(bookmark => bookmark.priority === priority)
  }

  const searchBookmarks = (query: string) => {
    const lowercaseQuery = query.toLowerCase()
    return bookmarks.value.filter(bookmark =>
      bookmark.title.toLowerCase().includes(lowercaseQuery) ||
      bookmark.memo?.toLowerCase().includes(lowercaseQuery) ||
      bookmark.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
    )
  }

  const addCustomCategory = (category: Omit<BookmarkCategory, 'id'>) => {
    const newCategory: BookmarkCategory = {
      ...category,
      id: `custom-${Date.now()}`
    }
    customCategories.value.push(newCategory)
    return newCategory.id
  }

  const removeCustomCategory = (categoryId: string) => {
    // カスタムカテゴリのみ削除可能
    if (!categoryId.startsWith('custom-')) return false

    const index = customCategories.value.findIndex(cat => cat.id === categoryId)
    if (index > -1) {
      // そのカテゴリのブックマークをデフォルトカテゴリに移動
      bookmarks.value.forEach(bookmark => {
        if (bookmark.customCategory === categoryId) {
          bookmark.customCategory = 'favorite'
        }
      })
      customCategories.value.splice(index, 1)
      return true
    }
    return false
  }

  const exportBookmarks = () => {
    const exportData = {
      bookmarks: bookmarks.value,
      customCategories: customCategories.value,
      exportedAt: new Date().toISOString(),
      version: '1.0'
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json'
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `bookmarks-${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const importBookmarks = (file: File): Promise<boolean> => {
    return new Promise((resolve) => {
      if (file.size > MAX_BOOKMARK_IMPORT_BYTES) {
        resolve(false)
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const importData: unknown = JSON.parse(e.target?.result as string)
          if (!validateBookmarkImport(importData)) {
            resolve(false)
            return
          }

          bookmarks.value = [...bookmarks.value, ...importData.bookmarks]
          customCategories.value = [
            ...customCategories.value,
            ...(importData.customCategories || []),
          ]
          resolve(true)
        } catch (error) {
          console.error('Import error:', error)
          resolve(false)
        }
      }
      reader.onerror = () => resolve(false)
      reader.readAsText(file)
    })
  }

  const getBookmarkStats = () => {
    const total = bookmarks.value.length
    const byCategory = allCategories.value.map(cat => ({
      category: cat,
      count: getBookmarksByCategory(cat.id).length
    }))
    const byPriority = {
      high: getBookmarksByPriority('high').length,
      medium: getBookmarksByPriority('medium').length,
      low: getBookmarksByPriority('low').length
    }
    const recentlyAdded = bookmarks.value
      .sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime())
      .slice(0, 5)

    return { total, byCategory, byPriority, recentlyAdded }
  }

  return {
    bookmarks,
    customCategories,
    allCategories,
    isBookmarked,
    getBookmark,
    addBookmark,
    removeBookmark,
    updateBookmark,
    updateVisitTime,
    getBookmarksByCategory,
    getBookmarksByPriority,
    searchBookmarks,
    addCustomCategory,
    removeCustomCategory,
    exportBookmarks,
    importBookmarks,
    getBookmarkStats
  }
}
