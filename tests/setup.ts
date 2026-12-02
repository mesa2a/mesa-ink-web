import { vi } from 'vitest'

// NOTE: queryCollection や ref などのグローバル識別子はNuxtの自動生成型が
// 宣言済みのため、ここで declare global すると TS2451/TS6200 で衝突する。
// 宣言はNuxt側に任せ、モックの代入だけ (globalThis as any) 経由で行う。
declare global {
  interface Performance {
    memory?: {
      usedJSHeapSize: number
      totalJSHeapSize: number
      jsHeapSizeLimit: number
    }
  }
}

const mockGlobal = globalThis as any

// Nuxt関数のグローバルモック（@nuxt/content v3 API）
mockGlobal.queryCollection = vi.fn(() => ({
  select: vi.fn().mockReturnThis(),
  where: vi.fn().mockReturnThis(),
  andWhere: vi.fn().mockReturnThis(),
  orWhere: vi.fn().mockReturnThis(),
  order: vi.fn().mockReturnThis(),
  limit: vi.fn().mockReturnThis(),
  skip: vi.fn().mockReturnThis(),
  path: vi.fn().mockReturnThis(),
  all: vi.fn().mockResolvedValue([]),
  first: vi.fn().mockResolvedValue(null),
  count: vi.fn().mockResolvedValue(0),
}))

mockGlobal.queryCollectionItemSurroundings = vi.fn().mockResolvedValue([null, null])

// useNuxtApp: gsap などプラグイン経由の機能をテストで no-op に
mockGlobal.useNuxtApp = vi.fn(() => ({
  $gsap: {
    set: vi.fn(),
    to: vi.fn(),
    fromTo: vi.fn(),
    timeline: vi.fn(() => ({ to: vi.fn(), set: vi.fn(), fromTo: vi.fn() })),
  },
}))

mockGlobal.useRuntimeConfig = vi.fn(() => ({
  public: {
    siteName: 'Test Site',
    isDev: false,
  },
}))

mockGlobal.useHead = vi.fn()

mockGlobal.useRoute = vi.fn(() => ({
  path: '/',
  params: {},
  query: {},
}))

mockGlobal.useRouter = vi.fn(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
}))

mockGlobal.navigateTo = vi.fn((to: string) => Promise.resolve())

// useFormatDate モック
mockGlobal.useFormatDate = vi.fn(() => ({
  formatToJapaneseDate: (date: string) => {
    if (!date) return ''
    const d = new Date(date)
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
  }
}))

// useProgress モック
mockGlobal.useProgress = vi.fn(() => ({
  isRead: vi.fn().mockReturnValue(false),
  initializeCategoryProgress: vi.fn(),
  isHydrated: { value: true }, // テストではハイドレーション完了状態を模倣
  loadProgressFromStorage: vi.fn()
}))

// Vue reactivity モック
mockGlobal.ref = vi.fn((value) => {
  const refObject = {
    value,
    __v_isRef: true,
  }
  return refObject as any
})

mockGlobal.shallowRef = vi.fn((value) => {
  const refObject = {
    value,
    __v_isRef: true,
  }
  return refObject as any
})

mockGlobal.reactive = vi.fn((obj) => obj)

mockGlobal.computed = vi.fn((getter) => {
  const computedRef = {
    value: getter(),
    __v_isRef: true,
    __v_isReadonly: true,
  }
  return computedRef as any
})

mockGlobal.readonly = vi.fn((target) => target)
mockGlobal.getCurrentInstance = vi.fn(() => null)
mockGlobal.onMounted = vi.fn()
mockGlobal.onUnmounted = vi.fn()
mockGlobal.watch = vi.fn()
mockGlobal.nextTick = vi.fn(() => Promise.resolve())

// useLocalStorage モック（auto-import 経由の呼び出し用）
mockGlobal.useLocalStorage = vi.fn((_key: string, defaultValue: unknown) => ({
  data: mockGlobal.ref(defaultValue),
  clear: vi.fn(),
  isHydrated: mockGlobal.ref(false),
  loadFromStorage: vi.fn(),
}))

// IntersectionObserver モック
mockGlobal.IntersectionObserver = vi.fn(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
  root: null,
  rootMargin: '',
  scrollMargin: '',
  thresholds: [],
  takeRecords: vi.fn().mockReturnValue([]),
}))

// Element prototype mock
if (typeof global.Element !== 'undefined') {
  global.Element.prototype.scrollTo = vi.fn()
}

// Window scrollTo mock
Object.defineProperty(global.window, 'scrollTo', {
  value: vi.fn(),
  writable: true,
})

// localStorage は jsdom のネイティブ Storage を使用する（Storage.prototype spy 互換のため上書きしない）

// Performance API モック
if (typeof global.performance !== 'undefined') {
  Object.defineProperty(global.performance, 'memory', {
    value: {
      usedJSHeapSize: 1000000,
      totalJSHeapSize: 2000000,
      jsHeapSizeLimit: 3000000,
    },
    writable: true,
  })
}

// コンソールの警告を抑制
global.console = {
  ...console,
  warn: vi.fn(),
  error: vi.fn(),
}

// その他のユーティリティモック
export const mockArticle = (overrides = {}) => ({
  path: '/article/test/test-article',
  title: 'Test Article',
  blog_tags: ['test'],
  difficulty: 'beginner',
  category: 'test',
  article_number: 1,
  created_at: '2024-01-01',
  estimatedReadTime: 5,
  eyecatch: '/test.jpg',
  body: { children: [] },
  ...overrides,
})

export const mockBookmark = (overrides = {}) => ({
  id: '1',
  slug: 'test-article',
  title: 'Test Article',
  category: 'test',
  customCategory: '',
  priority: 'medium' as const,
  memo: '',
  createdAt: new Date().toISOString(),
  ...overrides,
})

export const mockSearchFilters = (overrides = {}) => ({
  keyword: '',
  tags: [],
  difficulty: '',
  category: '',
  fullTextSearch: false,
  sortBy: 'relevance' as const,
  ...overrides,
})