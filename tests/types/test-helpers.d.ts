import type { ComponentPublicInstance } from 'vue'

// テスト用の型定義
declare module '@vue/test-utils' {
  interface VueWrapper<T = any> {
    vm: T extends ComponentPublicInstance
      ? T['$data'] & T['$props'] & { [K in keyof T]: T[K] }
      : any
  }
}

// コンポーネント内部の型定義
export interface AdvancedSearchFormInstance {
  keyword: string
  selectedTags: string[]
  difficulty: string
  category: string
  fullTextSearch: boolean
  sortBy: 'relevance' | 'date' | 'difficulty'
  showSuggestions: boolean
  showKeywordError: boolean
  handleSubmit: () => Promise<void>
  handleReset: () => void
  toggleTag: (tag: string) => void
  removeTag: (tag: string) => void
  selectKeyword: (keyword: string) => void
  selectTag: (tag: string) => void
}

export interface SearchSuggestionsInstance {
  keywords: string[]
  tags: string[]
  historyItems: any[]
  selectedIndex: number
}