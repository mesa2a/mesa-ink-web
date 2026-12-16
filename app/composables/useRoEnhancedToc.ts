import type { TocItem } from '~/utils/toc'
import { getArticleScrollOffset } from '~/utils/articleScroll'
import { buildTocTree, calcScrollProgress, estimateReadingTime } from '~/utils/toc'

// シングルトン状態（複数コンポーネントで共有）
const activeHeading = ref('')
const scrollProgress = ref(0)
const tocVisible = ref(true)

let resizeObserver: ResizeObserver | null = null
let scrollHandler: (() => void) | null = null
let keydownHandler: ((event: KeyboardEvent) => boolean) | null = null
let scrollFrame = 0
let initCount = 0

// レイアウト値のキャッシュ（ResizeObserverで更新）
let cachedRelatedSectionHeight = 0
let cachedMainContentEnd = 0
let headingPositions: { id: string; scrollTop: number }[] = []
let layoutDirty = true

const getArticleHeadings = () => document.querySelectorAll<HTMLElement>(
  '#content_doc h1, #content_doc h2, #content_doc h3, #content_doc h4, #content_doc h5, #content_doc h6'
)

// キーボードショートカットの連打防止
let lastNavTime = 0
const NAV_DEBOUNCE_MS = 200

type EnhancedTocOptions = {
  onToggleVisibility?: () => void
}

export const useRoEnhancedToc = (options: EnhancedTocOptions = {}) => {
  // スムーズスクロール機能
  const scrollToHeading = (headingId: string) => {
    const element = document.getElementById(headingId)
    if (!element) return

    const headerOffset = getArticleScrollOffset()
    const offsetPosition = window.scrollY + element.getBoundingClientRect().top - headerOffset
    const behavior = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'

    window.scrollTo({ top: offsetPosition, behavior })
    window.history.replaceState(null, '', `#${headingId}`)
  }

  // レイアウト値の再計算
  const recalculateLayout = () => {
    const contentDoc = document.querySelector('#content_doc')
    const articleElement = document.querySelector('article')
    const mainContent = contentDoc || articleElement
    cachedRelatedSectionHeight = 0

    if (mainContent) {
      const rect = mainContent.getBoundingClientRect()
      cachedMainContentEnd = window.scrollY + rect.bottom
    } else {
      cachedMainContentEnd = document.documentElement.scrollHeight
    }

    // クリック時と同じ固定ヘッダー下の位置を基準にし、スクロール中は計測しない。
    const offset = getArticleScrollOffset()
    headingPositions = Array.from(getArticleHeadings())
      .filter(heading => heading.id)
      .map(heading => ({
        id: heading.id,
        scrollTop: window.scrollY + heading.getBoundingClientRect().top - offset,
      }))

    layoutDirty = false
  }

  const updateScrollProgress = () => {
    if (layoutDirty) recalculateLayout()

    // 拡大率による端数を許容し、上下どちらから到着しても同じ見出しを選ぶ。
    const scrollTop = window.scrollY
    const current = headingPositions.findLast(heading => heading.scrollTop <= scrollTop + 1)
    activeHeading.value = current?.id ?? ''

    const nextProgress = calcScrollProgress({
      scrollTop,
      windowHeight: window.innerHeight,
      mainContentEnd: cachedMainContentEnd,
      relatedSectionHeight: cachedRelatedSectionHeight,
    })

    if (nextProgress !== scrollProgress.value) scrollProgress.value = nextProgress
  }

  // ブラウザの描画周期につき最大1回だけ進捗を更新する。
  const handleScroll = () => {
    if (scrollFrame) return
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0
      updateScrollProgress()
    })
  }

  // コンテンツから目次を生成（DOM見出しを抽出し、ツリー構築はutilに委譲）
  const generateTocFromContent = (): TocItem[] => {
    if (import.meta.server) return []

    const headings = [...getArticleHeadings()]
      .filter(heading => heading.id && heading.textContent)
      .map(heading => ({
        id: heading.id,
        text: heading.textContent!.trim(),
        level: parseInt(heading.tagName.substring(1)),
      }))

    return buildTocTree(headings)
  }

  // 次の見出しへナビゲート
  const navigateToNextHeading = () => {
    const headings = Array.from(getArticleHeadings())
    const currentIndex = headings.findIndex(h => h.id === activeHeading.value)
    const nextIndex = currentIndex + 1

    if (nextIndex < headings.length) {
      const nextHeading = headings[nextIndex] as HTMLElement
      if (nextHeading.id) {
        scrollToHeading(nextHeading.id)
      }
    }
  }

  // 前の見出しへナビゲート
  const navigateToPrevHeading = () => {
    const headings = Array.from(getArticleHeadings())
    const currentIndex = headings.findIndex(h => h.id === activeHeading.value)
    const prevIndex = currentIndex - 1

    if (prevIndex >= 0) {
      const prevHeading = headings[prevIndex] as HTMLElement
      if (prevHeading.id) {
        scrollToHeading(prevHeading.id)
      }
    }
  }

  // 目次の表示/非表示切り替え
  const toggleTocVisibility = () => {
    tocVisible.value = !tocVisible.value
  }

  // キーボードショートカット（Alt+Shift でブラウザデフォルトとの競合を回避）
  const handleKeyboardShortcut = (event: KeyboardEvent): boolean => {
    if (event.altKey && event.shiftKey) {
      switch (event.key) {
        case 'j':
        case 'J': {
          event.preventDefault()
          const now = Date.now()
          if (now - lastNavTime < NAV_DEBOUNCE_MS) return true
          lastNavTime = now
          navigateToNextHeading()
          return true
        }
        case 'k':
        case 'K': {
          event.preventDefault()
          const now = Date.now()
          if (now - lastNavTime < NAV_DEBOUNCE_MS) return true
          lastNavTime = now
          navigateToPrevHeading()
          return true
        }
        case 't':
        case 'T':
          event.preventDefault()
          if (options.onToggleVisibility) {
            options.onToggleVisibility()
          } else {
            toggleTocVisibility()
          }
          return true
      }
    }
    return false
  }

  // 本文やアイキャッチの高さが変わったら、見出し位置と進捗範囲を再計算する。
  const setupResizeObserver = () => {
    resizeObserver?.disconnect()
    const contentDoc = document.querySelector('#content_doc')
    if (contentDoc && 'ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(() => {
        layoutDirty = true
        handleScroll()
      })
      resizeObserver.observe(contentDoc)
      const article = contentDoc.closest('article')
      if (article && article !== contentDoc) resizeObserver.observe(article)
    }
  }

  // 初期化（参照カウント方式で重複登録を防止）
  const initialize = async () => {
    if (initCount === 0) tocVisible.value = true
    // カウントは待機前に同期的に増やす。await 後に増やすと、1tick 内の mount→unmount で
    // cleanup が先に走り（0 にクランプ）、その後リスナーが孤児登録されて残り続ける。
    initCount++
    await nextTick()

    // 待機中に対応する cleanup が済んでいた（カウントが 0 に戻った）場合は何もしない
    if (initCount === 0) return

    setupResizeObserver()
    layoutDirty = true
    updateScrollProgress()
    if (scrollHandler) return

    scrollHandler = handleScroll
    window.addEventListener('scroll', scrollHandler, { passive: true })

    keydownHandler = handleKeyboardShortcut
    document.addEventListener('keydown', keydownHandler)
  }

  // クリーンアップ（参照カウント方式で最後のコンシューマーのみ破棄）
  const cleanup = () => {
    initCount = Math.max(0, initCount - 1)
    if (initCount > 0) return

    headingPositions = []
    activeHeading.value = ''

    if (resizeObserver) {
      resizeObserver.disconnect()
      resizeObserver = null
    }

    if (scrollHandler) {
      window.removeEventListener('scroll', scrollHandler)
      scrollHandler = null
    }

    if (scrollFrame) {
      cancelAnimationFrame(scrollFrame)
      scrollFrame = 0
    }

    if (keydownHandler) {
      document.removeEventListener('keydown', keydownHandler)
      keydownHandler = null
    }
  }

  // コンポーネントライフサイクルに自動連動
  if (getCurrentInstance()) {
    onUnmounted(cleanup)
  }

  return {
    // State（readonly — toggleTocVisibilityで変更）
    activeHeading: readonly(activeHeading),
    scrollProgress: readonly(scrollProgress),
    tocVisible: readonly(tocVisible),

    // Methods
    scrollToHeading,
    generateTocFromContent,
    estimateReadingTime,
    toggleTocVisibility,
    initialize,
    cleanup
  }
}
